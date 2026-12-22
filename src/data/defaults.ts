import { STARTER_OPEN_WHEN_LETTERS } from './morning-notes';
import {
  DEFAULT_BIRTHDAY_LETTER,
  DEFAULT_THIRTY_THINGS,
} from './birthday';
import type { PlannerState } from '@/lib/types';

/**
 * Clean, zero-mock-data initial state for Sukriti's 2027 planner.
 * Every log, card, date, trip, book, plant, expense, and journal entry starts
 * genuinely empty so nothing fake ever appears when she opens the link.
 */
export function createInitialState(): PlannerState {
  return {
    schemaVersion: 1,
    profile: {
      name: 'Sukriti',
      nickname: 'Suks',
      partnerSignoff: 'To be confirmed',
      year: 2027,
      themeMode: 'auto',
      skyPreview: 'auto',
      currency: '£',
      monthlyBudget: 1500,
      waterGoal: 8,
      stepGoal: 8000,
      sleepGoal: 8,
      readingPagesGoal: 20,
      readingBooksGoal: 24,
      forestXp: 0,
      lastBackupAt: null,
    },
    habits: [
      {
        id: 'h-coffee',
        title: 'Slow morning coffee',
        subtitle: 'Five quiet minutes first',
        icon: 'coffee',
        color: 'honey',
        doneDates: [],
        targetDaysPerWeek: 7,
      },
      {
        id: 'h-walk',
        title: 'Fresh air walk',
        subtitle: '20 min outside',
        icon: 'footprints',
        color: 'sage',
        doneDates: [],
        targetDaysPerWeek: 5,
      },
      {
        id: 'h-read',
        title: 'Read before bed',
        subtitle: '20 gentle pages',
        icon: 'book',
        color: 'rose',
        doneDates: [],
        targetDaysPerWeek: 6,
      },
      {
        id: 'h-stretch',
        title: 'Move & stretch',
        subtitle: 'Pilates or gentle yoga',
        icon: 'sparkles',
        color: 'lavender',
        doneDates: [],
        targetDaysPerWeek: 4,
      },
      {
        id: 'h-skin',
        title: 'Skincare PM',
        subtitle: 'Unwind slowly',
        icon: 'moon',
        color: 'sky',
        doneDates: [],
        targetDaysPerWeek: 7,
      },
      {
        id: 'h-journal',
        title: 'Three good things',
        subtitle: 'Tiny moments count',
        icon: 'feather',
        color: 'terracotta',
        doneDates: [],
        targetDaysPerWeek: 5,
      },
    ],
    water: {
      glassMl: 250,
      logsByDate: {},
    },
    coffee: {
      logsByDate: {},
    },
    steps: {
      logsByDate: {},
    },
    sleep: {
      logsByDate: {},
    },
    supplements: [],
    gentleCounter: {
      label: 'Slow mornings without doom-scrolling',
      note: 'No reset guilt. Every quiet morning simply adds a star.',
      dates: [],
    },
    events: [],
    goals: [],
    trips: [],
    dates: [],
    plants: [],
    wheel: {
      activePresetId: 'date-night',
      lastResult: null,
      presets: [
        {
          id: 'date-night',
          label: 'Date night',
          slices: [
            'Candlelit pasta',
            'Sunset walk',
            'Ice cream drive',
            'Board games',
            'Rooftop coffee',
            'Movie blanket fort',
            'Cook together',
            'Late bookshop',
          ],
        },
        {
          id: 'coffee-order',
          label: 'Coffee order',
          slices: [
            'Iced oat latte',
            'Warm cappuccino',
            'Vanilla cold brew',
            'Classic pour-over',
            'Espresso tonic',
            'Cinnamon flat white',
          ],
        },
        {
          id: 'sunday-reset',
          label: 'Sunday reset',
          slices: [
            'Fresh sheets',
            'Water plants',
            'Tidy desk corner',
            'Long warm shower',
            'Face mask + tea',
            'Bake something sweet',
          ],
        },
      ],
    },
    books: [],
    readingLog: {
      pagesByDate: {},
    },
    money: [],
    journal: {},
    lifeWheel: {
      Body: 5,
      Mind: 5,
      Mood: 5,
      Love: 5,
      People: 5,
      Craft: 5,
      Rest: 5,
      Wonder: 5,
    },
    focus: [],
    vision: {
      mantra: '2027: calm, soft, warm, mine.',
      cards: [],
    },
    loveNotes: {
      customMorningNotes: [],
      letters: STARTER_OPEN_WHEN_LETTERS,
    },
    birthday: {
      wish: '',
      wishYear: null,
      candleBlownYear: null,
      letterText: DEFAULT_BIRTHDAY_LETTER,
      thirtyThings: DEFAULT_THIRTY_THINGS,
    },
    activityLog: {},
  };
}
