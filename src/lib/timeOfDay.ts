import type { ResolvedSky, SkyPhase, ThemeMode } from './types';

export function todayISO(date = new Date()): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function addDaysISO(baseISO: string, delta: number): string {
  const [y, m, d] = baseISO.split('-').map(Number);
  const dt = new Date(y, m - 1, d);
  dt.setDate(dt.getDate() + delta);
  return todayISO(dt);
}

export function daysBetweenISO(fromISO: string, toISO: string): number {
  const [fy, fm, fd] = fromISO.split('-').map(Number);
  const [ty, tm, td] = toISO.split('-').map(Number);
  const a = Date.UTC(fy, fm - 1, fd);
  const b = Date.UTC(ty, tm - 1, td);
  return Math.round((b - a) / 86_400_000);
}

export function formatPrettyDate(iso: string): string {
  const [y, m, d] = iso.split('-').map(Number);
  const dt = new Date(y, m - 1, d);
  return dt.toLocaleDateString('en-US', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
  });
}

export function formatShortDate(iso: string): string {
  const [y, m, d] = iso.split('-').map(Number);
  const dt = new Date(y, m - 1, d);
  return dt.toLocaleDateString('en-US', {
    day: 'numeric',
    month: 'short',
  });
}

export function resolveSkyPhase(pref: SkyPhase, date = new Date()): ResolvedSky {
  if (pref !== 'auto') return pref;
  const h = date.getHours();
  if (h >= 5 && h < 8) return 'dawn';
  if (h >= 8 && h < 12) return 'morning';
  if (h >= 12 && h < 17) return 'afternoon';
  if (h >= 17 && h < 20) return 'sunset';
  return 'night';
}

export function resolveTheme(mode: ThemeMode, sky: ResolvedSky): 'light' | 'dark' {
  if (mode === 'light') return 'light';
  if (mode === 'dark') return 'dark';
  return sky === 'night' || sky === 'sunset' ? 'dark' : 'light';
}

export function greetingForSky(sky: ResolvedSky, name: string): string {
  const safeName = name.trim() || 'Sukriti';
  switch (sky) {
    case 'dawn':
      return `Soft morning, ${safeName}`;
    case 'morning':
      return `Good morning, ${safeName}`;
    case 'afternoon':
      return `Good afternoon, ${safeName}`;
    case 'sunset':
      return `Good evening, ${safeName}`;
    case 'night':
      return `Cozy night, ${safeName}`;
  }
}

export function sublineForSky(sky: ResolvedSky): string {
  switch (sky) {
    case 'dawn':
      return 'The sky is waking up. Start with coffee and zero rush.';
    case 'morning':
      return 'Coffee is on. Pick one gentle thing for today and let the rest wait.';
    case 'afternoon':
      return 'Pause for a glass of water and a slow shoulder drop.';
    case 'sunset':
      return 'Light a warm corner and close the day without hurrying.';
    case 'night':
      return 'Everything unfinished can wait until tomorrow morning.';
  }
}

export function daysUntilNextOccurrence(month: number, day: number, now = new Date()): {
  days: number;
  nextYear: number;
  isToday: boolean;
} {
  const todayUTC = Date.UTC(now.getFullYear(), now.getMonth(), now.getDate());
  let targetYear = now.getFullYear();
  let targetUTC = Date.UTC(targetYear, month - 1, day);
  if (targetUTC < todayUTC) {
    targetYear += 1;
    targetUTC = Date.UTC(targetYear, month - 1, day);
  }
  const days = Math.round((targetUTC - todayUTC) / 86_400_000);
  return { days, nextYear: targetYear, isToday: days === 0 };
}

export function getWeekDates(anchorISO = todayISO()): string[] {
  const [y, m, d] = anchorISO.split('-').map(Number);
  const dt = new Date(y, m - 1, d);
  const dow = dt.getDay(); // 0=Sun..6=Sat
  const diffToMon = dow === 0 ? -6 : 1 - dow;
  dt.setDate(dt.getDate() + diffToMon);
  const result: string[] = [];
  for (let i = 0; i < 7; i++) {
    const item = new Date(dt);
    item.setDate(dt.getDate() + i);
    result.push(todayISO(item));
  }
  return result;
}
