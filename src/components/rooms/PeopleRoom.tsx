import React, { useState } from 'react';
import { Cake, Droplets, Heart, Plus, RotateCw, Sprout, Trash2 } from 'lucide-react';
import { daysBetweenISO, daysUntilNextOccurrence, todayISO } from '@/lib/timeOfDay';
import type { PlannerState, PlantItem, SectionKey, SpecialDateItem } from '@/lib/types';

interface PeopleRoomProps {
  state: PlannerState;
  updateSection: <K extends SectionKey>(
    key: K,
    updater: (prev: PlannerState[K]) => PlannerState[K]
  ) => void;
  toast: (msg: string) => void;
}

const WHEEL_COLORS = ['#b85d6e', '#5d8469', '#c98e41', '#77639a', '#4d7c9c', '#c76e52', '#8e627e', '#6f9181'];
const MONTH_NAMES = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

export const PeopleRoom: React.FC<PeopleRoomProps> = ({ state, updateSection, toast }) => {
  const today = todayISO();

  // Add special date form (birthday / anniversary / milestone)
  const [showDateForm, setShowDateForm] = useState(false);
  const [dTitle, setDTitle] = useState('');
  const [dPerson, setDPerson] = useState('');
  const [dKind, setDKind] = useState<SpecialDateItem['kind']>('birthday');
  const [dMonth, setDMonth] = useState(1);
  const [dDay, setDDay] = useState(1);
  const [dPinned, setDPinned] = useState(false);

  // Add plant form
  const [showPlantForm, setShowPlantForm] = useState(false);
  const [pName, setPName] = useState('');
  const [pSpecies, setPSpecies] = useState('');
  const [pEvery, setPEvery] = useState(5);
  const [pStyle, setPStyle] = useState<PlantItem['style']>('monstera');

  // Spin wheel
  const [rotation, setRotation] = useState(0);
  const [spinning, setSpinning] = useState(false);
  const [newSlice, setNewSlice] = useState('');

  const activePreset =
    state.wheel.presets.find((p) => p.id === state.wheel.activePresetId) || state.wheel.presets[0];

  const sortedDates = [...state.dates].sort((a, b) => {
    const da = daysUntilNextOccurrence(a.month, a.day).days;
    const db = daysUntilNextOccurrence(b.month, b.day).days;
    return da - db;
  });

  const handleAddDate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!dTitle.trim()) return;
    const item: SpecialDateItem = {
      id: `dt-${Date.now()}`,
      title: dTitle.trim(),
      person: dPerson.trim() || 'Someone dear',
      kind: dKind,
      month: dMonth,
      day: dDay,
      pinned: dPinned,
      candleLit: false,
    };
    updateSection('dates', (prev) => [...prev, item]);
    setDTitle('');
    setDPerson('');
    setDPinned(false);
    setShowDateForm(false);
    toast(`Saved ${item.title}.`);
  };

  const handleAddPlant = (e: React.FormEvent) => {
    e.preventDefault();
    if (!pName.trim()) return;
    const item: PlantItem = {
      id: `pl-${Date.now()}`,
      name: pName.trim(),
      species: pSpecies.trim() || 'Houseplant',
      waterEveryDays: Math.max(1, pEvery),
      lastWatered: today,
      potColor: 'terracotta',
      style: pStyle,
    };
    updateSection('plants', (prev) => [...prev, item]);
    setPName('');
    setPSpecies('');
    setShowPlantForm(false);
    toast(`${item.name} is on the windowsill.`);
  };

  const handleSpin = () => {
    if (spinning || !activePreset || activePreset.slices.length === 0) return;
    setSpinning(true);
    const sliceAngle = 360 / activePreset.slices.length;
    const winnerIndex = Math.floor(Math.random() * activePreset.slices.length);
    const targetOffset = 360 - (winnerIndex * sliceAngle + sliceAngle / 2);
    const nextRot = rotation + 1440 + ((targetOffset - (rotation % 360) + 360) % 360);
    setRotation(nextRot);
    window.setTimeout(() => {
      setSpinning(false);
      const picked = activePreset.slices[winnerIndex];
      updateSection('wheel', (prev) => ({ ...prev, lastResult: picked }));
      toast(`The wheel picked: ${picked}`);
    }, 2600);
  };

  const pinnedDates = sortedDates.filter((d) => d.pinned);

  return (
    <div className="room-pane stack" style={{ gap: 18 }}>
      {/* Pinned Countdowns */}
      {pinnedDates.length > 0 && (
        <div className="bento-grid">
          {pinnedDates.map((d) => {
            const occ = daysUntilNextOccurrence(d.month, d.day);
            return (
              <div
                key={d.id}
                className="card col-6"
                style={{
                  background: 'linear-gradient(135deg, var(--accent-soft) 0%, var(--honey-soft) 100%)',
                  borderColor: 'color-mix(in srgb, var(--accent) 32%, var(--border))',
                }}
              >
                <div className="row-between">
                  <div>
                    <span className="eyebrow" style={{ color: 'var(--accent)' }}>
                      {d.kind === 'anniversary' ? 'Our countdown' : 'Pinned date'}
                    </span>
                    <h2 className="card-title" style={{ fontSize: 24, marginTop: 4 }}>{d.title}</h2>
                    <div className="small muted">
                      {MONTH_NAMES[d.month - 1]} {d.day}
                      {d.year ? `, ${d.year}` : ''} · {d.person}
                      {d.id === 'dt-match-anniv' && d.year === 2026
                        ? ` · ${Math.max(0, daysBetweenISO('2026-11-22', today))} days together`
                        : ''}
                    </div>
                  </div>
                  <div style={{ textAlign: 'right' }}>
                    <div className="font-mono" style={{ fontSize: 38, fontWeight: 600, color: 'var(--accent)', lineHeight: 1 }}>
                      {occ.isToday ? 'Today!' : occ.days}
                    </div>
                    {!occ.isToday && <div className="small muted">days to go</div>}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Anniversaries & Birthdays with Light-the-Candle Cakes (Video 4!) */}
      <div className="card">
        <div className="card-head">
          <div>
            <h2 className="card-title">Birthdays &amp; anniversaries</h2>
            <p className="card-sub">Add anyone you love. Tap a cake to light or blow out its candle.</p>
          </div>
          <button type="button" className="btn btn-primary btn-sm" onClick={() => setShowDateForm((v) => !v)}>
            <Plus size={14} /> Add date
          </button>
        </div>

        {showDateForm && (
          <form onSubmit={handleAddDate} className="row" style={{ marginBottom: 16, padding: 14, background: 'var(--surface-soft)', borderRadius: 16 }}>
            <input className="input" style={{ flex: '1 1 170px' }} placeholder="Title (e.g. Mom's birthday)" value={dTitle} onChange={(e) => setDTitle(e.target.value)} required />
            <input className="input" style={{ flex: '1 1 140px' }} placeholder="Person / note" value={dPerson} onChange={(e) => setDPerson(e.target.value)} />
            <select className="select" style={{ width: 135 }} value={dKind} onChange={(e) => setDKind(e.target.value as SpecialDateItem['kind'])}>
              <option value="birthday">Birthday</option>
              <option value="anniversary">Anniversary</option>
              <option value="milestone">Milestone</option>
            </select>
            <select className="select" style={{ width: 90 }} value={dMonth} onChange={(e) => setDMonth(Number(e.target.value))}>
              {MONTH_NAMES.map((m, idx) => (
                <option key={m} value={idx + 1}>{m}</option>
              ))}
            </select>
            <input type="number" min={1} max={31} className="input" style={{ width: 72 }} value={dDay} onChange={(e) => setDDay(Math.min(31, Math.max(1, Number(e.target.value))))} />
            <label className="row small" style={{ gap: 6 }}>
              <input type="checkbox" checked={dPinned} onChange={(e) => setDPinned(e.target.checked)} />
              Pin countdown
            </label>
            <button type="submit" className="btn btn-primary btn-sm">Save date</button>
          </form>
        )}

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))', gap: 12 }}>
          {sortedDates.map((d) => {
            const occ = daysUntilNextOccurrence(d.month, d.day);
            const lit = Boolean(d.candleLit);
            return (
              <div
                key={d.id}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 14,
                  padding: 14,
                  borderRadius: 18,
                  background: 'var(--surface-soft)',
                  border: '1px solid var(--border)',
                }}
              >
                <button
                  type="button"
                  onClick={() =>
                    updateSection('dates', (prev) =>
                      prev.map((item) =>
                        item.id === d.id ? { ...item, candleLit: !item.candleLit } : item
                      )
                    )
                  }
                  style={{ border: 0, background: 'transparent', padding: 0, flexShrink: 0 }}
                  title="Tap to light or blow out candle"
                  aria-label={`Toggle candle for ${d.title}`}
                >
                  <svg viewBox="0 0 68 72" width="60" height="64">
                    {/* Candle */}
                    <rect x="31" y="16" width="6" height="16" rx="2" fill={d.kind === 'anniversary' ? '#e4809a' : '#7fb4d8'} />
                    {lit && (
                      <path
                        className="candle-flame"
                        d="M34 3 C39 10, 39 15, 34 17 C29 15, 29 10, 34 3 Z"
                        fill="#ffb84d"
                      />
                    )}
                    {/* Cake body */}
                    <rect x="10" y="34" width="48" height="24" rx="7" fill={d.kind === 'anniversary' ? '#f6d8e0' : '#f9ead3'} stroke="var(--border-strong)" strokeWidth="1.5" />
                    <path d="M10 42 Q19 50 28 42 T46 42 T58 42" fill="none" stroke={d.kind === 'anniversary' ? '#d16d88' : '#d29356'} strokeWidth="4" strokeLinecap="round" />
                    {/* Plate */}
                    <ellipse cx="34" cy="61" rx="30" ry="5" fill="var(--border)" />
                  </svg>
                </button>

                <div style={{ flex: 1, minWidth: 0 }}>
                  <div className="row" style={{ gap: 6 }}>
                    {d.kind === 'anniversary' ? (
                      <Heart size={13} style={{ color: 'var(--accent)' }} />
                    ) : (
                      <Cake size={13} style={{ color: 'var(--honey)' }} />
                    )}
                    <strong style={{ fontSize: 14.5 }}>{d.title}</strong>
                  </div>
                  <div className="small muted">{d.person}</div>
                  <div className="small" style={{ color: 'var(--accent)', fontWeight: 600, marginTop: 3 }}>
                    {MONTH_NAMES[d.month - 1]} {d.day} · {occ.isToday ? 'Today!' : `${occ.days} days`}
                  </div>
                </div>

                <div className="stack" style={{ gap: 4 }}>
                  <button
                    type="button"
                    className="btn-ghost btn-sm"
                    style={{ padding: 4 }}
                    title={d.pinned ? 'Unpin' : 'Pin countdown'}
                    onClick={() =>
                      updateSection('dates', (prev) =>
                        prev.map((item) => (item.id === d.id ? { ...item, pinned: !item.pinned } : item))
                      )
                    }
                  >
                    <Heart size={13} fill={d.pinned ? 'currentColor' : 'none'} style={{ color: d.pinned ? 'var(--accent)' : undefined }} />
                  </button>
                  {!d.isPermanent && (
                    <button
                      type="button"
                      className="btn-ghost btn-sm"
                      style={{ padding: 4 }}
                      aria-label={`Remove ${d.title}`}
                      onClick={() => updateSection('dates', (prev) => prev.filter((item) => item.id !== d.id))}
                    >
                      <Trash2 size={13} />
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <div className="bento-grid">
        {/* Water the Plants (Video 4!) */}
        <div className="card col-6">
          <div className="card-head">
            <div>
              <h2 className="card-title">Water the plants</h2>
              <p className="card-sub">Tap a thirsty pot to give it water.</p>
            </div>
            <button type="button" className="btn btn-sm" onClick={() => setShowPlantForm((v) => !v)}>
              <Plus size={14} /> Add plant
            </button>
          </div>

          {showPlantForm && (
            <form onSubmit={handleAddPlant} className="row" style={{ marginBottom: 12, padding: 10, background: 'var(--surface-soft)', borderRadius: 12 }}>
              <input className="input" style={{ flex: '1 1 110px' }} placeholder="Name" value={pName} onChange={(e) => setPName(e.target.value)} required />
              <input className="input" style={{ flex: '1 1 120px' }} placeholder="Species" value={pSpecies} onChange={(e) => setPSpecies(e.target.value)} />
              <input type="number" min={1} max={30} className="input" style={{ width: 68 }} value={pEvery} onChange={(e) => setPEvery(Number(e.target.value))} title="Water every N days" />
              <select className="select" style={{ width: 110 }} value={pStyle} onChange={(e) => setPStyle(e.target.value as PlantItem['style'])}>
                <option value="monstera">Monstera</option>
                <option value="cactus">Cactus</option>
                <option value="fern">Fern</option>
                <option value="blossom">Blossom</option>
              </select>
              <button type="submit" className="btn btn-primary btn-sm">Add</button>
            </form>
          )}

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(140px, 1fr))', gap: 12 }}>
            {state.plants.map((pl) => {
              const since = daysBetweenISO(pl.lastWatered, today);
              const dueIn = pl.waterEveryDays - since;
              const thirsty = dueIn <= 0;
              const potFill =
                pl.potColor === 'sage' ? '#7b9b84' : pl.potColor === 'cream' ? '#dfd3c0' : pl.potColor === 'plum' ? '#78566d' : '#b8684d';

              return (
                <div
                  key={pl.id}
                  style={{
                    padding: 12,
                    borderRadius: 16,
                    background: thirsty ? 'var(--sky-soft)' : 'var(--surface-soft)',
                    border: thirsty ? '1px solid var(--sky)' : '1px solid var(--border)',
                    textAlign: 'center',
                    position: 'relative',
                  }}
                >
                  <button
                    type="button"
                    className="btn-ghost"
                    style={{ position: 'absolute', top: 6, right: 6, padding: 4 }}
                    aria-label={`Remove ${pl.name}`}
                    onClick={() => updateSection('plants', (prev) => prev.filter((x) => x.id !== pl.id))}
                  >
                    <Trash2 size={11} />
                  </button>
                  <svg viewBox="0 0 80 80" width="68" height="68" style={{ margin: '0 auto' }}>
                    {pl.style === 'cactus' ? (
                      <g fill="#5b8c63">
                        <rect x="31" y="20" width="18" height="32" rx="9" />
                        <rect x="19" y="30" width="14" height="8" rx="4" />
                        <rect x="47" y="26" width="14" height="8" rx="4" />
                      </g>
                    ) : pl.style === 'blossom' ? (
                      <g>
                        <path d="M40 52 L40 28" stroke="#5f7f63" strokeWidth="3" />
                        <circle cx="32" cy="28" r="8" fill="#e89bb0" />
                        <circle cx="48" cy="28" r="8" fill="#f0b6c5" />
                        <circle cx="40" cy="20" r="8" fill="#e4809a" />
                        <circle cx="40" cy="26" r="4" fill="#f7d786" />
                      </g>
                    ) : (
                      <g fill="#558262">
                        <ellipse cx="30" cy="34" rx="12" ry="7" transform="rotate(-35 30 34)" />
                        <ellipse cx="50" cy="32" rx="12" ry="7" transform="rotate(30 50 32)" />
                        <ellipse cx="40" cy="22" rx="9" ry="13" />
                      </g>
                    )}
                    <polygon points="22,50 58,50 52,72 28,72" fill={potFill} />
                    <rect x="19" y="46" width="42" height="7" rx="3" fill={potFill} opacity="0.92" />
                  </svg>
                  <div style={{ fontWeight: 600, fontSize: 14 }}>{pl.name}</div>
                  <div className="small muted" style={{ fontSize: 11.5 }}>{pl.species}</div>
                  <button
                    type="button"
                    className={`btn btn-sm ${thirsty ? 'btn-primary' : ''}`}
                    style={{ marginTop: 8, width: '100%' }}
                    onClick={() => {
                      updateSection('plants', (prev) =>
                        prev.map((x) => (x.id === pl.id ? { ...x, lastWatered: today } : x))
                      );
                      toast(`${pl.name} looks happy now.`);
                    }}
                  >
                    {thirsty ? <><Droplets size={13} /> Water me</> : <><Sprout size={13} /> {dueIn}d left</>}
                  </button>
                </div>
              );
            })}
          </div>
        </div>

        {/* Cozy Decision Spin Wheel (Video 4 reimagined!) */}
        <div className="card col-6">
          <div className="card-head">
            <div>
              <h2 className="card-title">Cozy decision wheel</h2>
              <p className="card-sub">When neither of you wants to choose.</p>
            </div>
            <RotateCw size={17} style={{ color: 'var(--accent)' }} />
          </div>

          <div className="row" style={{ marginBottom: 12 }}>
            {state.wheel.presets.map((preset) => (
              <button
                key={preset.id}
                type="button"
                className={`pill-btn ${activePreset?.id === preset.id ? 'is-accent' : ''}`}
                onClick={() =>
                  updateSection('wheel', (prev) => ({ ...prev, activePresetId: preset.id, lastResult: null }))
                }
              >
                {preset.label}
              </button>
            ))}
          </div>

          {activePreset && (
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 12 }}>
              <div style={{ position: 'relative', width: 224, height: 224 }}>
                <div
                  style={{
                    position: 'absolute',
                    top: -8,
                    left: '50%',
                    transform: 'translateX(-50%)',
                    width: 0,
                    height: 0,
                    borderLeft: '9px solid transparent',
                    borderRight: '9px solid transparent',
                    borderTop: '16px solid var(--ink)',
                    zIndex: 3,
                  }}
                />
                <svg
                  viewBox="-110 -110 220 220"
                  width="224"
                  height="224"
                  style={{
                    transform: `rotate(${rotation}deg)`,
                    transition: spinning ? 'transform 2.6s cubic-bezier(0.18, 0.88, 0.24, 1)' : 'none',
                  }}
                >
                  {activePreset.slices.map((slice, i) => {
                    const n = activePreset.slices.length;
                    const a0 = ((i * 360) / n - 90) * (Math.PI / 180);
                    const a1 = (((i + 1) * 360) / n - 90) * (Math.PI / 180);
                    const x0 = Math.cos(a0) * 102;
                    const y0 = Math.sin(a0) * 102;
                    const x1 = Math.cos(a1) * 102;
                    const y1 = Math.sin(a1) * 102;
                    const large = n === 1 ? 1 : 0;
                    const mid = (a0 + a1) / 2;
                    const tx = Math.cos(mid) * 62;
                    const ty = Math.sin(mid) * 62;
                    const deg = (mid * 180) / Math.PI;
                    const flip = deg > 90 && deg < 270;
                    return (
                      <g key={`${slice}-${i}`}>
                        <path
                          d={`M0,0 L${x0},${y0} A102,102 0 ${large},1 ${x1},${y1} Z`}
                          fill={WHEEL_COLORS[i % WHEEL_COLORS.length]}
                          stroke="#faf6f0"
                          strokeWidth="2"
                        />
                        <text
                          x={tx}
                          y={ty}
                          fill="#fffaf5"
                          fontSize="8.2"
                          fontWeight="600"
                          textAnchor="middle"
                          dominantBaseline="middle"
                          transform={`rotate(${flip ? deg + 180 : deg} ${tx} ${ty})`}
                        >
                          {slice.length > 13 ? `${slice.slice(0, 12)}…` : slice}
                        </text>
                      </g>
                    );
                  })}
                  <circle cx="0" cy="0" r="11" fill="var(--surface)" stroke="var(--border)" strokeWidth="2" />
                </svg>
              </div>

              <div className="row">
                <button type="button" className="btn btn-primary" onClick={handleSpin} disabled={spinning}>
                  {spinning ? 'Spinning…' : 'Spin the wheel'}
                </button>
                {state.wheel.lastResult && (
                  <span style={{ fontWeight: 600, color: 'var(--accent)' }}>
                    → {state.wheel.lastResult}
                  </span>
                )}
              </div>

              <form
                className="row"
                style={{ width: '100%' }}
                onSubmit={(e) => {
                  e.preventDefault();
                  if (!newSlice.trim()) return;
                  updateSection('wheel', (prev) => ({
                    ...prev,
                    presets: prev.presets.map((p) =>
                      p.id === activePreset.id ? { ...p, slices: [...p.slices, newSlice.trim()] } : p
                    ),
                  }));
                  setNewSlice('');
                }}
              >
                <input className="input" style={{ flex: 1 }} placeholder={`Add option to ${activePreset.label}...`} value={newSlice} onChange={(e) => setNewSlice(e.target.value)} />
                <button type="submit" className="btn btn-sm">Add</button>
              </form>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
