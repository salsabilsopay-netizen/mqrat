import { PlatformType, QuranSession } from '@/types';

export const GENERAL_SESSION_ID = 'sess-general';

const ZERO_BIT = '\u200B';
const ONE_BIT = '\u200C';
const META_START = '\u200D';
const META_END = '\u2060';

export function stripSessionMetadata(raw: string): string {
  return String(raw || '')
    .replace(new RegExp(`${META_START}[${ZERO_BIT}${ONE_BIT}]*${META_END}`, 'g'), '')
    .replace(/[\u200B\u200C\u200D\u2060]/g, '')
    .trim();
}

export function encodeSessionMetadataInDaysCount(
  daysCount: string,
  meta: { circle_type?: string; recitation_method?: string }
): string {
  const cleanDays = stripSessionMetadata(daysCount) || '4 أيام';
  const payload: Record<string, string> = {};
  if (meta.circle_type?.trim()) payload.c = meta.circle_type.trim();
  if (meta.recitation_method?.trim()) payload.r = meta.recitation_method.trim();

  if (Object.keys(payload).length === 0) {
    return cleanDays;
  }

  const bytes = new TextEncoder().encode(JSON.stringify(payload));
  let bits = '';
  for (let i = 0; i < bytes.length; i++) {
    bits += bytes[i]
      .toString(2)
      .padStart(8, '0')
      .replace(/0/g, ZERO_BIT)
      .replace(/1/g, ONE_BIT);
  }
  return `${cleanDays}${META_START}${bits}${META_END}`;
}

export function decodeSessionMetadataFromDaysCount(raw: string): {
  days_count: string;
  circle_type: string;
  recitation_method: string;
} {
  const input = String(raw || '');
  const startIdx = input.indexOf(META_START);
  const endIdx = input.lastIndexOf(META_END);

  if (startIdx === -1 || endIdx <= startIdx) {
    return {
      days_count: stripSessionMetadata(input),
      circle_type: '',
      recitation_method: '',
    };
  }

  const cleanDays = stripSessionMetadata(input.slice(0, startIdx));
  const encodedBits = input.slice(startIdx + 1, endIdx);

  try {
    const bytes: number[] = [];
    for (let i = 0; i + 8 <= encodedBits.length; i += 8) {
      const byteStr = encodedBits
        .slice(i, i + 8)
        .replace(new RegExp(ZERO_BIT, 'g'), '0')
        .replace(new RegExp(ONE_BIT, 'g'), '1');
      if (!/^[01]{8}$/.test(byteStr)) continue;
      bytes.push(parseInt(byteStr, 2));
    }

    const jsonStr = new TextDecoder().decode(new Uint8Array(bytes));
    const parsed = JSON.parse(jsonStr) as {
      c?: string;
      r?: string;
    };

    return {
      days_count: cleanDays || '4 أيام',
      circle_type: typeof parsed.c === 'string' ? parsed.c : '',
      recitation_method: typeof parsed.r === 'string' ? parsed.r : '',
    };
  } catch {
    return {
      days_count: cleanDays || '4 أيام',
      circle_type: '',
      recitation_method: '',
    };
  }
}

export function hydrateSessionMetadata<T extends Partial<QuranSession>>(row: T): T {
  const decoded = decodeSessionMetadataFromDaysCount(row.days_count || '');
  return {
    ...row,
    days_count: decoded.days_count || row.days_count,
    circle_type: row.circle_type?.trim() || decoded.circle_type || undefined,
    recitation_method: row.recitation_method?.trim() || decoded.recitation_method || undefined,
  };
}

export function resolveDbPlatform(recitationMethod?: string, fallbackPlatform?: string): PlatformType {
  const combined = `${recitationMethod || ''} ${fallbackPlatform || ''}`.toLowerCase();
  if (combined.includes('google meet') || combined.includes('meet') || combined.includes('ميت')) {
    return 'Google Meet';
  }
  return 'Zoom';
}

export function isSessionFull(session: Pick<QuranSession, 'max_students' | 'registered_students_count'>): boolean {
  return (
    typeof session.max_students === 'number' &&
    session.max_students > 0 &&
    (session.registered_students_count ?? 0) >= session.max_students
  );
}

export function isSessionAvailable(
  session: Pick<QuranSession, 'status' | 'max_students' | 'registered_students_count'>
): boolean {
  return session.status === 'متاح' && !isSessionFull(session);
}

/**
 * Sorts Quran sessions so open & available sessions always appear first,
 * followed by full sessions, and finally closed/unavailable sessions.
 */
export function sortSessionsAvailableFirst<T extends QuranSession>(sessions: T[]): T[] {
  const getRank = (s: T): number => {
    if (s.status === 'متاح' && !isSessionFull(s)) return 0;
    if (s.status === 'متاح') return 1;
    return 2;
  };

  return sessions
    .map((session, index) => ({ session, index }))
    .sort((a, b) => {
      const rankDiff = getRank(a.session) - getRank(b.session);
      if (rankDiff !== 0) return rankDiff;
      return a.index - b.index;
    })
    .map((item) => item.session);
}
