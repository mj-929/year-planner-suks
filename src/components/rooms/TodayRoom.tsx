import React, { useMemo, useState } from 'react';
import {
  Check,
  Coffee,
  Droplets,
  Feather,
  Footprints,
  Moon,
  Plus,
  Sparkles,
  BookOpen,
  Undo2,
  Trash2,
} from 'lucide-react';
import { parseQuickCapture } from '@/lib/nlp';
import { addDaysISO, formatShortDate, todayISO } from '@/lib/timeOfDay';
import {
  DEFAULT_BIRTHDAY_LETTER,
  DEFAULT_THIRTY_THINGS,
  type BirthdayInfo,
} from '@/data/birthday';
import {
  DEFAULT_ANNIVERSARY_LETTER,
  type MatchInfo,
} from '@/data/special-dates';
import { AnniversaryBannerCard, BirthdayCenterpiece } from '@/components/BirthdayExperience';
import type { HabitItem, PlannerState, SectionKey } from '@/lib/types';

interface TodayRoomProps {
  state: PlannerState;
  birthdayInfo: BirthdayInfo;
  matchInfo: MatchInfo;
  updateSection: <K extends SectionKey>(
    key: K,
    updater: (prev: PlannerState[K]) => PlannerState[K]
  ) => void;
  onCapture: (input: string) => void;
  onOpenRoom: (room: 'plans' | 'people' | 'library' | 'journal') => void;
  onReplayPetals: () => void;
  toast: (msg: string) => void;
}

const HABIT_ICONS: Record<string, React.ReactNode> = {
  coffee: <Coffee size={15} />,
  footprints: <Footprints size={15} />,
  book: <BookOpen size={15} />,
  sparkles: <Sparkles size={15} />,
  moon: <Moon size={15} />,
  feather: <Feather size={15} />,
};

const MOODS = [
  { v: 1, label: 'Tender', face: '😔' },
  { v: 2, label: 'Low', face: '😕' },
  { v: 3, label: 'Calm', face: '🙂' },
  { v: 4, label: 'Warm', face: '😊' },
  { v: 5, label: 'Glowing', face: '🥰' },
];

export const TodayRoom: React.FC<TodayRoomProps> = ({
  state,
  birthdayInfo,
  matchInfo,
  updateSection,
  onCapture,
  onOpenRoom,
  onReplayPetals,
  toast,
}) => {
  const today = todayISO();
  const [capture, setCapture] = useState('');
  const [addingHabit, setAddingHabit] = useState(false);
  const [newHabitTitle, setNewHabitTitle] = useState('');
  const [newHabitSub, setNewHabitSub] = useState('');
  const [newHabitColor, setNewHabitColor] = useState<HabitItem['color']>('sage');

  const preview = useMemo(
    () => (capture.trim() ? parseQuickCapture(capture) : null),
    [capture]
  );

  const waterCount = state.water.logsByDate[today] || 0;
  const waterGoal = state.profile.waterGoal || 8;
  const waterPct = Math.min(100, Math.round((waterCount / waterGoal) * 100));

  const coffeeToday = state.coffee.logsByDate[today] || {
    count: 0,
    favorite: 'Iced oat latte',
  };

  const stepsToday = state.steps.logsByDate[today] || 0;
  const stepGoal = state.profile.stepGoal || 8000;
  const stepRatio = Math.min(1, stepsToday / stepGoal);

  const recentDays = useMemo(
    () => Array.from({ length: 7 }, (_, i) => addDaysISO(today, i - 6)),
    [today]
  );

  const habitDoneTodayCount = state.habits.filter((h) =>
    h.doneDates.includes(today)
  ).length;

  const todayJournal = state.journal[today];

  const handleToggleHabit = (id: string) => {
    updateSection('habits', (prev) =>
      prev.map((h) => {
        if (h.id !== id) return h;
        const exists = h.doneDates.includes(today);
        const doneDates = exists
          ? h.doneDates.filter((d) => d !== today)
          : [...h.doneDates, today];
        return { ...h, doneDates };
      })
    );
    updateSection('profile', (p) => ({ ...p, forestXp: p.forestXp + 10 }));
    updateSection('activityLog', (log) => ({
      ...log,
      [today]: (log[today] || 0) + 1,
    }));
  };

  const handleAddHabit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newHabitTitle.trim()) return;
    const item: HabitItem = {
      id: `h-${Date.now()}`,
      title: newHabitTitle.trim(),
      subtitle: newHabitSub.trim() || 'A gentle daily ritual',
      icon: 'sparkles',
      color: newHabitColor,
      doneDates: [],
    };
    updateSection('habits', (prev) => [...prev, item]);
    setNewHabitTitle('');
    setNewHabitSub('');
    setAddingHabit(false);
    toast('Added to your daily rituals.');
  };

  const handleWater = (delta: number) => {
    updateSection('water', (prev) => {
      const next = Math.max(0, (prev.logsByDate[today] || 0) + delta);
      return { ...prev, logsByDate: { ...prev.logsByDate, [today]: next } };
    });
    if (delta > 0) {
      updateSection('activityLog', (log) => ({
        ...log,
        [today]: (log[today] || 0) + 1,
      }));
    }
  };

  const handleCoffee = () => {
    updateSection('coffee', (prev) => ({
      logsByDate: {
        ...prev.logsByDate,
        [today]: {
          count: (prev.logsByDate[today]?.count || 0) + 1,
          favorite: prev.logsByDate[today]?.favorite || 'Iced oat latte',
        },
      },
    }));
    toast('Enjoy every warm sip.');
  };

  const handleAddSteps = (delta: number) => {
    updateSection('steps', (prev) => ({
      logsByDate: {
        ...prev.logsByDate,
        [today]: Math.max(0, (prev.logsByDate[today] || 0) + delta),
      },
    }));
  };

  const handleMood = (mood: number) => {
    updateSection('journal', (prev) => ({
      ...prev,
      [today]: {
        date: today,
        mood,
        energy: prev[today]?.energy ?? 3,
        threeGood: prev[today]?.threeGood ?? ['', '', ''],
        note: prev[today]?.note ?? '',
      },
    }));
    toast('Checked in gently.');
  };

  const upcomingEvents = state.events
    .filter((ev) => !ev.done)
    .sort((a, b) => a.date.localeCompare(b.date))
    .slice(0, 4);

  return (
    <div className="room-pane">
      {birthdayInfo.isBirthday && (
        <BirthdayCenterpiece
          info={birthdayInfo}
          birthday={
            state.birthday || {
              wish: '',
              wishYear: null,
              candleBlownYear: null,
              letterText: DEFAULT_BIRTHDAY_LETTER,
              thirtyThings: DEFAULT_THIRTY_THINGS,
            }
          }
          partnerSignoff={state.profile.partnerSignoff}
          onBlowCandle={() => {
            const cur = state.birthday || {
              wish: '',
              wishYear: null,
              candleBlownYear: null,
              letterText: DEFAULT_BIRTHDAY_LETTER,
              thirtyThings: DEFAULT_THIRTY_THINGS,
            };
            const willBlow = cur.candleBlownYear !== birthdayInfo.year;
            updateSection('birthday', () => ({
              ...cur,
              candleBlownYear: willBlow ? birthdayInfo.year : null,
            }));
            if (willBlow) {
              onReplayPetals();
              toast('Make a sweet wish for your 30s.');
            }
          }}
          onSaveWish={(wish) => {
            const cur = state.birthday || {
              wish: '',
              wishYear: null,
              candleBlownYear: null,
              letterText: DEFAULT_BIRTHDAY_LETTER,
              thirtyThings: DEFAULT_THIRTY_THINGS,
            };
            updateSection('birthday', () => ({
              ...cur,
              wish,
              wishYear: birthdayInfo.year,
            }));
            toast('Your birthday wish is tucked away safely.');
          }}
          onReplayPetals={onReplayPetals}
        />
      )}

      {!birthdayInfo.isBirthday && matchInfo.isAnniversary && (
        <AnniversaryBannerCard
          info={matchInfo}
          letterText={DEFAULT_ANNIVERSARY_LETTER}
          partnerSignoff={state.profile.partnerSignoff}
          onReplayPetals={onReplayPetals}
        />
      )}

      {/* Natural-language Quick Capture (Video 1 & Video 2) */}
      <form
        className="capture-bar"
        onSubmit={(e) => {
          e.preventDefault();
          if (!capture.trim()) return;
          onCapture(capture);
          setCapture('');
        }}
      >
        <Sparkles size={17} style={{ color: 'var(--accent)', flexShrink: 0 }} />
        <input
          className="capture-input"
          value={capture}
          onChange={(e) => setCapture(e.target.value)}
          placeholder='Try: "Coffee Fri 5pm" or "Udaipur trip Mar 14"'
          aria-label="Quick capture"
        />
        {preview && <span className="capture-preview">{preview.summary}</span>}
        <button type="submit" className="btn btn-primary btn-sm">
          Add
        </button>
      </form>

      <div className="bento-grid">
        {/* Daily Habit Tiles */}
        <div className="card col-8">
          <div className="card-head">
            <div>
              <h2 className="card-title">Daily rituals</h2>
              <p className="card-sub">
                {habitDoneTodayCount} of {state.habits.length} done today. Missed days simply wait until tomorrow.
              </p>
            </div>
            <button
              type="button"
              className="btn btn-sm"
              onClick={() => setAddingHabit((v) => !v)}
            >
              <Plus size={14} /> Add ritual
            </button>
          </div>

          {addingHabit && (
            <form
              onSubmit={handleAddHabit}
              className="row"
              style={{ marginBottom: 14, padding: 12, background: 'var(--surface-soft)', borderRadius: 14 }}
            >
              <input
                className="input"
                style={{ flex: '1 1 180px' }}
                placeholder="Habit title"
                value={newHabitTitle}
                onChange={(e) => setNewHabitTitle(e.target.value)}
                required
              />
              <input
                className="input"
                style={{ flex: '1 1 160px' }}
                placeholder="Soft subtitle"
                value={newHabitSub}
                onChange={(e) => setNewHabitSub(e.target.value)}
              />
              <select
                className="select"
                style={{ width: 120 }}
                value={newHabitColor}
                onChange={(e) => setNewHabitColor(e.target.value as HabitItem['color'])}
              >
                <option value="sage">Sage</option>
                <option value="rose">Rose</option>
                <option value="honey">Honey</option>
                <option value="lavender">Lavender</option>
                <option value="sky">Sky</option>
                <option value="terracotta">Terracotta</option>
              </select>
              <button type="submit" className="btn btn-primary btn-sm">
                Save
              </button>
            </form>
          )}

          <div className="habit-grid">
            {state.habits.map((h) => {
              const done = h.doneDates.includes(today);
              return (
                <div
                  key={h.id}
                  className={`habit-tile ${done ? 'is-done' : ''}`}
                  data-color={h.color}
                >
                  <div className="habit-top">
                    <button
                      type="button"
                      onClick={() => handleToggleHabit(h.id)}
                      className="habit-icon"
                      style={{ border: 0 }}
                      aria-label={`Toggle ${h.title}`}
                    >
                      {HABIT_ICONS[h.icon] || <Sparkles size={15} />}
                    </button>
                    <div className="row" style={{ gap: 4 }}>
                      <button
                        type="button"
                        onClick={() => handleToggleHabit(h.id)}
                        className="habit-check"
                        aria-label={done ? `Mark ${h.title} undone` : `Mark ${h.title} done`}
                      >
                        {done && <Check size={13} strokeWidth={2.6} />}
                      </button>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleToggleHabit(h.id)}
                    style={{ border: 0, background: 'transparent', padding: 0, textAlign: 'left' }}
                  >
                    <div style={{ fontWeight: 600, fontSize: 13.5 }}>{h.title}</div>
                    <div className="small muted">{h.subtitle}</div>
                    <div className="habit-dots" aria-label="Last 7 days">
                      {recentDays.map((d) => (
                        <span
                          key={d}
                          className={`habit-dot ${h.doneDates.includes(d) ? 'on' : ''}`}
                        />
                      ))}
                    </div>
                  </button>
                  <button
                    type="button"
                    className="btn-ghost"
                    style={{
                      position: 'absolute',
                      bottom: 8,
                      right: 8,
                      padding: 4,
                      borderRadius: 8,
                      opacity: 0.45,
                    }}
                    title="Remove ritual"
                    aria-label={`Remove ${h.title}`}
                    onClick={() =>
                      updateSection('habits', (prev) => prev.filter((item) => item.id !== h.id))
                    }
                  >
                    <Trash2 size={12} />
                  </button>
                </div>
              );
            })}
          </div>
        </div>

        {/* Pour-a-Glass Water + Morning Coffee Cup */}
        <div className="card col-4">
          <div className="card-head">
            <div>
              <h2 className="card-title">Pour a glass</h2>
              <p className="card-sub">
                {waterCount} of {waterGoal} glasses ({(waterCount * 0.25).toFixed(2)} L)
              </p>
            </div>
            <Droplets size={18} style={{ color: 'var(--sky)' }} />
          </div>

          <div className="water-wrap">
            <svg className="glass-svg" viewBox="0 0 120 150" aria-label={`Water glass ${waterPct}% full`}>
              <defs>
                <clipPath id="glassClip">
                  <path d="M22 18 L98 18 L86 134 C85 139 80 142 74 142 L46 142 C40 142 35 139 34 134 Z" />
                </clipPath>
                <linearGradient id="waterFill" x1="0%" y1="0%" x2="0%" y2="100%">
                  <stop offset="0%" stopColor="#92cbe8" />
                  <stop offset="100%" stopColor="#5291be" />
                </linearGradient>
              </defs>
              <path
                d="M22 18 L98 18 L86 134 C85 139 80 142 74 142 L46 142 C40 142 35 139 34 134 Z"
                fill="var(--surface-soft)"
                stroke="var(--border-strong)"
                strokeWidth="2.5"
              />
              <g clipPath="url(#glassClip)">
                <rect
                  x="16"
                  y={142 - waterPct * 1.18}
                  width="88"
                  height={waterPct * 1.24}
                  fill="url(#waterFill)"
                  style={{ transition: 'y 420ms cubic-bezier(0.22,1,0.36,1), height 420ms cubic-bezier(0.22,1,0.36,1)' }}
                />
                {waterCount > 0 && (
                  <>
                    <rect
                      x="38"
                      y={142 - waterPct * 1.18 + 8}
                      width="15"
                      height="15"
                      rx="4"
                      fill="rgba(255,255,255,0.48)"
                      transform={`rotate(-12 45 ${142 - waterPct * 1.18 + 15})`}
                    />
                    <rect
                      x="60"
                      y={142 - waterPct * 1.18 + 12}
                      width="13"
                      height="13"
                      rx="3.5"
                      fill="rgba(255,255,255,0.42)"
                      transform={`rotate(14 66 ${142 - waterPct * 1.18 + 18})`}
                    />
                  </>
                )}
              </g>
            </svg>

            <div className="row" style={{ justifyContent: 'center' }}>
              <button type="button" className="btn btn-primary btn-sm" onClick={() => handleWater(1)}>
                + Glass
              </button>
              <button type="button" className="btn btn-sm" onClick={() => handleWater(2)}>
                + Bottle 0.5L
              </button>
              <button
                type="button"
                className="btn btn-ghost btn-sm"
                onClick={() => handleWater(-1)}
                disabled={waterCount === 0}
                aria-label="Undo glass"
              >
                <Undo2 size={14} />
              </button>
            </div>

            <div
              className="row-between"
              style={{
                width: '100%',
                marginTop: 6,
                padding: '10px 12px',
                borderRadius: 14,
                background: 'var(--honey-soft)',
                color: 'var(--ink)',
              }}
            >
              <div className="row" style={{ gap: 8 }}>
                <Coffee size={16} style={{ color: 'var(--honey)' }} />
                <div>
                  <div style={{ fontSize: 13, fontWeight: 600 }}>
                    {coffeeToday.count} {coffeeToday.count === 1 ? 'cup' : 'cups'} today
                  </div>
                  <div className="small muted">{coffeeToday.favorite}</div>
                </div>
              </div>
              <button type="button" className="btn btn-sm" onClick={handleCoffee}>
                + Cup
              </button>
            </div>
          </div>
        </div>

        {/* Walk-to-the-Lighthouse Steps Path (Video 4) */}
        <div className="card col-7">
          <div className="card-head">
            <div>
              <h2 className="card-title">Log a walk</h2>
              <p className="card-sub">
                {stepsToday.toLocaleString()} / {stepGoal.toLocaleString()} steps
                {stepsToday >= stepGoal
                  ? ' · You reached the lighthouse today!'
                  : ` · ${(stepGoal - stepsToday).toLocaleString()} more to the lighthouse`}
              </p>
            </div>
            <div className="row">
              <button type="button" className="btn btn-sm" onClick={() => handleAddSteps(1000)}>
                + 1,000
              </button>
              <button type="button" className="btn btn-primary btn-sm" onClick={() => handleAddSteps(2000)}>
                + Walk
              </button>
            </div>
          </div>

          <svg viewBox="0 0 600 120" style={{ width: '100%', borderRadius: 16, background: 'var(--sage-soft)', marginBottom: 12 }}>
            <path
              d="M0 95 Q160 55 300 85 T600 62 L600 120 L0 120 Z"
              fill="color-mix(in srgb, var(--sage) 18%, transparent)"
            />
            <path
              id="walkTrail"
              d="M40 88 C150 38, 250 105, 360 72 C445 48, 510 56, 558 50"
              fill="none"
              stroke="var(--sage)"
              strokeWidth="4"
              strokeDasharray="6 7"
              strokeLinecap="round"
              opacity="0.45"
            />
            {/* Cottage start */}
            <g transform="translate(26, 62)">
              <rect x="0" y="10" width="22" height="16" rx="2" fill="#fbf3e8" stroke="#6e5c50" strokeWidth="1.2" />
              <polygon points="-3,11 11,-2 25,11" fill="var(--accent)" />
            </g>
            {/* Lighthouse goal */}
            <g transform="translate(546, 16)">
              <polygon points="6,36 18,36 15,8 9,8" fill="#fbf3e8" stroke="#6e5c50" strokeWidth="1.2" />
              <rect x="8.5" y="18" width="7" height="5" fill="var(--accent)" />
              <circle cx="12" cy="5" r="4" fill="var(--honey)" />
            </g>
            {/* Tiny walker dot advancing along trail */}
            <g
              transform={`translate(${40 + stepRatio * 510}, ${74 + Math.sin(stepRatio * Math.PI * 2) * -10})`}
              style={{ transition: 'transform 420ms cubic-bezier(0.22,1,0.36,1)' }}
            >
              <circle cx="0" cy="-10" r="5" fill="var(--ink)" />
              <rect x="-5" y="-4" width="10" height="13" rx="4" fill="var(--accent)" />
            </g>
          </svg>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: 8, alignItems: 'end', height: 68 }}>
            {recentDays.map((d) => {
              const val = state.steps.logsByDate[d] || 0;
              const pct = Math.min(100, Math.round((val / stepGoal) * 100));
              const dayName = new Date(d + 'T00:00:00').toLocaleDateString('en-US', { weekday: 'short' });
              const isToday = d === today;
              return (
                <div key={d} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4, height: '100%', justifyContent: 'flex-end' }}>
                  <div
                    style={{
                      width: '100%',
                      maxWidth: 34,
                      height: `${Math.max(10, pct * 0.5)}px`,
                      borderRadius: 8,
                      background: isToday ? 'var(--sage)' : 'color-mix(in srgb, var(--sage) 35%, var(--surface-soft))',
                      transition: 'height 320ms var(--ease)',
                    }}
                    title={`${val.toLocaleString()} steps`}
                  />
                  <span className="small muted" style={{ fontSize: 11, fontWeight: isToday ? 700 : 400 }}>
                    {dayName}
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Right Stack: Mood Check + Coming Up */}
        <div className="col-5 stack" style={{ gap: 16 }}>
          <div className="card">
            <div className="card-head" style={{ marginBottom: 10 }}>
              <div>
                <h2 className="card-title">How are you, really?</h2>
                <p className="card-sub">Tap a mood to check in with yourself.</p>
              </div>
              <button type="button" className="btn btn-ghost btn-sm" onClick={() => onOpenRoom('journal')}>
                Journal →
              </button>
            </div>
            <div className="row" style={{ justifyContent: 'space-between' }}>
              {MOODS.map((m) => {
                const active = todayJournal?.mood === m.v;
                return (
                  <button
                    key={m.v}
                    type="button"
                    onClick={() => handleMood(m.v)}
                    className="btn"
                    style={{
                      flex: 1,
                      flexDirection: 'column',
                      padding: '10px 6px',
                      borderRadius: 14,
                      background: active ? 'var(--accent-soft)' : 'var(--surface-soft)',
                      borderColor: active ? 'var(--accent)' : 'var(--border)',
                    }}
                  >
                    <span style={{ fontSize: 22 }}>{m.face}</span>
                    <span style={{ fontSize: 11 }}>{m.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="card">
            <div className="card-head" style={{ marginBottom: 10 }}>
              <div>
                <h2 className="card-title">Coming up</h2>
                <p className="card-sub">Next few gentle plans on your week.</p>
              </div>
              <button type="button" className="btn btn-ghost btn-sm" onClick={() => onOpenRoom('plans')}>
                Plans →
              </button>
            </div>
            {upcomingEvents.length === 0 ? (
              <p className="small muted">Nothing scheduled yet. Use the bar above to jot a plan.</p>
            ) : (
              <div className="stack" style={{ gap: 8 }}>
                {upcomingEvents.map((ev) => (
                  <div
                    key={ev.id}
                    className="row-between"
                    style={{
                      padding: '9px 12px',
                      borderRadius: 12,
                      background: 'var(--surface-soft)',
                    }}
                  >
                    <button
                      type="button"
                      onClick={() =>
                        updateSection('events', (prev) =>
                          prev.map((item) =>
                            item.id === ev.id ? { ...item, done: !item.done } : item
                          )
                        )
                      }
                      style={{ border: 0, background: 'transparent', textAlign: 'left', padding: 0, flex: 1 }}
                    >
                      <div style={{ fontSize: 13.5, fontWeight: 500 }}>{ev.title}</div>
                      <div className="small muted">
                        {formatShortDate(ev.date)}
                        {ev.time ? ` · ${ev.time}` : ''}
                      </div>
                    </button>
                    <button
                      type="button"
                      className="btn-ghost btn-sm"
                      aria-label={`Delete ${ev.title}`}
                      onClick={() =>
                        updateSection('events', (prev) => prev.filter((item) => item.id !== ev.id))
                      }
                    >
                      <Trash2 size={13} />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
