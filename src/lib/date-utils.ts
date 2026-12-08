export interface ParsedBirthDate {
  isoDate: string;
  rawText: string;
  normalizedDigits: string;
  isHijri: boolean;
  inferredIsChild: boolean;
}

const ARABIC_INDIC_DIGITS = '٠١٢٣٤٥٦٧٨٩';
const PERSIAN_DIGITS = '۰۱۲۳۴۵۶۷۸۹';

export function normalizeArabicDigits(input: string): string {
  let out = '';
  for (let i = 0; i < input.length; i++) {
    const ch = input[i];
    const arIdx = ARABIC_INDIC_DIGITS.indexOf(ch);
    if (arIdx !== -1) {
      out += String(arIdx);
      continue;
    }
    const faIdx = PERSIAN_DIGITS.indexOf(ch);
    if (faIdx !== -1) {
      out += String(faIdx);
      continue;
    }
    out += ch;
  }
  return out;
}

function clampDayForMonth(year: number, month: number, day: number): number {
  const maxDay = new Date(Date.UTC(year, month, 0)).getUTCDate();
  return Math.min(Math.max(1, day), maxDay || 28);
}

function hijriToApproxGregorian(hYear: number, hMonth: number, hDay: number): { year: number; month: number; day: number } {
  // Standard astronomical approximation for Umm al-Qura / Islamic calendar
  const jd =
    Math.floor((11 * hYear + 3) / 30) +
    354 * hYear +
    30 * hMonth -
    Math.floor((hMonth - 1) / 2) +
    hDay +
    1948440 -
    385;

  let l = jd + 68569;
  const n = Math.floor((4 * l) / 146097);
  l = l - Math.floor((146097 * n + 3) / 4);
  const i = Math.floor((4000 * (l + 1)) / 1461001);
  l = l - Math.floor((1461 * i) / 4) + 31;
  const j = Math.floor((80 * l) / 2447);
  const day = l - Math.floor((2447 * j) / 80);
  l = Math.floor(j / 11);
  const month = j + 2 - 12 * l;
  const year = 100 * (n - 49) + i + l;

  return { year, month, day };
}

function computeIsChildFromIso(isoDate: string): boolean {
  const dob = new Date(`${isoDate}T00:00:00Z`);
  if (isNaN(dob.getTime())) return false;
  const now = new Date();
  let age = now.getUTCFullYear() - dob.getUTCFullYear();
  const monthDiff = now.getUTCMonth() - dob.getUTCMonth();
  if (monthDiff < 0 || (monthDiff === 0 && now.getUTCDate() < dob.getUTCDate())) {
    age--;
  }
  return age < 16;
}

/**
 * Parses flexible free-text birth dates entered by students (Gregorian or Hijri,
 * YYYY/MM/DD, DD/MM/YYYY, MM/YYYY, or 4-digit year, with Arabic or English numerals)
 * into a guaranteed valid ISO YYYY-MM-DD string compatible with PostgreSQL DATE columns.
 */
export function parseFlexibleBirthDate(rawInput: string): ParsedBirthDate | null {
  const rawText = String(rawInput || '').trim();
  if (!rawText) return null;

  const normalized = normalizeArabicDigits(rawText).trim();
  const parts = normalized
    .split(/[^0-9]+/)
    .filter(Boolean)
    .map((p) => parseInt(p, 10));

  if (parts.length === 0 || parts.some((n) => !Number.isFinite(n))) {
    return null;
  }

  let year: number;
  let month = 1;
  let day = 1;

  if (parts.length === 1) {
    year = parts[0];
  } else if (parts.length === 2) {
    // Either MM/YYYY or YYYY/MM
    if (parts[0] >= 1300) {
      year = parts[0];
      month = parts[1];
    } else if (parts[1] >= 1300) {
      month = parts[0];
      year = parts[1];
    } else {
      return null;
    }
  } else {
    // 3 parts: YYYY/MM/DD or DD/MM/YYYY
    if (parts[0] >= 1300) {
      year = parts[0];
      month = parts[1];
      day = parts[2];
    } else if (parts[2] >= 1300) {
      day = parts[0];
      month = parts[1];
      year = parts[2];
    } else {
      return null;
    }
  }

  const clampedMonth = Math.min(Math.max(1, month), 12);
  const clampedDay = Math.min(Math.max(1, day), 31);

  let isHijri = false;
  let gYear = year;
  let gMonth = clampedMonth;
  let gDay = clampedDay;

  if (year >= 1300 && year <= 1465) {
    isHijri = true;
    const conv = hijriToApproxGregorian(year, clampedMonth, Math.min(clampedDay, 30));
    gYear = conv.year;
    gMonth = conv.month;
    gDay = conv.day;
  } else if (year >= 1900 && year <= new Date().getFullYear()) {
    isHijri = false;
  } else {
    return null;
  }

  gMonth = Math.min(Math.max(1, gMonth), 12);
  gDay = clampDayForMonth(gYear, gMonth, gDay);

  const isoDate = `${String(gYear).padStart(4, '0')}-${String(gMonth).padStart(2, '0')}-${String(gDay).padStart(2, '0')}`;
  return {
    isoDate,
    rawText,
    normalizedDigits: normalized,
    isHijri,
    inferredIsChild: computeIsChildFromIso(isoDate),
  };
}
