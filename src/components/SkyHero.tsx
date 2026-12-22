import React, { useEffect, useRef, useState } from 'react';
import { Sparkles, Edit3 } from 'lucide-react';
import type { ResolvedSky } from '@/lib/types';
import {
  formatPrettyDate,
  greetingForSky,
  sublineForSky,
  todayISO,
} from '@/lib/timeOfDay';
import { getDailyMorningNote } from '@/data/morning-notes';
import { DEFAULT_BIRTHDAY_COASTER_NOTE, type BirthdayInfo } from '@/data/birthday';
import { DEFAULT_ANNIVERSARY_COASTER_NOTE, type MatchInfo } from '@/data/special-dates';
import type { SheffieldWeather } from '@/lib/sheffield';
import type { CupSceneController } from '@/three/coffeeCup';

interface SkyHeroProps {
  name: string;
  partnerSignoff: string;
  customMorningNotes: string[];
  now?: Date;
  sky: ResolvedSky;
  theme: 'light' | 'dark';
  activeRoom: string;
  daysLeftLabel: string;
  birthdayInfo: BirthdayInfo;
  matchInfo: MatchInfo;
  weather: SheffieldWeather | null;
  onEditNote: () => void;
}

const SKY_GRADIENTS: Record<ResolvedSky, [string, string, string]> = {
  dawn: ['#f6c8c3', '#fbe3cd', '#b8c4e0'],
  morning: ['#99c9ea', '#cfe8f4', '#f7f1e3'],
  afternoon: ['#86bfe4', '#cde7f2', '#f3ead9'],
  sunset: ['#493152', '#c86c7d', '#f1b379'],
  night: ['#151226', '#2c2042', '#523454'],
};

const HILL_BACK: Record<ResolvedSky, string> = {
  dawn: '#b7c7ad',
  morning: '#9cc49f',
  afternoon: '#8eb892',
  sunset: '#5e455c',
  night: '#28233f',
};

const HILL_FRONT: Record<ResolvedSky, string> = {
  dawn: '#8ea984',
  morning: '#74a678',
  afternoon: '#69996d',
  sunset: '#3c2e42',
  night: '#1e1931',
};

export const SkyHero: React.FC<SkyHeroProps> = ({
  name,
  partnerSignoff,
  customMorningNotes,
  now,
  sky,
  theme,
  activeRoom,
  daysLeftLabel,
  birthdayInfo,
  matchInfo,
  weather,
  onEditNote,
}) => {
  const hostRef = useRef<HTMLDivElement>(null);
  const controllerRef = useRef<CupSceneController | null>(null);
  const [live3d, setLive3d] = useState(false);

  const today = now || new Date();
  const note = getDailyMorningNote(today, customMorningNotes);
  const isBday = birthdayInfo.isBirthday;
  const isAnniv = !isBday && matchInfo.isAnniversary;
  const isCelebration = isBday || isAnniv;
  const [g0, g1, g2] = SKY_GRADIENTS[sky];
  const isDarkSky = sky === 'night' || sky === 'sunset';

  // Lazy-load Three.js coffee cup strictly after window load + idle callback
  // Skip completely for reduced motion, save-data, or no WebGL2
  useEffect(() => {
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    const conn = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection;
    const saveData = Boolean(conn?.saveData);
    if (prefersReduced || saveData) return;

    const testCanvas = document.createElement('canvas');
    const hasWebGL = Boolean(
      testCanvas.getContext('webgl2') || testCanvas.getContext('webgl')
    );
    if (!hasWebGL) return;

    let cancelled = false;

    const start = () => {
      if (cancelled || !hostRef.current) return;
      import('@/three/coffeeCup')
        .then(({ mountCoffeeCup }) => {
          if (cancelled || !hostRef.current) return;
          const isTouch = window.matchMedia?.('(pointer: coarse)').matches;
          const lowMem = ((navigator as Navigator & { deviceMemory?: number }).deviceMemory || 8) < 4;
          const lowCores = (navigator.hardwareConcurrency || 4) < 4;
          const quality: 'full' | 'light' = isTouch || lowMem || lowCores ? 'light' : 'full';
          const ctrl = mountCoffeeCup({
            container: hostRef.current,
            quality,
            getTheme: () => theme,
            getSkyPhase: () => sky,
          });
          if (ctrl) {
            controllerRef.current = ctrl;
            ctrl.setRoomMood(activeRoom);
            ctrl.setBirthday(isCelebration);
            setLive3d(true);
          }
        })
        .catch(() => {
          // Gracefully keep inline SVG poster
        });
    };

    const scheduleIdle = () => {
      const ric = (window as Window & { requestIdleCallback?: (cb: () => void, o?: { timeout: number }) => number }).requestIdleCallback;
      if (ric) ric(start, { timeout: 1200 });
      else window.setTimeout(start, 350);
    };

    if (document.readyState === 'complete') {
      scheduleIdle();
    } else {
      window.addEventListener('load', scheduleIdle, { once: true });
    }

    return () => {
      cancelled = true;
      window.removeEventListener('load', scheduleIdle);
      controllerRef.current?.destroy();
      controllerRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    controllerRef.current?.setTheme(theme);
  }, [theme]);

  useEffect(() => {
    controllerRef.current?.setSky(sky);
  }, [sky]);

  useEffect(() => {
    controllerRef.current?.setRoomMood(activeRoom);
  }, [activeRoom]);

  useEffect(() => {
    controllerRef.current?.setBirthday(isCelebration);
  }, [isCelebration]);

  const signText =
    partnerSignoff && partnerSignoff !== 'To be confirmed'
      ? `From ${partnerSignoff}`
      : 'With love';

  return (
    <section className="sky-hero" data-phase={sky} aria-label="Daily greeting and sky">
      {/* Living illustrated sky backdrop */}
      <svg
        className="sky-backdrop"
        viewBox="0 0 1200 340"
        preserveAspectRatio="xMidYMid slice"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id={`skyGrad-${sky}`} x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor={g0} />
            <stop offset="56%" stopColor={g1} />
            <stop offset="100%" stopColor={g2} />
          </linearGradient>
          <radialGradient id="sunHalo" cx="76%" cy="32%" r="28%">
            <stop offset="0%" stopColor="#fff7d6" stopOpacity={isDarkSky ? 0.42 : 0.85} />
            <stop offset="100%" stopColor="#ffd3a1" stopOpacity="0" />
          </radialGradient>
        </defs>

        <rect width="1200" height="340" fill={`url(#skyGrad-${sky})`} />
        <rect width="1200" height="340" fill="url(#sunHalo)" />

        {/* Stars & crescent moon at night */}
        {sky === 'night' && (
          <g fill="#fff5df">
            <circle cx="140" cy="48" r="1.8" opacity="0.8" />
            <circle cx="260" cy="82" r="1.4" opacity="0.65" />
            <circle cx="420" cy="38" r="2" opacity="0.9" />
            <circle cx="540" cy="70" r="1.3" opacity="0.7" />
            <circle cx="660" cy="44" r="1.8" opacity="0.85" />
            <circle cx="790" cy="88" r="1.4" opacity="0.6" />
            <circle cx="1010" cy="52" r="2.2" opacity="0.9" />
            <circle cx="1100" cy="112" r="1.6" opacity="0.7" />
            <circle cx="910" cy="110" r="1.2" opacity="0.55" />
            <path
              d="M935 58a24 24 0 1 0 24 30 19 19 0 1 1-24-30Z"
              fill="#fce9bc"
              opacity="0.92"
            />
          </g>
        )}

        {/* Warm sun / sunset orb */}
        {sky !== 'night' && (
          <circle
            cx={sky === 'sunset' ? 890 : sky === 'dawn' ? 860 : 910}
            cy={sky === 'sunset' ? 185 : sky === 'dawn' ? 155 : 88}
            r={sky === 'sunset' ? 48 : 34}
            fill={sky === 'sunset' ? '#ffd09c' : '#fff4cf'}
            opacity="0.92"
          />
        )}

        {/* Soft clouds */}
        {sky !== 'night' && (
          <g fill="#fff8f0" opacity={sky === 'sunset' ? 0.34 : 0.65}>
            <ellipse cx="220" cy="74" rx="54" ry="16" />
            <ellipse cx="255" cy="68" rx="34" ry="14" />
            <ellipse cx="640" cy="62" rx="68" ry="18" />
            <ellipse cx="685" cy="54" rx="38" ry="15" />
          </g>
        )}

        {/* Hot-air balloon floating in the open center-right sky */}
        <g transform="translate(705, 62)">
          <line x1="-3" y1="22" x2="-2" y2="31" stroke={isDarkSky ? '#d6b28e' : '#7b5c49'} strokeWidth="1.2" />
          <line x1="3" y1="22" x2="2" y2="31" stroke={isDarkSky ? '#d6b28e' : '#7b5c49'} strokeWidth="1.2" />
          <rect x="-4" y="31" width="8" height="6" rx="1.5" fill="#9c6844" />
          <path
            d="M0-2c-13 0-16 11-11 19 3 5 6 7 11 7s8-2 11-7c5-8 2-19-11-19Z"
            fill={isDarkSky ? '#e4809a' : '#d67482'}
          />
          <path
            d="M0-2c-5 0-6 12-4 26h8c2-14 1-26-4-26Z"
            fill="#f7d59c"
            opacity="0.72"
          />
        </g>

        {/* Birthday bunting & glowing warm lanterns on August 19 or Nov 22 */}
        {isCelebration && (
          <g aria-hidden="true">
            <path d="M-10 38 Q300 92 620 42 T1210 36" fill="none" stroke="rgba(232,185,106,0.72)" strokeWidth="1.8" />
            {[60, 145, 235, 330, 425, 520, 665, 760, 860, 955, 1055].map((bx, idx) => (
              <polygon
                key={bx}
                points={`${bx},${52 + Math.sin(idx) * 10} ${bx + 22},${50 + Math.sin(idx) * 10} ${bx + 11},${76 + Math.sin(idx) * 10}`}
                fill={idx % 3 === 0 ? '#e4809a' : idx % 3 === 1 ? '#f3c778' : '#fff3e2'}
                opacity="0.88"
              />
            ))}
            <g transform="translate(830, 108)">
              <circle cx="0" cy="0" r="18" fill="#ffd27d" opacity="0.28" />
              <rect x="-8" y="-10" width="16" height="20" rx="6" fill="#ffdf9e" />
            </g>
            <g transform="translate(1070, 128)">
              <circle cx="0" cy="0" r="15" fill="#f5a2ba" opacity="0.28" />
              <rect x="-7" y="-9" width="14" height="18" rx="5" fill="#ffd0df" />
            </g>
          </g>
        )}

        {/* Back rolling hill */}
        <path
          d="M0 245 Q280 185 590 232 T1200 218 L1200 340 L0 340 Z"
          fill={HILL_BACK[sky]}
        />

        {/* Cozy distant cottage with glowing window (visible between note coaster and coffee cup) */}
        <g transform="translate(612, 188)">
          <rect x="0" y="18" width="44" height="30" rx="3" fill={isDarkSky ? '#473348' : '#fbf3e8'} />
          <polygon points="-6,20 22,-4 50,20" fill={isDarkSky ? '#6e3b4e' : '#b85d6e'} />
          <rect x="18" y="30" width="9" height="18" rx="1.5" fill="#704731" />
          <rect x="6" y="25" width="8" height="8" rx="1.2" fill={isDarkSky ? '#ffd67d' : '#f2c879'} />
          <rect x="30" y="25" width="8" height="8" rx="1.2" fill={isDarkSky ? '#ffd67d' : '#f2c879'} />
          <rect x="32" y="2" width="6" height="12" fill={isDarkSky ? '#523c52' : '#9c6e58'} />
        </g>

        {/* Front rolling hill */}
        <path
          d="M0 278 Q340 226 680 274 T1200 256 L1200 340 L0 340 Z"
          fill={HILL_FRONT[sky]}
        />

        {/* Subtle Sheffield rain streaks, snowflakes, or mist */}
        {weather?.isRainy && (
          <g stroke={isDarkSky ? '#d9e7f5' : '#5e7f9c'} strokeWidth="1.3" strokeLinecap="round" opacity="0.52" aria-hidden="true">
            {Array.from({ length: 24 }, (_, idx) => {
              const rx = 60 + idx * 48;
              return (
                <line
                  key={rx}
                  className="sky-rain-line"
                  x1={rx}
                  y1={0}
                  x2={rx - 4}
                  y2={18}
                  style={{
                    animationDuration: `${1.3 + (idx % 4) * 0.25}s`,
                    animationDelay: `${(idx % 7) * 0.22}s`,
                  }}
                />
              );
            })}
          </g>
        )}
        {weather?.isSnowy && (
          <g fill="#fffdf9" opacity="0.72" aria-hidden="true">
            {Array.from({ length: 20 }, (_, idx) => {
              const sx = 50 + idx * 58;
              return (
                <circle
                  key={sx}
                  className="sky-snow-dot"
                  cx={sx}
                  cy={0}
                  r={idx % 3 === 0 ? 3 : 2}
                  style={{
                    animationDuration: `${4.5 + (idx % 5) * 0.9}s`,
                    animationDelay: `${(idx % 6) * 0.45}s`,
                  }}
                />
              );
            })}
          </g>
        )}
        {weather?.isFoggy && (
          <rect
            width="1200"
            height="340"
            fill={isDarkSky ? 'rgba(180,170,195,0.14)' : 'rgba(255,252,248,0.34)'}
            aria-hidden="true"
          />
        )}

        {/* Delicate wildflowers */}
        <g>
          <circle cx="180" cy="276" r="4" fill="#f7b2bf" />
          <circle cx="215" cy="284" r="3.5" fill="#fce4a6" />
          <circle cx="320" cy="268" r="4" fill="#fff6eb" />
          <circle cx="510" cy="278" r="3.5" fill="#f7b2bf" />
          <circle cx="620" cy="286" r="4" fill="#fce4a6" />
          <circle cx="845" cy="282" r="4" fill="#f7b2bf" />
          <circle cx="965" cy="274" r="3.5" fill="#fff6eb" />
        </g>
      </svg>

      {/* Left copy & morning note coaster */}
      <div className="hero-copy">
        <div>
          <div className="hero-date" style={{ flexWrap: 'wrap' }}>
            <Sparkles size={14} />
            <span>{formatPrettyDate(todayISO(today))}</span>
            <span>·</span>
            <span>
              {isBday
                ? `Happy ${birthdayInfo.ordinalAge} · Aug 19`
                : isAnniv
                  ? `Happy ${matchInfo.ordinalYears} · Nov 22`
                  : daysLeftLabel}
            </span>
            {weather && (
              <>
                <span>·</span>
                <span>{weather.city} · {weather.tempC}°C · {weather.label}</span>
              </>
            )}
          </div>
          <h1 className="hero-greeting">
            {isBday
              ? `Happy ${birthdayInfo.ordinalAge} birthday, ${name.trim() || 'Sukriti'}`
              : isAnniv
                ? `Happy ${matchInfo.ordinalYears} anniversary, ${name.trim() || 'Sukriti'}`
                : greetingForSky(sky, name)}
          </h1>
          <p className="hero-sub">
            {isBday
              ? 'Today is all golden light, warm cake, and soft wishes just for you.'
              : isAnniv
                ? `${matchInfo.daysSince} days since November 22, 2026, and still my favorite plot twist.`
                : sublineForSky(sky)}
          </p>
        </div>

        <div className="morning-coaster">
          <div className="coaster-label">
            <span>
              {isBday
                ? `Birthday note · ${birthdayInfo.ordinalAge} year`
                : isAnniv
                  ? `Anniversary note · Nov 22`
                  : `Morning note for you · Day ${note.index + 1} of ${note.total}`}
            </span>
            <button
              type="button"
              className="btn-ghost btn-sm"
              style={{ padding: '2px 6px', fontSize: 11, display: 'inline-flex', alignItems: 'center', gap: 4 }}
              onClick={onEditNote}
              title="Edit morning notes"
            >
              <Edit3 size={12} />
              Edit
            </button>
          </div>
          <p className="coaster-quote">
            &ldquo;{isBday ? DEFAULT_BIRTHDAY_COASTER_NOTE : isAnniv ? DEFAULT_ANNIVERSARY_COASTER_NOTE : note.text}&rdquo;
          </p>
          <div className="coaster-sign">{signText}</div>
        </div>
      </div>

      {/* Right slot: inline SVG poster immediately + lazy 3D stoneware coffee cup fading over */}
      <div className={`cup-stage ${live3d ? 'has-live-3d' : ''}`} aria-hidden="true">
        <svg className="cup-poster" viewBox="0 0 240 240" fill="none">
          <defs>
            <radialGradient id="cpGlowHero" cx="50%" cy="56%" r="48%">
              <stop offset="0%" stopColor="#E8B96A" stopOpacity="0.34" />
              <stop offset="100%" stopColor="#E8B96A" stopOpacity="0" />
            </radialGradient>
            <linearGradient id="cpBodyHero" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#EFE4D7" />
              <stop offset="48%" stopColor="#FFFBF5" />
              <stop offset="100%" stopColor="#DFCFC0" />
            </linearGradient>
          </defs>
          <circle cx="120" cy="134" r="96" fill="url(#cpGlowHero)" />
          <path d="M96 92c-8-14 10-22 2-38s8-20 4-28" stroke={isDarkSky ? '#f8d5df' : '#ffffff'} strokeWidth="6" strokeLinecap="round" opacity="0.55" />
          <path d="M122 88c10-16-10-24-2-42s10-18 4-26" stroke={isDarkSky ? '#f8d5df' : '#ffffff'} strokeWidth="7" strokeLinecap="round" opacity="0.6" />
          <ellipse cx="120" cy="186" rx="76" ry="18" fill="rgba(43,32,26,0.16)" />
          <ellipse cx="120" cy="180" rx="72" ry="16" fill="#F6ECE0" stroke="#C89E63" strokeWidth="2" />
          <path d="M168 118c26-4 32 42-2 46" stroke="#E8D8C6" strokeWidth="11" strokeLinecap="round" fill="none" />
          <path d="M68 106h104l-7 52c-2 15-16 26-34 26h-22c-18 0-32-11-34-26l-7-52Z" fill="url(#cpBodyHero)" stroke="#C99870" strokeWidth="2" />
          <ellipse cx="120" cy="106" rx="52" ry="13" fill="#6D412A" stroke="#C99870" strokeWidth="2.5" />
          <path d="M120 112c-10-6-15-12-8-14 4-1 7 2 8 4 1-2 4-5 8-4 7 2 2 8-8 14Z" fill="#F8EFE4" opacity="0.92" />
          <path d="M136 184l44-8" stroke="#D8AB62" strokeWidth="4" strokeLinecap="round" />
          <ellipse cx="132" cy="185" rx="9" ry="4" fill="#D8AB62" />
        </svg>
        <div
          ref={hostRef}
          className={`cup-canvas-host ${live3d ? 'is-live' : ''}`}
        />
      </div>
    </section>
  );
};
