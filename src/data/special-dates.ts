export const MATCH_YEAR = 2026;
export const MATCH_MONTH = 11; // November
export const MATCH_DAY = 22;

export interface MatchInfo {
  isAnniversary: boolean;
  isPreview: boolean;
  isMonthiversary: boolean;
  monthsSince: number;
  daysSince: number;
  daysUntil: number;
  years: number;
  ordinalYears: string;
  year: number;
}

function ordinal(n: number): string {
  const s = ['th', 'st', 'nd', 'rd'];
  const v = n % 100;
  return n + (s[(v - 20) % 10] || s[v] || s[0]);
}

export function getMatchInfo(date: Date, previewMode = false): MatchInfo {
  const month = date.getMonth() + 1;
  const day = date.getDate();
  const year = date.getFullYear();

  const todayUtc = Date.UTC(year, month - 1, day);
  const startUtc = Date.UTC(MATCH_YEAR, MATCH_MONTH - 1, MATCH_DAY);
  const daysSince = Math.max(0, Math.round((todayUtc - startUtc) / 86_400_000));

  const monthsRaw = (year - MATCH_YEAR) * 12 + (month - MATCH_MONTH);
  const isMonthiversary =
    day === MATCH_DAY && monthsRaw > 0 && !(month === MATCH_MONTH && day === MATCH_DAY);

  const isRealAnniv = month === MATCH_MONTH && day === MATCH_DAY && year > MATCH_YEAR;

  let nextYear = Math.max(year, MATCH_YEAR + 1);
  let targetUtc = Date.UTC(nextYear, MATCH_MONTH - 1, MATCH_DAY);
  if (targetUtc < todayUtc) {
    nextYear += 1;
    targetUtc = Date.UTC(nextYear, MATCH_MONTH - 1, MATCH_DAY);
  }
  const daysUntil = Math.round((targetUtc - todayUtc) / 86_400_000);

  const annivYear = previewMode && !isRealAnniv ? nextYear : year;
  const years = Math.max(1, annivYear - MATCH_YEAR);

  return {
    isAnniversary: isRealAnniv || previewMode,
    isPreview: previewMode && !isRealAnniv,
    isMonthiversary,
    monthsSince: Math.max(0, monthsRaw),
    daysSince,
    daysUntil,
    years,
    ordinalYears: ordinal(years),
    year: annivYear,
  };
}

export const DEFAULT_ANNIVERSARY_COASTER_NOTE =
  'Happy anniversary, Sukriti. One match on November 22, 2026, and somehow the whole year got warmer because of it.';

export const DEFAULT_ANNIVERSARY_LETTER = `Happy 1st anniversary, Sukriti.

November 22, 2026 started as just another day on a screen, and turned into the best plot twist of my year.

Thank you for every sleepy check-in, every laugh that ran past bedtime, every photo of coffee, and for making distance feel smaller than it should ever feel.

I still love the quiet version of us best. Here is to many more Novembers, more slow mornings, and a whole lot of coffees finally sitting at the same table.`;
