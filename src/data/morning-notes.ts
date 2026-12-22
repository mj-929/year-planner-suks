import type { OpenWhenLetter } from '@/lib/types';

/**
 * DAILY MORNING NOTES FOR SUKRITI
 * --------------------------------
 * Replace or add lines right here (or inside Settings -> Notes from me).
 * The planner picks one note gently each morning based on the day of the year,
 * and falls back to custom notes added in-app if you save them there.
 *
 * Notice: These starter lines are warm, quiet wishes ready for you to make
 * completely your own before gifting.
 */
export const STARTER_MORNING_NOTES: string[] = [
  'Coffee is warm and the morning is yours. Take it slow today.',
  'You do not have to earn rest today. You already deserve it.',
  'Five quiet minutes with your cup before the world asks for anything.',
  'I hope today gives you at least one laugh that surprises you.',
  'Whatever feels heavy this morning can be set down for a little while.',
  'Your pace is allowed to be soft. Good things still grow slowly.',
  'Save a small piece of today just for yourself.',
  'You make ordinary mornings feel like somewhere worth staying.',
  'Drink some water alongside that coffee. I am cheering for you.',
  'If today only has room for one good thing, let it be kindness to yourself.',
  'Step near a window for a minute and catch the sky.',
  'Some days are for climbing mountains. Some days are for warm mugs.',
  'Thank you for being my favorite part of quiet evenings and loud mornings.',
  'Leave the unfinished list on the table tonight. It will wait.',
  'A gentle reminder that you are doing better than your worried mind thinks.',
  'May your coffee be strong, your afternoon calm, and your pillow cold.',
  'Look how much softness you bring into every room you enter.',
  'Today gets to be simple. One cup, one page, one small win.',
  'Whenever you want to talk through the day, I am a call away.',
  'No rushing allowed in the first ten minutes of your morning.',
  'Pick the prettiest cup on the shelf today. No reason needed.',
  'I hope something sweet finds you before lunch.',
  'Little rituals matter more than grand plans. Pour slowly.',
  'Even a cloudy morning holds good light if you sit by the glass.',
  'Your laugh makes bad weeks feel remarkably short.',
  'You are allowed to change your mind about what matters this month.',
  'Sit with the sun for five minutes if it shows up today.',
  'Keep the afternoon light if the morning ran fast.',
  'Nothing on this page is a test. It is just a place to land.',
  'Happy morning, Sukriti. I am really glad it is you.',
  'Slow breath in, warm sip out. Everything else comes second.',
];

/**
 * SEALED "OPEN WHEN..." LETTERS
 * -----------------------------
 * Starter templates you can rewrite in your own words here or in Settings.
 */
export const STARTER_OPEN_WHEN_LETTERS: OpenWhenLetter[] = [
  {
    id: 'letter-tired',
    title: 'Open when you feel tired',
    prompt: 'For the evenings when everything ran long.',
    body: 'Put the phone face down for ten minutes. Make something warm, drop your shoulders, and let tonight stay small. You do not need to fix anything before morning. (Replace this note with your own words in Settings.)',
    sealColor: 'plum',
    isSample: true,
  },
  {
    id: 'letter-miss-me',
    title: 'Open when you miss me',
    prompt: 'Even on a busy afternoon.',
    body: 'Text me one word, even if it is just "coffee". I am probably thinking about our next slow walk together too. (Replace this note with your own words in Settings.)',
    sealColor: 'rose',
    isSample: true,
  },
  {
    id: 'letter-doubt',
    title: 'Open when you doubt yourself',
    prompt: 'When your mind turns loud.',
    body: 'Think of the last hard week you handled quietly and kept going anyway. You have so much steadiness in you, even when you cannot feel it. (Replace this note with your own words in Settings.)',
    sealColor: 'sage',
    isSample: true,
  },
  {
    id: 'letter-good-day',
    title: 'Open on a really good day',
    prompt: 'Save this feeling on paper.',
    body: 'Write down one small detail from today before it blurs into the week. Tell me everything later over coffee or ice cream. (Replace this note with your own words in Settings.)',
    sealColor: 'honey',
    isSample: true,
  },
];

export function getDailyMorningNote(
  date: Date,
  customNotes: string[] = []
): { text: string; index: number; isCustom: boolean } {
  const pool =
    customNotes.filter((line) => line.trim().length > 0).length > 0
      ? customNotes.filter((line) => line.trim().length > 0)
      : STARTER_MORNING_NOTES;
  const start = new Date(date.getFullYear(), 0, 0);
  const diff = date.getTime() - start.getTime();
  const dayOfYear = Math.floor(diff / 86_400_000);
  const index = Math.abs(dayOfYear) % pool.length;
  return {
    text: pool[index],
    index,
    isCustom: customNotes.filter((l) => l.trim().length > 0).length > 0,
  };
}
