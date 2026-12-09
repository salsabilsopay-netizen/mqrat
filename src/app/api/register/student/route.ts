import { NextRequest, NextResponse } from 'next/server';
import { submitStudentRegistration } from '@/lib/data-layer';
import { checkRateLimit, recordRateLimitFailure } from '@/lib/rate-limit';
import { getClientIp, verifySameOrigin } from '@/lib/security';

function toAsciiDigits(input: string): string {
  return input
    .replace(/[٠-٩]/g, (d) => String(d.charCodeAt(0) - 0x0660))
    .replace(/[۰-۹]/g, (d) => String(d.charCodeAt(0) - 0x06f0));
}

function clampDay(year: number, month: number, day: number): string {
  const safeMonth = Math.min(12, Math.max(1, month));
  const maxDay = new Date(year, safeMonth, 0).getDate();
  const safeDay = Math.min(maxDay, Math.max(1, day));
  return `${String(year).padStart(4, '0')}-${String(safeMonth).padStart(2, '0')}-${String(safeDay).padStart(2, '0')}`;
}

/**
 * Normalizes free-text birth date (Gregorian or Hijri, YYYY/MM/DD, DD/MM/YYYY, or year-only)
 * into a valid ISO YYYY-MM-DD date compatible with PostgreSQL DATE column.
 */
function normalizeBirthDate(raw: string, isChildFallback: boolean): string {
  const cleaned = toAsciiDigits(String(raw || '').trim());
  const parts: string[] = Array.from(cleaned.match(/\d+/g) ?? []);
  const [p0 = '', p1 = '', p2 = ''] = parts;
  const currentYear = new Date().getFullYear();

  const resolveYear = (y: number): number | null => {
    // Hijri year range (approx 1300 - 1470 AH) -> convert to approximate Gregorian year
    if (y >= 1300 && y <= 1470) {
      return Math.round(y * 0.970224 + 621.5774);
    }
    if (y >= 1900 && y <= currentYear) {
      return y;
    }
    return null;
  };

  if (parts.length >= 3) {
    const n0 = parseInt(p0, 10);
    const n1 = parseInt(p1, 10);
    const n2 = parseInt(p2, 10);

    // Format: YYYY/MM/DD
    if (p0.length === 4) {
      const gYear = resolveYear(n0);
      if (gYear) return clampDay(gYear, n1, n2);
    }
    // Format: DD/MM/YYYY
    if (p2.length === 4) {
      const gYear = resolveYear(n2);
      if (gYear) return clampDay(gYear, n1, n0);
    }
  } else if (parts.length === 2) {
    const n0 = parseInt(p0, 10);
    const n1 = parseInt(p1, 10);
    if (p0.length === 4) {
      const gYear = resolveYear(n0);
      if (gYear) return clampDay(gYear, n1, 1);
    }
    if (p1.length === 4) {
      const gYear = resolveYear(n1);
      if (gYear) return clampDay(gYear, n0, 1);
    }
  } else if (parts.length === 1) {
    const n0 = parseInt(p0, 10);
    if (p0.length === 4) {
      const gYear = resolveYear(n0);
      if (gYear) return `${String(gYear).padStart(4, '0')}-01-01`;
    }
    // Age entered directly (e.g., "25" or "10")
    if (n0 >= 3 && n0 <= 110) {
      return `${String(currentYear - n0).padStart(4, '0')}-01-01`;
    }
  }

  return isChildFallback ? '2018-01-01' : '1995-01-01';
}

function calculateIsChild(birthDateStr: string): boolean {
  const dob = new Date(birthDateStr);
  if (isNaN(dob.getTime())) return false;
  const now = new Date();
  let age = now.getFullYear() - dob.getFullYear();
  const monthDiff = now.getMonth() - dob.getMonth();
  if (monthDiff < 0 || (monthDiff === 0 && now.getDate() < dob.getDate())) {
    age--;
  }
  return age < 16;
}

export async function POST(request: NextRequest) {
  if (!verifySameOrigin(request)) {
    return NextResponse.json({ success: false, error: 'طلب غير مصرح به (CSRF)' }, { status: 403 });
  }

  const clientIp = getClientIp(request);
  const rateKey = `reg_stu:ip:${clientIp}`;
  const limitStatus = await checkRateLimit(rateKey);
  if (!limitStatus.allowed) {
    return NextResponse.json(
      { success: false, error: 'تم تجاوز حد الطلبات المسموح. يرجى المحاولة لاحقاً.' },
      { status: 429, headers: { 'Retry-After': String(limitStatus.retryAfterSeconds || 60) } }
    );
  }
  await recordRateLimitFailure(rateKey, 25, 15 * 60 * 1000, 15 * 60 * 1000);

  try {
    const body = await request.json();

    const {
      registration_type,
      session_id,
      full_name,
      phone,
      email,
      id_type,
      id_number,
      nationality,
      residence_country,
      residence_city,
      birth_date,
      circle_category,
      commitment_accepted,
    } = body;

    const isGeneral = registration_type === 'general' || !session_id;

    if (
      (!isGeneral && !session_id) ||
      !full_name ||
      !phone ||
      !id_type ||
      !id_number ||
      !nationality ||
      !residence_country ||
      !residence_city ||
      !birth_date ||
      String(birth_date).trim().length < 1
    ) {
      return NextResponse.json(
        { success: false, error: 'يرجى تعبئة جميع الحقول الإلزامية بدقة' },
        { status: 400 }
      );
    }

    if (
      circle_category !== undefined &&
      circle_category !== '' &&
      !['الطالبات (النساء)', 'الطالبات الصغيرات', 'أطفال', 'كبار'].includes(circle_category)
    ) {
      return NextResponse.json({ success: false, error: 'نوع الحلقة غير صالح' }, { status: 400 });
    }

    if (
      String(full_name).trim().length < 3 ||
      String(phone).trim().length < 7 ||
      String(id_number).trim().length < 5
    ) {
      return NextResponse.json(
        { success: false, error: 'الاسم أو رقم الجوال أو رقم الهوية المدخل غير مكتمل' },
        { status: 400 }
      );
    }

    if (!['مواطنة', 'مقيمة', 'زائرة', 'خارج المملكة'].includes(id_type)) {
      return NextResponse.json({ success: false, error: 'نوع الهوية غير صالح' }, { status: 400 });
    }

    if (commitment_accepted !== true) {
      return NextResponse.json(
        { success: false, error: 'يجب الموافقة على تعهد الطالبة للمتابعة' },
        { status: 400 }
      );
    }

    const rawBirthDate = String(birth_date).trim();
    const isChildExplicit =
      circle_category === 'الطالبات الصغيرات' || circle_category === 'أطفال'
        ? true
        : circle_category === 'الطالبات (النساء)' || circle_category === 'كبار'
        ? false
        : null;
    const normalizedBirthDate = normalizeBirthDate(rawBirthDate, isChildExplicit === true);
    const is_child = isChildExplicit !== null ? isChildExplicit : calculateIsChild(normalizedBirthDate);

    const result = await submitStudentRegistration({
      registration_type: isGeneral ? 'general' : 'session',
      session_id: isGeneral ? undefined : String(session_id).trim(),
      full_name: String(full_name).trim(),
      phone: String(phone).trim(),
      email: email ? String(email).trim() : undefined,
      id_type,
      id_number: String(id_number).trim(),
      nationality: String(nationality).trim(),
      residence_country: String(residence_country).trim(),
      residence_city: String(residence_city).trim(),
      birth_date: normalizedBirthDate,
      is_child,
      commitment_accepted: true,
    });

    return NextResponse.json({
      success: true,
      message: 'تم تسجيل طلبك بنجاح في مقرأة الهدى',
      application_id: result.id,
      whatsapp_url: result.whatsapp_url || null,
    });
  } catch (error: unknown) {
    const msg = error instanceof Error ? error.message : 'حدث خطأ أثناء حفظ طلب التسجيل';
    const safeMessages = [
      'الحلقة المختارة غير موجودة',
      'التسجيل في هذه الحلقة غير متاح حالياً',
      'يجب الموافقة على تعهد الطالبة للمتابعة',
      'البيانات المدخلة غير مكتملة أو غير صالحة',
    ];
    return NextResponse.json(
      { success: false, error: safeMessages.includes(msg) ? msg : 'حدث خطأ أثناء حفظ طلب التسجيل' },
      { status: 400 }
    );
  }
}
