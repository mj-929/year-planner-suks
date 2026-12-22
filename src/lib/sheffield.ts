import type { ResolvedSky } from './types';

export interface VisitorLocation {
  city: string;
  country: string;
  lat: number;
  lon: number;
  timezone: string;
  source?: string;
}

export const DEFAULT_LOCATION: VisitorLocation = {
  city: 'Sheffield',
  country: 'GB',
  lat: 53.3811,
  lon: -1.4701,
  timezone: 'Europe/London',
  source: 'default',
};

const DEG2RAD = Math.PI / 180;
const RAD2DEG = 180 / Math.PI;
const LOC_CACHE_KEY = 'sukriti_location_v1';
const LOC_TTL_MS = 60 * 60_000; // refresh hourly in case she travels

/**
 * Fetches her approximate city from Cloudflare Pages Functions (/api/location),
 * falling back cleanly to Sheffield, UK in offline/local dev.
 */
export async function fetchVisitorLocation(): Promise<VisitorLocation> {
  try {
    const cachedRaw = localStorage.getItem(LOC_CACHE_KEY);
    if (cachedRaw) {
      const parsed = JSON.parse(cachedRaw) as { data: VisitorLocation; fetchedAt: number };
      if (parsed?.data && Date.now() - parsed.fetchedAt < LOC_TTL_MS) {
        return parsed.data;
      }
    }
  } catch {}

  try {
    const res = await fetch('/api/location', { cache: 'no-store' });
    if (!res.ok) return DEFAULT_LOCATION;
    const data = (await res.json()) as VisitorLocation;
    if (typeof data.lat !== 'number' || typeof data.lon !== 'number') {
      return DEFAULT_LOCATION;
    }
    const clean: VisitorLocation = {
      city: data.city || DEFAULT_LOCATION.city,
      country: data.country || DEFAULT_LOCATION.country,
      lat: data.lat,
      lon: data.lon,
      timezone: data.timezone || DEFAULT_LOCATION.timezone,
      source: data.source,
    };
    try {
      localStorage.setItem(LOC_CACHE_KEY, JSON.stringify({ data: clean, fetchedAt: Date.now() }));
    } catch {}
    return clean;
  } catch {
    return DEFAULT_LOCATION;
  }
}

/**
 * Computes astronomical sunrise and sunset (UTC Date objects) for any lat/lon
 * using standard NOAA solar declination math. Zero external API calls needed.
 */
export function getSunTimes(date = new Date(), loc: VisitorLocation = DEFAULT_LOCATION): {
  sunrise: Date;
  sunset: Date;
} {
  const year = date.getUTCFullYear();
  const month = date.getUTCMonth();
  const day = date.getUTCDate();
  const startUtc = Date.UTC(year, 0, 1);
  const currentUtc = Date.UTC(year, month, day);
  const n = Math.floor((currentUtc - startUtc) / 86_400_000) + 1;

  const lngHour = loc.lon / 15;

  function calcEvent(isSunrise: boolean): Date {
    const t = n + ((isSunrise ? 6 : 18) - lngHour) / 24;
    const M = 0.9856 * t - 3.289;
    let L =
      M +
      1.916 * Math.sin(M * DEG2RAD) +
      0.02 * Math.sin(2 * M * DEG2RAD) +
      282.634;
    L = ((L % 360) + 360) % 360;

    let RA = Math.atan(0.91764 * Math.tan(L * DEG2RAD)) * RAD2DEG;
    RA = ((RA % 360) + 360) % 360;
    const Lquadrant = Math.floor(L / 90) * 90;
    const RAquadrant = Math.floor(RA / 90) * 90;
    RA = (RA + (Lquadrant - RAquadrant)) / 15;

    const sinDec = 0.39782 * Math.sin(L * DEG2RAD);
    const cosDec = Math.cos(Math.asin(sinDec));
    const zenith = 90.833;
    const cosH =
      (Math.cos(zenith * DEG2RAD) - sinDec * Math.sin(loc.lat * DEG2RAD)) /
      (cosDec * Math.cos(loc.lat * DEG2RAD));

    const clamped = Math.max(-1, Math.min(1, cosH));
    let H = isSunrise
      ? 360 - Math.acos(clamped) * RAD2DEG
      : Math.acos(clamped) * RAD2DEG;
    H /= 15;

    const T = H + RA - 0.06571 * t - 6.622;
    const UT = ((T - lngHour) % 24 + 24) % 24;

    return new Date(currentUtc + Math.round(UT * 3_600_000));
  }

  return {
    sunrise: calcEvent(true),
    sunset: calcEvent(false),
  };
}

export function resolveLocalSky(date = new Date(), loc: VisitorLocation = DEFAULT_LOCATION): ResolvedSky {
  const { sunrise, sunset } = getSunTimes(date, loc);
  const nowMs = date.getTime();
  const srMs = sunrise.getTime();
  const ssMs = sunset.getTime();
  const MIN = 60_000;

  // Handle wraparound when UTC day differs from solar event day (e.g. far east/west longitudes)
  const dayDiff = (a: number, b: number) => {
    let d = a - b;
    while (d > 43_200_000) d -= 86_400_000;
    while (d < -43_200_000) d += 86_400_000;
    return d;
  };

  const toSr = dayDiff(nowMs, srMs);
  const toSs = dayDiff(nowMs, ssMs);

  if (toSr >= -45 * MIN && toSr < 45 * MIN) return 'dawn';
  if (toSs >= -60 * MIN && toSs < 45 * MIN) return 'sunset';

  // Determine daylight using local hour if sunrise/sunset span across UTC midnight
  let localHour = date.getHours();
  try {
    localHour = Number(
      new Intl.DateTimeFormat('en-GB', {
        timeZone: loc.timezone,
        hour: '2-digit',
        hour12: false,
      }).format(date)
    );
  } catch {}

  if (toSr >= 45 * MIN && toSs < -60 * MIN) {
    return localHour < 12 ? 'morning' : 'afternoon';
  }
  return 'night';
}

export interface CityWeather {
  city: string;
  tempC: number;
  code: number;
  label: string;
  isRainy: boolean;
  isSnowy: boolean;
  isFoggy: boolean;
  fetchedAt: number;
}

const WEATHER_CACHE_KEY = 'sukriti_city_weather_v2';
const WEATHER_TTL_MS = 30 * 60_000;

function describeWmoCode(code: number): {
  label: string;
  isRainy: boolean;
  isSnowy: boolean;
  isFoggy: boolean;
} {
  if (code === 0) return { label: 'clear sky', isRainy: false, isSnowy: false, isFoggy: false };
  if (code === 1 || code === 2) return { label: 'soft clouds', isRainy: false, isSnowy: false, isFoggy: false };
  if (code === 3) return { label: 'overcast', isRainy: false, isSnowy: false, isFoggy: false };
  if (code === 45 || code === 48) return { label: 'misty', isRainy: false, isSnowy: false, isFoggy: true };
  if (code >= 51 && code <= 57) return { label: 'light drizzle', isRainy: true, isSnowy: false, isFoggy: false };
  if ((code >= 61 && code <= 67) || (code >= 80 && code <= 82)) {
    return { label: 'rain outside', isRainy: true, isSnowy: false, isFoggy: false };
  }
  if ((code >= 71 && code <= 77) || (code >= 85 && code <= 86)) {
    return { label: 'snowy', isRainy: false, isSnowy: true, isFoggy: false };
  }
  if (code >= 95) return { label: 'stormy', isRainy: true, isSnowy: false, isFoggy: false };
  return { label: 'calm', isRainy: false, isSnowy: false, isFoggy: false };
}

export async function fetchCityWeather(loc: VisitorLocation = DEFAULT_LOCATION): Promise<CityWeather | null> {
  try {
    const cachedRaw = localStorage.getItem(WEATHER_CACHE_KEY);
    if (cachedRaw) {
      const cached = JSON.parse(cachedRaw) as CityWeather;
      if (cached.city === loc.city && Date.now() - cached.fetchedAt < WEATHER_TTL_MS) {
        return cached;
      }
    }
  } catch {}

  try {
    const tzParam = encodeURIComponent(loc.timezone || 'auto');
    const res = await fetch(
      `https://api.open-meteo.com/v1/forecast?latitude=${loc.lat}&longitude=${loc.lon}&current=temperature_2m,weather_code&timezone=${tzParam}`
    );
    if (!res.ok) return null;
    const data = (await res.json()) as {
      current?: { temperature_2m?: number; weather_code?: number };
    };
    const temp = data.current?.temperature_2m;
    const code = data.current?.weather_code;
    if (typeof temp !== 'number' || typeof code !== 'number') return null;

    const desc = describeWmoCode(code);
    const weather: CityWeather = {
      city: loc.city,
      tempC: Math.round(temp),
      code,
      label: desc.label,
      isRainy: desc.isRainy,
      isSnowy: desc.isSnowy,
      isFoggy: desc.isFoggy,
      fetchedAt: Date.now(),
    };
    try {
      localStorage.setItem(WEATHER_CACHE_KEY, JSON.stringify(weather));
    } catch {}
    return weather;
  } catch {
    return null;
  }
}

/**
 * Formats a subtle two-place time whisper between wherever she currently is
 * and India (IST), handling DST automatically. If she's visiting India,
 * switches tenderly to "Same sky · IST HH:MM".
 */
export function getCityIndiaTimeWhisper(
  date = new Date(),
  loc: VisitorLocation = DEFAULT_LOCATION
): string {
  const ist = new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Asia/Kolkata',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  }).format(date);

  if (loc.country === 'IN' || loc.timezone === 'Asia/Kolkata') {
    return `${loc.city} · Same sky · ${ist}`;
  }

  let local = ist;
  try {
    local = new Intl.DateTimeFormat('en-GB', {
      timeZone: loc.timezone,
      hour: '2-digit',
      minute: '2-digit',
      hour12: false,
    }).format(date);
  } catch {}

  return `${loc.city} ${local} · IST ${ist}`;
}

// Backwards-compatible aliases
export type SheffieldWeather = CityWeather;
export const resolveSheffieldSky = (date = new Date()) => resolveLocalSky(date, DEFAULT_LOCATION);
export const fetchSheffieldWeather = () => fetchCityWeather(DEFAULT_LOCATION);
export const getUkIndiaTimeWhisper = (date = new Date()) => getCityIndiaTimeWhisper(date, DEFAULT_LOCATION);
