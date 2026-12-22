import React, { useState } from 'react';
import { Check, Flag, Plus, RotateCw, Trash2, Compass } from 'lucide-react';
import { daysBetweenISO, formatShortDate, getWeekDates, todayISO } from '@/lib/timeOfDay';
import type { GoalItem, PlannerState, SectionKey, TripItem } from '@/lib/types';

interface PlansRoomProps {
  state: PlannerState;
  updateSection: <K extends SectionKey>(
    key: K,
    updater: (prev: PlannerState[K]) => PlannerState[K]
  ) => void;
  toast: (msg: string) => void;
}

const TRIP_BG: Record<TripItem['theme'], string> = {
  palace: 'linear-gradient(135deg, #5e3952 0%, #c86d7e 60%, #f1b379 100%)',
  coast: 'linear-gradient(135deg, #275a78 0%, #4d91a6 58%, #f0c292 100%)',
  hills: 'linear-gradient(135deg, #2c4a3e 0%, #6a9176 62%, #d8c7a3 100%)',
  city: 'linear-gradient(135deg, #28243f 0%, #674b76 58%, #e4809a 100%)',
  forest: 'linear-gradient(135deg, #21372c 0%, #4e6e58 60%, #a5c09e 100%)',
};

export const PlansRoom: React.FC<PlansRoomProps> = ({ state, updateSection, toast }) => {
  const today = todayISO();
  const weekDates = getWeekDates(today);
  const [selectedGoalId, setSelectedGoalId] = useState<string>(state.goals[0]?.id || '');
  const [flippedTrips, setFlippedTrips] = useState<Record<string, boolean>>({});
  const [showAddTrip, setShowAddTrip] = useState(false);
  const [showAddGoal, setShowAddGoal] = useState(false);
  const [newStep, setNewStep] = useState('');
  const [newPacking, setNewPacking] = useState<Record<string, string>>({});

  // Add Trip form
  const [tDest, setTDest] = useState('');
  const [tNote, setTNote] = useState('');
  const [tDate, setTDate] = useState('2027-05-15');
  const [tTheme, setTTheme] = useState<TripItem['theme']>('coast');

  // Add Goal form
  const [gTitle, setGTitle] = useState('');
  const [gSub, setGSub] = useState('');
  const [gColor, setGColor] = useState<GoalItem['color']>('rose');

  // Quick week event
  const [evTitle, setEvTitle] = useState('');
  const [evDate, setEvDate] = useState(today);
  const [evTime, setEvTime] = useState('');

  const activeGoal = state.goals.find((g) => g.id === selectedGoalId) || state.goals[0];
  const activeGoalProgress = activeGoal && activeGoal.steps.length > 0
    ? activeGoal.steps.filter((s) => s.done).length / activeGoal.steps.length
    : 0;

  const handleAddTrip = (e: React.FormEvent) => {
    e.preventDefault();
    if (!tDest.trim()) return;
    const trip: TripItem = {
      id: `tr-${Date.now()}`,
      destination: tDest.trim(),
      note: tNote.trim() || 'A getaway to look forward to',
      startDate: tDate,
      theme: tTheme,
      packing: [
        { id: `pk-${Date.now()}-1`, text: 'Toothbrush & skincare minis', packed: false },
        { id: `pk-${Date.now()}-2`, text: 'Chargers & headphones', packed: false },
      ],
    };
    updateSection('trips', (prev) => [trip, ...prev]);
    setTDest('');
    setTNote('');
    setShowAddTrip(false);
    toast(`Postcard added for ${trip.destination}.`);
  };

  const handleAddGoal = (e: React.FormEvent) => {
    e.preventDefault();
    if (!gTitle.trim()) return;
    const goal: GoalItem = {
      id: `g-${Date.now()}`,
      title: gTitle.trim(),
      subtitle: gSub.trim() || 'One small step at a time',
      color: gColor,
      targetDate: '2027-12-31',
      steps: [{ id: `gs-${Date.now()}`, text: 'Pick the very first tiny step', done: false }],
    };
    updateSection('goals', (prev) => [...prev, goal]);
    setSelectedGoalId(goal.id);
    setGTitle('');
    setGSub('');
    setShowAddGoal(false);
    toast('New 2027 peak added.');
  };

  const handleAddEvent = (e: React.FormEvent) => {
    e.preventDefault();
    if (!evTitle.trim()) return;
    updateSection('events', (prev) => [
      ...prev,
      {
        id: `ev-${Date.now()}`,
        title: evTitle.trim(),
        date: evDate,
        time: evTime || undefined,
        category: 'task',
        done: false,
      },
    ]);
    setEvTitle('');
    setEvTime('');
    toast('Placed on your week.');
  };

  return (
    <div className="room-pane stack" style={{ gap: 18 }}>
      {/* Mountain-Climb 2027 Goals (Video 4 signature!) */}
      <div className="card">
        <div className="card-head">
          <div>
            <h2 className="card-title">Climb your 2027 goals</h2>
            <p className="card-sub">Check off small steps to move the hiker closer to the flag.</p>
          </div>
          <button type="button" className="btn btn-sm" onClick={() => setShowAddGoal((v) => !v)}>
            <Plus size={14} /> Add goal
          </button>
        </div>

        {showAddGoal && (
          <form onSubmit={handleAddGoal} className="row" style={{ marginBottom: 14, padding: 12, background: 'var(--surface-soft)', borderRadius: 14 }}>
            <input className="input" style={{ flex: '1 1 200px' }} placeholder="Goal name" value={gTitle} onChange={(e) => setGTitle(e.target.value)} required />
            <input className="input" style={{ flex: '1 1 200px' }} placeholder="Why it feels good" value={gSub} onChange={(e) => setGSub(e.target.value)} />
            <select className="select" style={{ width: 120 }} value={gColor} onChange={(e) => setGColor(e.target.value as GoalItem['color'])}>
              <option value="rose">Rose</option>
              <option value="sage">Sage</option>
              <option value="honey">Honey</option>
              <option value="sky">Sky</option>
            </select>
            <button type="submit" className="btn btn-primary btn-sm">Save</button>
          </form>
        )}

        <div className="row" style={{ marginBottom: 14 }}>
          {state.goals.map((g) => (
            <button
              key={g.id}
              type="button"
              className={`pill-btn ${activeGoal?.id === g.id ? 'is-accent' : ''}`}
              onClick={() => setSelectedGoalId(g.id)}
            >
              <Flag size={13} />
              {g.title}
            </button>
          ))}
        </div>

        {activeGoal && (
          <div className="bento-grid" style={{ alignItems: 'center' }}>
            <div className="col-7">
              <svg viewBox="0 0 560 190" style={{ width: '100%', borderRadius: 18, background: 'var(--surface-soft)' }}>
                <defs>
                  <linearGradient id="mtnGrad" x1="0%" y1="0%" x2="0%" y2="100%">
                    <stop offset="0%" stopColor="var(--sky-soft)" />
                    <stop offset="100%" stopColor="var(--bg-subtle)" />
                  </linearGradient>
                </defs>
                <rect width="560" height="190" fill="url(#mtnGrad)" />
                {/* Distant ridge */}
                <path d="M0 155 L110 95 L220 130 L345 62 L465 110 L560 72 L560 190 L0 190 Z" fill="color-mix(in srgb, var(--sage) 24%, transparent)" />
                {/* Main climb ridge */}
                <path d="M0 176 Q140 138 250 112 T465 48 L560 75 L560 190 L0 190 Z" fill="color-mix(in srgb, var(--sage) 52%, transparent)" />
                {/* Dashed trail */}
                <path d="M44 164 Q170 134 275 106 T462 48" fill="none" stroke="var(--surface)" strokeWidth="3.5" strokeDasharray="6 6" />
                {/* Summit flag */}
                <g transform="translate(458, 14)">
                  <line x1="4" y1="34" x2="4" y2="2" stroke="var(--ink)" strokeWidth="2.5" />
                  <polygon points="4,4 28,11 4,18" fill="var(--accent)" />
                </g>
                {/* Hiker positioned by progress */}
                <g
                  transform={`translate(${48 + activeGoalProgress * 405}, ${156 - activeGoalProgress * 108})`}
                  style={{ transition: 'transform 520ms cubic-bezier(0.22,1,0.36,1)' }}
                >
                  <circle cx="0" cy="-12" r="6" fill="var(--ink)" />
                  <rect x="-6" y="-5" width="12" height="15" rx="5" fill="var(--accent)" />
                </g>
                <text x="20" y="30" fill="var(--ink)" fontSize="14" fontFamily="var(--font-display)">
                  {Math.round(activeGoalProgress * 100)}% up the ridge
                </text>
              </svg>
            </div>

            <div className="col-5 stack">
              <div className="row-between">
                <div>
                  <h3 className="font-display" style={{ fontSize: 19 }}>{activeGoal.title}</h3>
                  <div className="small muted">{activeGoal.subtitle}</div>
                </div>
                <button
                  type="button"
                  className="btn-ghost btn-sm"
                  aria-label="Delete goal"
                  onClick={() => updateSection('goals', (prev) => prev.filter((g) => g.id !== activeGoal.id))}
                >
                  <Trash2 size={14} />
                </button>
              </div>
              {activeGoal.steps.map((s) => (
                <div key={s.id} className="row-between" style={{ padding: '8px 10px', borderRadius: 12, background: 'var(--surface-soft)' }}>
                  <button
                    type="button"
                    onClick={() =>
                      updateSection('goals', (prev) =>
                        prev.map((g) =>
                          g.id !== activeGoal.id
                            ? g
                            : { ...g, steps: g.steps.map((st) => (st.id === s.id ? { ...st, done: !st.done } : st)) }
                        )
                      )
                    }
                    className="row"
                    style={{ border: 0, background: 'transparent', padding: 0, textAlign: 'left', flex: 1 }}
                  >
                    <span
                      style={{
                        width: 20,
                        height: 20,
                        borderRadius: '50%',
                        display: 'grid',
                        placeItems: 'center',
                        border: s.done ? '1px solid var(--sage)' : '1.5px solid var(--border-strong)',
                        background: s.done ? 'var(--sage)' : 'transparent',
                        color: '#fff',
                        flexShrink: 0,
                      }}
                    >
                      {s.done && <Check size={12} />}
                    </span>
                    <span style={{ fontSize: 13.5, textDecoration: s.done ? 'line-through' : 'none', opacity: s.done ? 0.65 : 1 }}>
                      {s.text}
                    </span>
                  </button>
                </div>
              ))}
              <form
                className="row"
                onSubmit={(e) => {
                  e.preventDefault();
                  if (!newStep.trim()) return;
                  updateSection('goals', (prev) =>
                    prev.map((g) =>
                      g.id !== activeGoal.id
                        ? g
                        : { ...g, steps: [...g.steps, { id: `gs-${Date.now()}`, text: newStep.trim(), done: false }] }
                    )
                  );
                  setNewStep('');
                }}
              >
                <input className="input" style={{ flex: 1 }} placeholder="Add a small step..." value={newStep} onChange={(e) => setNewStep(e.target.value)} />
                <button type="submit" className="btn btn-sm">Add</button>
              </form>
            </div>
          </div>
        )}
      </div>

      {/* Flip-a-Trip Postcards (Video 4 signature!) */}
      <div className="card">
        <div className="card-head">
          <div>
            <h2 className="card-title">Flip-a-trip postcards</h2>
            <p className="card-sub">Tap any postcard to flip it over to the packing checklist and countdown.</p>
          </div>
          <button type="button" className="btn btn-sm" onClick={() => setShowAddTrip((v) => !v)}>
            <Plus size={14} /> Add trip
          </button>
        </div>

        {showAddTrip && (
          <form onSubmit={handleAddTrip} className="row" style={{ marginBottom: 16, padding: 12, background: 'var(--surface-soft)', borderRadius: 14 }}>
            <input className="input" style={{ flex: '1 1 160px' }} placeholder="Destination (e.g. Kyoto)" value={tDest} onChange={(e) => setTDest(e.target.value)} required />
            <input className="input" style={{ flex: '1 1 180px' }} placeholder="Short note" value={tNote} onChange={(e) => setTNote(e.target.value)} />
            <input type="date" className="input" style={{ width: 155 }} value={tDate} onChange={(e) => setTDate(e.target.value)} />
            <select className="select" style={{ width: 120 }} value={tTheme} onChange={(e) => setTTheme(e.target.value as TripItem['theme'])}>
              <option value="coast">Coast</option>
              <option value="palace">Palace</option>
              <option value="hills">Hills</option>
              <option value="city">City</option>
              <option value="forest">Forest</option>
            </select>
            <button type="submit" className="btn btn-primary btn-sm">Add postcard</button>
          </form>
        )}

        <div className="postcard-grid">
          {state.trips.map((trip) => {
            const flipped = Boolean(flippedTrips[trip.id]);
            const daysLeft = daysBetweenISO(today, trip.startDate);
            const packed = trip.packing.filter((p) => p.packed).length;
            const packPct = trip.packing.length ? Math.round((packed / trip.packing.length) * 100) : 0;

            return (
              <div key={trip.id} className="postcard-scene">
                <div className={`postcard-inner ${flipped ? 'is-flipped' : ''}`}>
                  {/* Front */}
                  <div className="postcard-face postcard-front" style={{ background: TRIP_BG[trip.theme] }}>
                    <div className="row-between">
                      <span style={{ fontSize: 11.5, textTransform: 'uppercase', letterSpacing: '0.09em', opacity: 0.9 }}>
                        {formatShortDate(trip.startDate)}
                      </span>
                      <span style={{ padding: '4px 10px', borderRadius: 999, background: 'rgba(255,255,255,0.2)', fontSize: 11.5, fontWeight: 600 }}>
                        {daysLeft > 0 ? `${daysLeft} days` : daysLeft === 0 ? 'Today!' : 'Memory'}
                      </span>
                    </div>
                    <div>
                      <h3 className="font-display" style={{ fontSize: 28, lineHeight: 1.05 }}>{trip.destination}</h3>
                      <p style={{ margin: '6px 0 0', fontSize: 13, opacity: 0.92 }}>{trip.note}</p>
                    </div>
                    <div className="row-between">
                      <span style={{ fontSize: 12, opacity: 0.9 }}>
                        <Compass size={13} style={{ verticalAlign: -2, marginRight: 4 }} />
                        {packed}/{trip.packing.length} packed ({packPct}%)
                      </span>
                      <button
                        type="button"
                        className="btn btn-sm"
                        style={{ background: 'rgba(255,255,255,0.22)', color: '#fff', borderColor: 'rgba(255,255,255,0.35)' }}
                        onClick={() => setFlippedTrips((p) => ({ ...p, [trip.id]: true }))}
                      >
                        <RotateCw size={13} /> Flip
                      </button>
                    </div>
                  </div>

                  {/* Back: Packing Checklist */}
                  <div className="postcard-face postcard-back">
                    <div className="row-between" style={{ marginBottom: 8 }}>
                      <strong className="font-display" style={{ fontSize: 16 }}>{trip.destination} list</strong>
                      <div className="row" style={{ gap: 4 }}>
                        <button
                          type="button"
                          className="btn-ghost btn-sm"
                          onClick={() => updateSection('trips', (prev) => prev.filter((t) => t.id !== trip.id))}
                          aria-label={`Delete ${trip.destination}`}
                        >
                          <Trash2 size={13} />
                        </button>
                        <button
                          type="button"
                          className="btn btn-sm"
                          onClick={() => setFlippedTrips((p) => ({ ...p, [trip.id]: false }))}
                        >
                          Front
                        </button>
                      </div>
                    </div>
                    <div className="stack" style={{ gap: 6, flex: 1 }}>
                      {trip.packing.map((item) => (
                        <label key={item.id} className="row" style={{ gap: 8, fontSize: 13, cursor: 'pointer' }}>
                          <input
                            type="checkbox"
                            checked={item.packed}
                            onChange={() =>
                              updateSection('trips', (prev) =>
                                prev.map((t) =>
                                  t.id !== trip.id
                                    ? t
                                    : {
                                        ...t,
                                        packing: t.packing.map((pk) =>
                                          pk.id === item.id ? { ...pk, packed: !pk.packed } : pk
                                        ),
                                      }
                                )
                              )
                            }
                          />
                          <span style={{ textDecoration: item.packed ? 'line-through' : 'none', opacity: item.packed ? 0.6 : 1 }}>
                            {item.text}
                          </span>
                        </label>
                      ))}
                    </div>
                    <form
                      className="row"
                      style={{ marginTop: 8 }}
                      onSubmit={(e) => {
                        e.preventDefault();
                        const text = (newPacking[trip.id] || '').trim();
                        if (!text) return;
                        updateSection('trips', (prev) =>
                          prev.map((t) =>
                            t.id !== trip.id
                              ? t
                              : { ...t, packing: [...t.packing, { id: `pk-${Date.now()}`, text, packed: false }] }
                          )
                        );
                        setNewPacking((p) => ({ ...p, [trip.id]: '' }));
                      }}
                    >
                      <input
                        className="input"
                        style={{ flex: 1, padding: '6px 10px', fontSize: 12.5 }}
                        placeholder="Add item..."
                        value={newPacking[trip.id] || ''}
                        onChange={(e) => setNewPacking((p) => ({ ...p, [trip.id]: e.target.value }))}
                      />
                      <button type="submit" className="btn btn-sm">+</button>
                    </form>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Week Calendar */}
      <div className="card">
        <div className="card-head">
          <div>
            <h2 className="card-title">This week</h2>
            <p className="card-sub">Gentle week view fed straight from Quick Capture.</p>
          </div>
        </div>

        <form onSubmit={handleAddEvent} className="row" style={{ marginBottom: 14 }}>
          <input className="input" style={{ flex: '1 1 200px' }} placeholder="Add a plan to your week..." value={evTitle} onChange={(e) => setEvTitle(e.target.value)} required />
          <input type="date" className="input" style={{ width: 155 }} value={evDate} onChange={(e) => setEvDate(e.target.value)} />
          <input type="time" className="input" style={{ width: 125 }} value={evTime} onChange={(e) => setEvTime(e.target.value)} />
          <button type="submit" className="btn btn-primary btn-sm">Add</button>
        </form>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(132px, 1fr))', gap: 10 }}>
          {weekDates.map((d) => {
            const dt = new Date(d + 'T00:00:00');
            const isToday = d === today;
            const items = state.events.filter((ev) => ev.date === d);
            return (
              <div
                key={d}
                style={{
                  padding: 12,
                  borderRadius: 14,
                  background: isToday ? 'var(--accent-soft)' : 'var(--surface-soft)',
                  border: isToday ? '1px solid var(--accent)' : '1px solid var(--border)',
                  minHeight: 112,
                }}
              >
                <div className="row-between" style={{ marginBottom: 8 }}>
                  <span style={{ fontSize: 12, fontWeight: 600 }}>
                    {dt.toLocaleDateString('en-US', { weekday: 'short' })}
                  </span>
                  <span className="font-mono small">{dt.getDate()}</span>
                </div>
                <div className="stack" style={{ gap: 6 }}>
                  {items.length === 0 ? (
                    <span className="small muted" style={{ fontSize: 11.5 }}>Open space</span>
                  ) : (
                    items.map((ev) => (
                      <div
                        key={ev.id}
                        style={{
                          padding: '6px 8px',
                          borderRadius: 10,
                          background: 'var(--surface)',
                          fontSize: 12,
                          textDecoration: ev.done ? 'line-through' : 'none',
                          opacity: ev.done ? 0.6 : 1,
                        }}
                      >
                        <div style={{ fontWeight: 500 }}>{ev.title}</div>
                        {ev.time && <div className="muted" style={{ fontSize: 11 }}>{ev.time}</div>}
                      </div>
                    ))
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
