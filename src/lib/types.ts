export type RoomId =
  | 'today'
  | 'plans'
  | 'wellbeing'
  | 'people'
  | 'library'
  | 'money'
  | 'journal';

export type ThemeMode = 'auto' | 'light' | 'dark';
export type SkyPhase = 'auto' | 'dawn' | 'morning' | 'afternoon' | 'sunset' | 'night';
export type ResolvedSky = 'dawn' | 'morning' | 'afternoon' | 'sunset' | 'night';

export type SectionKey =
  | 'profile'
  | 'habits'
  | 'water'
  | 'coffee'
  | 'steps'
  | 'sleep'
  | 'supplements'
  | 'gentleCounter'
  | 'events'
  | 'goals'
  | 'trips'
  | 'dates'
  | 'plants'
  | 'wheel'
  | 'books'
  | 'readingLog'
  | 'money'
  | 'journal'
  | 'lifeWheel'
  | 'focus'
  | 'vision'
  | 'loveNotes'
  | 'birthday'
  | 'activityLog';

export interface ProfileSettings {
  name: string;
  nickname: string;
  partnerSignoff: string;
  year: number;
  themeMode: ThemeMode;
  skyPreview: SkyPhase;
  currency: '₹' | '$' | '€' | '£';
  monthlyBudget: number;
  waterGoal: number;
  stepGoal: number;
  sleepGoal: number;
  readingPagesGoal: number;
  readingBooksGoal: number;
  forestXp: number;
  lastBackupAt: string | null;
}

export interface HabitItem {
  id: string;
  title: string;
  subtitle: string;
  icon: string;
  color: 'sage' | 'rose' | 'honey' | 'lavender' | 'sky' | 'terracotta';
  doneDates: string[];
  targetDaysPerWeek?: number;
}

export interface WaterState {
  glassMl: number;
  logsByDate: Record<string, number>;
}

export interface CoffeeState {
  logsByDate: Record<string, { count: number; favorite: string }>;
}

export interface StepsState {
  logsByDate: Record<string, number>;
}

export interface SleepEntry {
  hours: number;
  quality: number; // 1 to 5
  bedtime: string;
  wakeTime: string;
}

export interface SleepState {
  logsByDate: Record<string, SleepEntry>;
}

export interface SupplementItem {
  id: string;
  name: string;
  dose: string;
  timeOfDay: string;
  color: 'rose' | 'sage' | 'honey' | 'lavender';
  doneDates: string[];
}

export interface GentleCounterState {
  label: string;
  note: string;
  dates: string[];
}

export interface CalendarEvent {
  id: string;
  title: string;
  date: string; // YYYY-MM-DD
  time?: string; // HH:mm
  category: 'date' | 'task' | 'care' | 'habit' | 'note';
  done: boolean;
  recurringDays?: number[]; // 0=Sun..6=Sat
}

export interface GoalStep {
  id: string;
  text: string;
  done: boolean;
}

export interface GoalItem {
  id: string;
  title: string;
  subtitle: string;
  color: 'rose' | 'sage' | 'honey' | 'sky';
  targetDate: string;
  steps: GoalStep[];
  isSample?: boolean;
}

export interface PackingItem {
  id: string;
  text: string;
  packed: boolean;
}

export interface TripItem {
  id: string;
  destination: string;
  note: string;
  startDate: string; // YYYY-MM-DD
  endDate?: string;
  theme: 'coast' | 'palace' | 'hills' | 'city' | 'forest';
  packing: PackingItem[];
  isSample?: boolean;
}

export interface SpecialDateItem {
  id: string;
  title: string;
  person: string;
  kind: 'birthday' | 'anniversary' | 'milestone';
  month: number; // 1-12
  day: number; // 1-31
  year?: number; // optional start/birth year
  note?: string;
  pinned?: boolean;
  candleLit?: boolean;
  isSample?: boolean;
  isPermanent?: boolean;
}

export interface PlantItem {
  id: string;
  name: string;
  species: string;
  waterEveryDays: number;
  lastWatered: string; // YYYY-MM-DD
  potColor: 'terracotta' | 'sage' | 'cream' | 'plum';
  style: 'monstera' | 'cactus' | 'fern' | 'blossom';
  isSample?: boolean;
}

export interface WheelPreset {
  id: string;
  label: string;
  slices: string[];
}

export interface WheelState {
  activePresetId: string;
  presets: WheelPreset[];
  lastResult: string | null;
}

export interface BookItem {
  id: string;
  title: string;
  author: string;
  totalPages: number;
  currentPage: number;
  status: 'reading' | 'finished' | 'want';
  spineColor: string;
  textColor: string;
  finishedDate?: string;
  note?: string;
  isSample?: boolean;
}

export interface ReadingLogState {
  pagesByDate: Record<string, number>;
}

export type ExpenseCategory =
  | 'Coffee & Treats'
  | 'Home'
  | 'Food'
  | 'Fun & Dates'
  | 'Shopping'
  | 'Travel'
  | 'Care';

export interface ExpenseItem {
  id: string;
  title: string;
  amount: number;
  category: ExpenseCategory;
  date: string; // YYYY-MM-DD
  isSample?: boolean;
}

export interface JournalEntry {
  date: string;
  mood: number; // 1-5
  energy: number; // 1-5
  threeGood: [string, string, string];
  note: string;
  weeklyWin?: string;
  weeklyLetGo?: string;
  weeklyWish?: string;
}

export interface LifeWheelState {
  Body: number;
  Mind: number;
  Mood: number;
  Love: number;
  People: number;
  Craft: number;
  Rest: number;
  Wonder: number;
}

export interface FocusSession {
  id: string;
  date: string; // YYYY-MM-DD
  minutes: number;
  label: string;
}

export interface VisionCard {
  id: string;
  caption: string;
  imageUrl?: string;
  tone: 'sunrise' | 'coffee' | 'meadow' | 'rose' | 'twilight' | 'books';
  tall?: boolean;
  isSample?: boolean;
}

export interface VisionState {
  mantra: string;
  cards: VisionCard[];
}

export interface OpenWhenLetter {
  id: string;
  title: string;
  prompt: string;
  body: string;
  sealColor: 'rose' | 'honey' | 'plum' | 'sage';
  openedOnce?: boolean;
  isSample?: boolean;
}

export interface LoveNotesState {
  customMorningNotes: string[];
  letters: OpenWhenLetter[];
}

export interface BirthdayState {
  wish: string;
  wishYear: number | null;
  candleBlownYear: number | null;
  letterText: string;
  thirtyThings: string[];
}

export interface PlannerState {
  schemaVersion: number;
  profile: ProfileSettings;
  habits: HabitItem[];
  water: WaterState;
  coffee: CoffeeState;
  steps: StepsState;
  sleep: SleepState;
  supplements: SupplementItem[];
  gentleCounter: GentleCounterState;
  events: CalendarEvent[];
  goals: GoalItem[];
  trips: TripItem[];
  dates: SpecialDateItem[];
  plants: PlantItem[];
  wheel: WheelState;
  books: BookItem[];
  readingLog: ReadingLogState;
  money: ExpenseItem[];
  journal: Record<string, JournalEntry>;
  lifeWheel: LifeWheelState;
  focus: FocusSession[];
  vision: VisionState;
  loveNotes: LoveNotesState;
  birthday?: BirthdayState;
  activityLog: Record<string, number>;
}

export type SectionVersions = Partial<Record<SectionKey, string>>;

export type SyncStatus = 'local' | 'unpaired' | 'syncing' | 'synced' | 'offline' | 'error';

export interface SyncInfo {
  status: SyncStatus;
  lastSyncedAt: string | null;
  revision: number;
  message?: string;
}
