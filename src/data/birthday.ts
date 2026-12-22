export const SUKRITI_BIRTH_YEAR = 1997;
export const SUKRITI_BIRTH_MONTH = 8; // August
export const SUKRITI_BIRTH_DAY = 19;

export interface BirthdayInfo {
  isBirthday: boolean;
  isPreview: boolean;
  age: number;
  ordinalAge: string;
  daysUntil: number;
  year: number;
}

function ordinal(n: number): string {
  const s = ['th', 'st', 'nd', 'rd'];
  const v = n % 100;
  return n + (s[(v - 20) % 10] || s[v] || s[0]);
}

export function getBirthdayInfo(date: Date, previewMode = false): BirthdayInfo {
  const month = date.getMonth() + 1;
  const day = date.getDate();
  const year = date.getFullYear();
  const isRealBirthday = month === SUKRITI_BIRTH_MONTH && day === SUKRITI_BIRTH_DAY;

  const todayUtc = Date.UTC(year, month - 1, day);
  let targetYear = year;
  let targetUtc = Date.UTC(targetYear, SUKRITI_BIRTH_MONTH - 1, SUKRITI_BIRTH_DAY);
  if (targetUtc < todayUtc) {
    targetYear += 1;
    targetUtc = Date.UTC(targetYear, SUKRITI_BIRTH_MONTH - 1, SUKRITI_BIRTH_DAY);
  }
  const daysUntil = Math.round((targetUtc - todayUtc) / 86_400_000);

  // When previewing before Aug 19, show her upcoming milestone age (30 in 2027!)
  const ageYear = previewMode && !isRealBirthday ? targetYear : year;
  const age = Math.max(1, ageYear - SUKRITI_BIRTH_YEAR);

  return {
    isBirthday: isRealBirthday || previewMode,
    isPreview: previewMode && !isRealBirthday,
    age,
    ordinalAge: ordinal(age),
    daysUntil,
    year: ageYear,
  };
}

export const DEFAULT_BIRTHDAY_COASTER_NOTE =
  'Happy birthday, Sukriti. Welcome to your softest, warmest, brightest chapter yet. Today is completely yours from the very first sip.';

export const DEFAULT_BIRTHDAY_LETTER = `Happy 30th birthday, Sukriti.

You made it to a whole new decade carrying the same warm heart, curious spark, and quiet steadiness that make everyone around you feel lucky just to know you.

My wish for your thirties is simple: unhurried mornings with good coffee, trips that turn into favorite stories, books that keep you up slightly past midnight, and people who love you softly and clearly every single day.

Thank you for letting me be part of your life. Here is to everything blooming ahead of you.`;

export const DEFAULT_THIRTY_THINGS: string[] = [
  'The way your laugh arrives a second early.',
  'How seriously you take a genuinely good cup of coffee.',
  'The warmth you bring into quiet rooms without trying.',
  'How deeply you remember tiny details about the people you love.',
  'The sparkle in your voice when you find a new book or cafe.',
  'Your quiet steadiness on weeks that try to rattle you.',
  'How you make plain Tuesday evenings feel special.',
  'The kindness you show strangers even when nobody watches.',
  'Your honest heart in conversations that actually matter.',
  'How effortlessly you turn small corners into cozy spaces.',
  'Your taste in late-night music and rainy-day plans.',
  'The way you look out for everyone around you before yourself.',
  'Your bravery when you try something unfamiliar anyway.',
  'How a slow walk with you fixes almost any noisy afternoon.',
  'The calm patience you keep when days go sideways.',
  'Your love for slow sunsets and unhurried mornings.',
  'How thoughtfully you celebrate the people in your life.',
  'The little jokes only the two of us still laugh at.',
  'Your curiosity about towns, stories, and languages.',
  'How safe it feels just sitting beside you in silence.',
  'Your courage to keep being gentle in a loud world.',
  'The way you care about the little details others skip.',
  'How bright you look when you are truly rested.',
  'Your grace through every quiet storm you have crossed.',
  'The comfort of hearing your voice at the end of a long day.',
  'Your ability to make distance feel smaller than a map.',
  'The joy you take in small rituals like lighting a candle.',
  'How deeply you root for the dreams of people you love.',
  'The way you are becoming more yourself every single year.',
  'And the simple fact that getting to love you is my favorite part.',
];
