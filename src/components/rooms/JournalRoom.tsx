import React, { useEffect, useState } from 'react';
import { Award, Flower2, Heart, Mail, Pause, Play, Plus, RotateCcw, Trash2 } from 'lucide-react';
import { getWeekDates, todayISO } from '@/lib/timeOfDay';
import { DEFAULT_BIRTHDAY_LETTER, type BirthdayInfo } from '@/data/birthday';
import { DEFAULT_ANNIVERSARY_LETTER, type MatchInfo } from '@/data/special-dates';
import {
  SealedAnniversaryLetterCard,
  SealedBirthdayLetterCard,
} from '@/components/BirthdayExperience';
import type { LifeWheelState, OpenWhenLetter, PlannerState, SectionKey, VisionCard } from '@/lib/types';

interface JournalRoomProps {
  state: PlannerState;
  birthdayInfo: BirthdayInfo;
  matchInfo: MatchInfo;
  updateSection: <K extends SectionKey>(
    key: K,
    updater: (prev: PlannerState[K]) => PlannerState[K]
  ) => void;
  toast: (msg: string) => void;
}

const WHEEL_KEYS: Array<keyof LifeWheelState> = [
  'Body',
  'Mind',
  'Mood',
  'Love',
  'People',
  'Craft',
  'Rest',
  'Wonder',
];

const VISION_GRAD: Record<VisionCard['tone'], string> = {
  coffee: 'linear-gradient(145deg, #5d3d2e 0%, #c8986c 100%)',
  sunrise: 'linear-gradient(145deg, #d87a84 0%, #f5c38b 100%)',
  meadow: 'linear-gradient(145deg, #4b7459 0%, #b5d2a7 100%)',
  rose: 'linear-gradient(145deg, #91415a 0%, #e48ca6 100%)',
  twilight: 'linear-gradient(145deg, #1f1936 0%, #7d577c 100%)',
  books: 'linear-gradient(145deg, #4c3324 0%, #b07f54 100%)',
};

const SEAL_BG: Record<OpenWhenLetter['sealColor'], string> = {
  rose: '#b85d6e',
  honey: '#c48633',
  plum: '#643d59',
  sage: '#4e6e58',
};

export const JournalRoom: React.FC<JournalRoomProps> = ({ state, birthdayInfo, matchInfo, updateSection, toast }) => {
  const today = todayISO();
  const weekDates = getWeekDates(today);
  const entry = state.journal[today] || {
    date: today,
    mood: 4,
    energy: 3,
    threeGood: ['', '', ''] as [string, string, string],
    note: '',
    weeklyWin: '',
    weeklyLetGo: '',
    weeklyWish: '',
  };

  // Focus Garden Pomodoro (Video 4!)
  const [focusDuration, setFocusDuration] = useState(25);
  const [secondsLeft, setSecondsLeft] = useState(25 * 60);
  const [running, setRunning] = useState(false);

  useEffect(() => {
    if (!running) return;
    const t = window.setInterval(() => {
      setSecondsLeft((s) => {
        if (s <= 1) {
          setRunning(false);
          updateSection('focus', (prev) => [
            ...prev,
            { id: `fc-${Date.now()}`, date: today, minutes: focusDuration, label: 'Focus flower' },
          ]);
          updateSection('profile', (p) => ({ ...p, forestXp: p.forestXp + 25 }));
          toast('A new flower bloomed in your garden.');
          return focusDuration * 60;
        }
        return s - 1;
      });
    }, 1000);
    return () => window.clearInterval(t);
  }, [running, focusDuration, today, updateSection, toast]);

  // Open when letters modal
  const [openLetter, setOpenLetter] = useState<OpenWhenLetter | null>(null);

  // Add Vision card
  const [vcCaption, setVcCaption] = useState('');
  const [vcTone, setVcTone] = useState<VisionCard['tone']>('coffee');
  const [vcImg, setVcImg] = useState('');

  const updateJournal = (patch: Partial<typeof entry>) => {
    updateSection('journal', (prev) => ({
      ...prev,
      [today]: { ...entry, ...patch },
    }));
  };

  // Life Wheel radar polygon points
  const cx = 130;
  const cy = 130;
  const rMax = 88;
  const radarPoints = WHEEL_KEYS.map((k, idx) => {
    const angle = (idx / WHEEL_KEYS.length) * Math.PI * 2 - Math.PI / 2;
    const val = (state.lifeWheel[k] || 5) / 10;
    return `${cx + Math.cos(angle) * rMax * val},${cy + Math.sin(angle) * rMax * val}`;
  }).join(' ');

  const mm = String(Math.floor(secondsLeft / 60)).padStart(2, '0');
  const ss = String(secondsLeft % 60).padStart(2, '0');

  const forestLevel = Math.floor(state.profile.forestXp / 100) + 1;
  const forestPct = state.profile.forestXp % 100;

  return (
    <div className="room-pane stack" style={{ gap: 18 }}>
      {/* Wax-Sealed "Open when..." Letters */}
      <div className="card">
        <div className="card-head">
          <div>
            <h2 className="card-title">Open when… letters</h2>
            <p className="card-sub">Tap a wax seal to open a note tucked aside for you. Customize in Settings.</p>
          </div>
          <Mail size={18} style={{ color: 'var(--accent)' }} />
        </div>
        <div className="letter-grid">
          {birthdayInfo.isBirthday && (
            <SealedBirthdayLetterCard
              info={birthdayInfo}
              letterText={state.birthday?.letterText || DEFAULT_BIRTHDAY_LETTER}
              partnerSignoff={state.profile.partnerSignoff}
            />
          )}
          {matchInfo.isAnniversary && (
            <SealedAnniversaryLetterCard
              info={matchInfo}
              letterText={DEFAULT_ANNIVERSARY_LETTER}
              partnerSignoff={state.profile.partnerSignoff}
            />
          )}
          {state.loveNotes.letters.map((letter) => (
            <button
              key={letter.id}
              type="button"
              className="envelope-card"
              onClick={() => {
                setOpenLetter(letter);
                updateSection('loveNotes', (prev) => ({
                  ...prev,
                  letters: prev.letters.map((l) =>
                    l.id === letter.id ? { ...l, openedOnce: true } : l
                  ),
                }));
              }}
            >
              <div className="wax-seal" style={{ background: SEAL_BG[letter.sealColor] }}>
                <Heart size={15} fill="currentColor" />
              </div>
              <div className="font-display" style={{ fontSize: 17 }}>{letter.title}</div>
              <div className="small muted" style={{ marginTop: 4 }}>{letter.prompt}</div>
              {letter.isSample && (
                <span className="sample-tag" style={{ marginTop: 10 }}>Starter note · edit in Settings</span>
              )}
            </button>
          ))}
        </div>
      </div>

      {/* Letter modal */}
      {openLetter && (
        <div className="modal-backdrop is-center" onClick={() => setOpenLetter(null)}>
          <div className="modal-card" onClick={(e) => e.stopPropagation()} role="dialog" aria-label={openLetter.title}>
            <div className="row-between" style={{ marginBottom: 12 }}>
              <div className="wax-seal" style={{ background: SEAL_BG[openLetter.sealColor], margin: 0 }}>
                <Heart size={15} fill="currentColor" />
              </div>
              <button type="button" className="btn btn-sm" onClick={() => setOpenLetter(null)}>
                Fold back
              </button>
            </div>
            <h2 className="font-display" style={{ fontSize: 26, marginBottom: 10 }}>{openLetter.title}</h2>
            <p style={{ fontSize: 16, lineHeight: 1.7, whiteSpace: 'pre-wrap' }}>{openLetter.body}</p>
            <div className="small muted" style={{ marginTop: 18, fontStyle: 'italic' }}>
              {state.profile.partnerSignoff !== 'To be confirmed'
                ? `Always, ${state.profile.partnerSignoff}`
                : 'Personalize this letter in Settings → Notes from me'}
            </div>
          </div>
        </div>
      )}

      <div className="bento-grid">
        {/* Daily Mood Journal + Close the Week Gently (Video 3!) */}
        <div className="card col-7">
          <div className="card-head">
            <div>
              <h2 className="card-title">How are you, really?</h2>
              <p className="card-sub">Three small good things and anything sitting on your mind.</p>
            </div>
          </div>

          <div className="stack" style={{ gap: 12 }}>
            <label className="small muted">
              Energy today: <strong>{entry.energy} / 5</strong>
              <input
                type="range"
                min={1}
                max={5}
                value={entry.energy}
                style={{ width: '100%', accentColor: 'var(--accent)', marginTop: 6 }}
                onChange={(e) => updateJournal({ energy: Number(e.target.value) })}
              />
            </label>

            <div className="stack" style={{ gap: 8 }}>
              <span className="eyebrow">Three good things</span>
              {[0, 1, 2].map((idx) => (
                <input
                  key={idx}
                  className="input"
                  placeholder={`Small good thing #${idx + 1}`}
                  value={entry.threeGood[idx] || ''}
                  onChange={(e) => {
                    const next: [string, string, string] = [...entry.threeGood] as [string, string, string];
                    next[idx] = e.target.value;
                    updateJournal({ threeGood: next });
                  }}
                />
              ))}
            </div>

            <div className="stack" style={{ gap: 6 }}>
              <span className="eyebrow">On your mind</span>
              <textarea
                className="textarea"
                rows={3}
                placeholder="Write freely. Everything stays private in your vault."
                value={entry.note}
                onChange={(e) => updateJournal({ note: e.target.value })}
              />
            </div>

            <div style={{ padding: 14, borderRadius: 16, background: 'var(--surface-soft)', border: '1px solid var(--border)' }}>
              <h3 className="font-display" style={{ fontSize: 18, marginBottom: 8 }}>Close the week gently</h3>
              <div className="stack" style={{ gap: 8 }}>
                <input className="input" placeholder="One moment I am proud of" value={entry.weeklyWin || ''} onChange={(e) => updateJournal({ weeklyWin: e.target.value })} />
                <input className="input" placeholder="One thing I am putting down" value={entry.weeklyLetGo || ''} onChange={(e) => updateJournal({ weeklyLetGo: e.target.value })} />
                <input className="input" placeholder="One soft wish for next week" value={entry.weeklyWish || ''} onChange={(e) => updateJournal({ weeklyWish: e.target.value })} />
              </div>
            </div>
          </div>
        </div>

        {/* Life Wheel Radar (Video 2 signature!) */}
        <div className="card col-5">
          <div className="card-head">
            <div>
              <h2 className="card-title">Your life wheel</h2>
              <p className="card-sub">Adjust softly whenever a season shifts.</p>
            </div>
          </div>

          <svg viewBox="0 0 260 260" style={{ width: '100%', maxWidth: 260, margin: '0 auto', display: 'block' }}>
            {[0.25, 0.5, 0.75, 1].map((r) => (
              <circle key={r} cx={cx} cy={cy} r={rMax * r} fill="none" stroke="var(--border)" strokeDasharray={r < 1 ? '3 3' : undefined} />
            ))}
            {WHEEL_KEYS.map((k, idx) => {
              const angle = (idx / WHEEL_KEYS.length) * Math.PI * 2 - Math.PI / 2;
              const lx = cx + Math.cos(angle) * (rMax + 24);
              const ly = cy + Math.sin(angle) * (rMax + 24);
              return (
                <g key={k}>
                  <line x1={cx} y1={cy} x2={cx + Math.cos(angle) * rMax} y2={cy + Math.sin(angle) * rMax} stroke="var(--border)" />
                  <text x={lx} y={ly} textAnchor="middle" dominantBaseline="middle" fill="var(--ink-soft)" fontSize="11.5" fontWeight="500">
                    {k}
                  </text>
                </g>
              );
            })}
            <polygon
              points={radarPoints}
              fill="color-mix(in srgb, var(--accent) 32%, transparent)"
              stroke="var(--accent)"
              strokeWidth="2.5"
            />
          </svg>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8, marginTop: 10 }}>
            {WHEEL_KEYS.map((k) => (
              <label key={k} className="small">
                <div className="row-between">
                  <span>{k}</span>
                  <span className="font-mono muted">{state.lifeWheel[k]}</span>
                </div>
                <input
                  type="range"
                  min={1}
                  max={10}
                  value={state.lifeWheel[k]}
                  style={{ width: '100%', accentColor: 'var(--accent)' }}
                  onChange={(e) =>
                    updateSection('lifeWheel', (prev) => ({ ...prev, [k]: Number(e.target.value) }))
                  }
                />
              </label>
            ))}
          </div>
        </div>
      </div>

      {/* Focus Garden + Blossom Forest + Keepsake Medals */}
      <div className="bento-grid">
        <div className="card col-7">
          <div className="card-head">
            <div>
              <h2 className="card-title">Focus garden</h2>
              <p className="card-sub">Every finished quiet session plants a flower on that day.</p>
            </div>
            <Flower2 size={18} style={{ color: 'var(--accent)' }} />
          </div>

          <div className="row-between" style={{ marginBottom: 14 }}>
            <div className="font-mono" style={{ fontSize: 42, fontWeight: 600 }}>{mm}:{ss}</div>
            <div className="row">
              {[15, 25, 50].map((m) => (
                <button
                  key={m}
                  type="button"
                  className={`pill-btn ${focusDuration === m ? 'is-accent' : ''}`}
                  onClick={() => {
                    setRunning(false);
                    setFocusDuration(m);
                    setSecondsLeft(m * 60);
                  }}
                >
                  {m}m
                </button>
              ))}
              <button type="button" className="btn btn-primary btn-sm" onClick={() => setRunning((r) => !r)}>
                {running ? <><Pause size={14} /> Pause</> : <><Play size={14} /> Start</>}
              </button>
              <button
                type="button"
                className="btn-ghost btn-sm"
                onClick={() => {
                  setRunning(false);
                  setSecondsLeft(focusDuration * 60);
                }}
                aria-label="Reset timer"
              >
                <RotateCcw size={14} />
              </button>
            </div>
          </div>

          <svg viewBox="0 0 520 110" style={{ width: '100%', borderRadius: 16, background: 'var(--sky-soft)' }}>
            <rect x="0" y="84" width="520" height="26" fill="var(--sage)" opacity="0.6" />
            {weekDates.map((d, idx) => {
              const count = state.focus.filter((f) => f.date === d).length;
              const x = 44 + idx * 72;
              const dayLbl = new Date(d + 'T00:00:00').toLocaleDateString('en-US', { weekday: 'short' });
              return (
                <g key={d} transform={`translate(${x}, 0)`}>
                  {count > 0 && (
                    <>
                      <line x1="0" y1="84" x2="0" y2={84 - Math.min(46, 24 + count * 10)} stroke="#4b7459" strokeWidth="3" />
                      <circle cx="0" cy={84 - Math.min(46, 24 + count * 10)} r="10" fill={idx % 2 === 0 ? '#e4809a' : '#f2c16b'} />
                      <circle cx="0" cy={84 - Math.min(46, 24 + count * 10)} r="4" fill="#fff7d6" />
                    </>
                  )}
                  <text x="0" y="100" textAnchor="middle" fill="#fffaf5" fontSize="10.5">{dayLbl}</text>
                </g>
              );
            })}
          </svg>
        </div>

        <div className="card col-5 stack" style={{ gap: 14 }}>
          <div>
            <div className="row-between">
              <h2 className="card-title">Blossom forest</h2>
              <span className="sample-tag">Level {forestLevel}</span>
            </div>
            <p className="card-sub">
              {state.profile.forestXp} XP · {100 - forestPct} to next bloom
            </p>
            <div style={{ height: 10, borderRadius: 999, background: 'var(--surface-soft)', overflow: 'hidden', marginTop: 10 }}>
              <div style={{ width: `${forestPct}%`, height: '100%', background: 'var(--sage)', transition: 'width 320ms var(--ease)' }} />
            </div>
            <svg viewBox="0 0 260 116" style={{ width: '100%', marginTop: 10 }} aria-hidden="true">
              <ellipse cx="130" cy="104" rx="88" ry="11" fill="var(--sage-soft)" />
              <path d="M128 104 Q129 74 130 56" stroke="#6b4934" strokeWidth="10" strokeLinecap="round" fill="none" />
              <path d="M129 76 Q112 64 98 56" stroke="#6b4934" strokeWidth="4.5" strokeLinecap="round" fill="none" />
              <path d="M130 72 Q148 60 162 52" stroke="#6b4934" strokeWidth="4.5" strokeLinecap="round" fill="none" />
              <circle cx="88" cy="48" r="22" fill="#e692a9" opacity="0.82" />
              <circle cx="170" cy="48" r="21" fill="#eea9bc" opacity="0.84" />
              <circle cx="110" cy="34" r="25" fill="#f3bfd0" opacity="0.9" />
              <circle cx="148" cy="34" r="23" fill="#e4809a" opacity="0.82" />
              <circle cx="129" cy="24" r="21" fill="#f7d1dc" opacity="0.92" />
              <circle cx="118" cy="42" r="10" fill="#a2c4a6" opacity="0.65" />
              <circle cx="144" cy="44" r="9" fill="#a2c4a6" opacity="0.55" />
              {/* Falling petals */}
              <ellipse cx="64" cy="76" rx="4" ry="2.2" fill="#f0a8bc" transform="rotate(-24 64 76)" />
              <ellipse cx="192" cy="80" rx="3.5" ry="2" fill="#f0a8bc" transform="rotate(18 192 80)" />
              <ellipse cx="82" cy="96" rx="3.8" ry="2" fill="#e894ab" transform="rotate(12 82 96)" />
              <ellipse cx="176" cy="95" rx="3.4" ry="1.8" fill="#f5c6d4" transform="rotate(-14 176 95)" />
            </svg>
          </div>

          <div>
            <div className="row" style={{ gap: 6, marginBottom: 8 }}>
              <Award size={16} style={{ color: 'var(--honey)' }} />
              <strong style={{ fontSize: 14 }}>Keepsake medals</strong>
            </div>
            <div className="row" style={{ gap: 8 }}>
              {['☕ First Cup', '📖 Quiet Page', '💧 Soft Pour', '🌸 Calm Bloom'].map((m) => (
                <span key={m} style={{ padding: '6px 10px', borderRadius: 999, background: 'var(--honey-soft)', fontSize: 12 }}>
                  {m}
                </span>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Vision Board Collage (Video 3!) */}
      <div className="card">
        <div className="card-head">
          <div>
            <h2 className="card-title">The life you are building</h2>
            <p className="card-sub">Edit your 2027 mantra or add polaroid memories and dreams.</p>
          </div>
        </div>

        <input
          className="input font-display"
          style={{ fontSize: 20, marginBottom: 14 }}
          value={state.vision.mantra}
          aria-label="2027 vision mantra"
          onChange={(e) => updateSection('vision', (prev) => ({ ...prev, mantra: e.target.value }))}
        />

        <div className="vision-grid">
          {state.vision.cards.map((vc) => (
            <div
              key={vc.id}
              style={{
                borderRadius: 16,
                padding: 8,
                background: 'var(--surface-soft)',
                border: '1px solid var(--border)',
                position: 'relative',
              }}
            >
              <button
                type="button"
                className="btn-ghost"
                style={{ position: 'absolute', top: 14, right: 14, background: 'rgba(0,0,0,0.32)', color: '#fff', padding: 4, borderRadius: 8, zIndex: 2 }}
                aria-label={`Remove ${vc.caption}`}
                onClick={() => updateSection('vision', (prev) => ({ ...prev, cards: prev.cards.filter((c) => c.id !== vc.id) }))}
              >
                <Trash2 size={12} />
              </button>
              <div
                style={{
                  height: 152,
                  borderRadius: 12,
                  background: vc.imageUrl ? `url(${vc.imageUrl}) center/cover` : VISION_GRAD[vc.tone],
                  display: 'grid',
                  placeItems: 'center',
                  overflow: 'hidden',
                }}
              >
                {!vc.imageUrl && (
                  <svg viewBox="0 0 120 80" width="96" height="64" opacity="0.72" aria-hidden="true">
                    {vc.tone === 'coffee' && (
                      <g fill="none" stroke="#fff7ec" strokeWidth="2.5" strokeLinecap="round">
                        <path d="M40 34h34v18c0 9-7 16-17 16s-17-7-17-16V34Z" />
                        <path d="M74 38h6c5 0 8 3 8 7s-3 7-8 7h-6" />
                        <path d="M49 26c0-5 5-6 3-11M59 24c0-5 5-6 3-11" />
                        <path d="M30 68h54" />
                      </g>
                    )}
                    {vc.tone === 'sunrise' && (
                      <g fill="none" stroke="#fff7ec" strokeWidth="2.5" strokeLinecap="round">
                        <circle cx="60" cy="40" r="14" />
                        <path d="M22 50h76M32 58h56M42 66h36" />
                      </g>
                    )}
                    {vc.tone === 'books' && (
                      <g fill="none" stroke="#fff7ec" strokeWidth="2.5" strokeLinejoin="round">
                        <rect x="28" y="48" width="64" height="12" rx="2" />
                        <rect x="34" y="34" width="52" height="12" rx="2" />
                        <rect x="40" y="20" width="40" height="12" rx="2" />
                      </g>
                    )}
                    {vc.tone === 'meadow' && (
                      <g fill="none" stroke="#fff7ec" strokeWidth="2.5" strokeLinecap="round">
                        <path d="M18 56 Q44 34 70 50 T104 42" />
                        <circle cx="44" cy="30" r="9" />
                        <path d="M44 39v16" />
                      </g>
                    )}
                    {vc.tone === 'rose' && (
                      <g fill="none" stroke="#fff7ec" strokeWidth="2.5" strokeLinecap="round">
                        <path d="M60 62 C36 46 34 26 48 24 c6-1 10 4 12 8 2-4 6-9 12-8 14 2 12 22-12 38Z" />
                      </g>
                    )}
                    {vc.tone === 'twilight' && (
                      <g fill="#fff7ec">
                        <path d="M64 20a18 18 0 1 0 18 24 14 14 0 1 1-18-24Z" />
                        <circle cx="34" cy="26" r="2" />
                        <circle cx="92" cy="30" r="2.2" />
                        <circle cx="44" cy="52" r="1.5" />
                      </g>
                    )}
                  </svg>
                )}
              </div>
              <div style={{ padding: '10px 4px 4px', fontSize: 13.5, fontFamily: 'var(--font-display)' }}>
                {vc.caption}
              </div>
            </div>
          ))}
        </div>

        <form
          className="row"
          onSubmit={(e) => {
            e.preventDefault();
            if (!vcCaption.trim()) return;
            updateSection('vision', (prev) => ({
              ...prev,
              cards: [
                ...prev.cards,
                { id: `vc-${Date.now()}`, caption: vcCaption.trim(), tone: vcTone, imageUrl: vcImg.trim() || undefined },
              ],
            }));
            setVcCaption('');
            setVcImg('');
            toast('Pinned to your vision board.');
          }}
        >
          <input className="input" style={{ flex: '1 1 180px' }} placeholder="Polaroid caption..." value={vcCaption} onChange={(e) => setVcCaption(e.target.value)} required />
          <input className="input" style={{ flex: '1 1 180px' }} placeholder="Optional photo URL" value={vcImg} onChange={(e) => setVcImg(e.target.value)} />
          <select className="select" style={{ width: 125 }} value={vcTone} onChange={(e) => setVcTone(e.target.value as VisionCard['tone'])}>
            <option value="coffee">Coffee</option>
            <option value="sunrise">Sunrise</option>
            <option value="meadow">Meadow</option>
            <option value="rose">Rose</option>
            <option value="twilight">Twilight</option>
            <option value="books">Books</option>
          </select>
          <button type="submit" className="btn btn-primary btn-sm"><Plus size={14} /> Pin</button>
        </form>
      </div>
    </div>
  );
};
