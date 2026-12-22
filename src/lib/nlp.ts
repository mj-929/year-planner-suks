import { addDaysISO, todayISO } from './timeOfDay';

export type ParsedCaptureKind = 'event' | 'trip' | 'birthday' | 'anniversary' | 'book';

export interface ParsedCapture {
  kind: ParsedCaptureKind;
  title: string;
  date?: string; // YYYY-MM-DD
  month?: number;
  day?: number;
  time?: string; // HH:mm
  recurringDays?: number[];
  summary: string;
}

const WEEKDAYS: Record<string, number> = {
  sun: 0,
  sunday: 0,
  mon: 1,
  monday: 1,
  tue: 2,
  tues: 2,
  tuesday: 2,
  wed: 3,
  wednesday: 3,
  thu: 4,
  thur: 4,
  thurs: 4,
  thursday: 4,
  fri: 5,
  friday: 5,
  sat: 6,
  saturday: 6,
};

const MONTHS: Record<string, number> = {
  jan: 1,
  january: 1,
  feb: 2,
  february: 2,
  mar: 3,
  march: 3,
  apr: 4,
  april: 4,
  may: 5,
  jun: 6,
  june: 6,
  jul: 7,
  july: 7,
  aug: 8,
  august: 8,
  sep: 9,
  sept: 9,
  september: 9,
  oct: 10,
  october: 10,
  nov: 11,
  november: 11,
  dec: 12,
  december: 12,
};

function nextWeekdayISO(targetDow: number, now = new Date()): string {
  const cur = now.getDay();
  let diff = (targetDow - cur + 7) % 7;
  if (diff === 0) diff = 0;
  return addDaysISO(todayISO(now), diff);
}

/**
 * Parses natural-language input like:
 * - "Dinner with Priya Fri 8pm"
 * - "Pilates every mon wed 8am"
 * - "Udaipur trip Mar 14"
 * - "Mom's birthday Dec 20"
 * - "Our anniversary Feb 14"
 * - "Read Normal People"
 */
export function parseQuickCapture(rawInput: string, now = new Date()): ParsedCapture {
  const text = rawInput.trim();
  const lower = text.toLowerCase();

  // Detect kind
  let kind: ParsedCaptureKind = 'event';
  if (/\bbirthday\b|\bbday\b/.test(lower)) kind = 'birthday';
  else if (/\banniversary\b/.test(lower)) kind = 'anniversary';
  else if (/\btrip\b|\bflight\b|\bvacation\b|\bgetaway\b/.test(lower)) kind = 'trip';
  else if (/^read\s+/.test(lower)) kind = 'book';

  // Extract time like "4pm", "8:30 am", "19:00"
  let time: string | undefined;
  let cleaned = text;
  const timeMatch = cleaned.match(/\b(\d{1,2})(?::(\d{2}))?\s*(am|pm)\b/i);
  if (timeMatch) {
    let hh = Number(timeMatch[1]);
    const mm = Number(timeMatch[2] || '0');
    const ap = timeMatch[3].toLowerCase();
    if (ap === 'pm' && hh < 12) hh += 12;
    if (ap === 'am' && hh === 12) hh = 0;
    time = `${String(hh).padStart(2, '0')}:${String(mm).padStart(2, '0')}`;
    cleaned = cleaned.replace(timeMatch[0], '');
  } else {
    const time24 = cleaned.match(/\b([01]?\d|2[0-3]):([0-5]\d)\b/);
    if (time24) {
      time = `${String(Number(time24[1])).padStart(2, '0')}:${time24[2]}`;
      cleaned = cleaned.replace(time24[0], '');
    }
  }

  // Extract explicit month + day ("Mar 14", "14 March", "dec 20")
  let date: string | undefined;
  let month: number | undefined;
  let day: number | undefined;
  const mdRegex =
    /\b(jan(?:uary)?|feb(?:ruary)?|mar(?:ch)?|apr(?:il)?|may|jun(?:e)?|jul(?:y)?|aug(?:ust)?|sep(?:t(?:ember)?)?|oct(?:ober)?|nov(?:ember)?|dec(?:ember)?)\s+(\d{1,2})\b/i;
  const dmRegex =
    /\b(\d{1,2})\s+(jan(?:uary)?|feb(?:ruary)?|mar(?:ch)?|apr(?:il)?|may|jun(?:e)?|jul(?:y)?|aug(?:ust)?|sep(?:t(?:ember)?)?|oct(?:ober)?|nov(?:ember)?|dec(?:ember)?)\b/i;

  const md = cleaned.match(mdRegex);
  const dm = !md ? cleaned.match(dmRegex) : null;
  if (md) {
    month = MONTHS[md[1].toLowerCase()];
    day = Math.min(31, Math.max(1, Number(md[2])));
    cleaned = cleaned.replace(md[0], '');
  } else if (dm) {
    day = Math.min(31, Math.max(1, Number(dm[1])));
    month = MONTHS[dm[2].toLowerCase()];
    cleaned = cleaned.replace(dm[0], '');
  }

  if (month && day) {
    const year = now.getFullYear();
    const candidate = `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
    const today = todayISO(now);
    date = candidate < today ? `${year + 1}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}` : candidate;
  }

  // Recurring days ("every mon wed")
  let recurringDays: number[] | undefined;
  if (/\bevery\b/i.test(cleaned)) {
    const found: number[] = [];
    const tokens = cleaned.toLowerCase().split(/[\s,]+/);
    for (const tok of tokens) {
      if (tok in WEEKDAYS && !found.includes(WEEKDAYS[tok])) {
        found.push(WEEKDAYS[tok]);
      }
    }
    if (found.length > 0) {
      recurringDays = found;
      cleaned = cleaned.replace(/\bevery\b/gi, '');
      for (const word of Object.keys(WEEKDAYS)) {
        cleaned = cleaned.replace(new RegExp(`\\b${word}\\b`, 'gi'), '');
      }
      if (!date) date = nextWeekdayISO(found[0], now);
    }
  }

  // Relative dates
  if (!date) {
    if (/\btomorrow\b/i.test(cleaned)) {
      date = addDaysISO(todayISO(now), 1);
      cleaned = cleaned.replace(/\btomorrow\b/gi, '');
    } else if (/\btoday\b|\btonight\b/i.test(cleaned)) {
      date = todayISO(now);
      cleaned = cleaned.replace(/\b(today|tonight)\b/gi, '');
    } else {
      const tokens = cleaned.toLowerCase().split(/[\s,]+/);
      for (const tok of tokens) {
        if (tok in WEEKDAYS) {
          date = nextWeekdayISO(WEEKDAYS[tok], now);
          cleaned = cleaned.replace(new RegExp(`\\b${tok}\\b`, 'i'), '');
          break;
        }
      }
    }
  }

  if (kind === 'book') {
    cleaned = cleaned.replace(/^read\s+/i, '');
  }

  cleaned = cleaned
    .replace(/\s+/g, ' ')
    .replace(/^[,\s-]+|[,\s-]+$/g, '')
    .trim();

  const title = cleaned || text;
  const parts: string[] = [];
  if (kind === 'birthday') parts.push('Birthday');
  else if (kind === 'anniversary') parts.push('Anniversary');
  else if (kind === 'trip') parts.push('Trip postcard');
  else if (kind === 'book') parts.push('Shelf');
  else if (recurringDays) parts.push('Recurring plan');
  else parts.push(date ? 'Plan' : 'Task');

  if (date) parts.push(date);
  if (time) parts.push(`at ${time}`);
  if (recurringDays && recurringDays.length > 0) parts.push(`(${recurringDays.length}x/wk)`);

  return {
    kind,
    title,
    date: date || (kind === 'event' ? todayISO(now) : undefined),
    month,
    day,
    time,
    recurringDays,
    summary: parts.join(' · '),
  };
}
