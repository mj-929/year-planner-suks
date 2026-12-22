import React, { useEffect, useState } from 'react';
import { Check, Moon, Pill, Plus, Sparkles, Trash2, Wind } from 'lucide-react';
import { todayISO } from '@/lib/timeOfDay';
import type { PlannerState, SectionKey, SupplementItem } from '@/lib/types';

interface WellbeingRoomProps {
  state: PlannerState;
  updateSection: <K extends SectionKey>(
    key: K,
    updater: (prev: PlannerState[K]) => PlannerState[K]
  ) => void;
  toast: (msg: string) => void;
}

const BREATH_PHASES = [
  { label: 'Breathe in', sec: 4, scale: 1.18 },
  { label: 'Hold softly', sec: 4, scale: 1.18 },
  { label: 'Breathe out', sec: 6, scale: 0.82 },
  { label: 'Rest', sec: 2, scale: 0.82 },
];

export const WellbeingRoom: React.FC<WellbeingRoomProps> = ({ state, updateSection, toast }) => {
  const today = todayISO();
  const sleep = state.sleep.logsByDate[today] || {
    hours: 7.5,
    quality: 4,
    bedtime: '23:15',
    wakeTime: '06:45',
  };

  // Breathe bubble state
  const [breathing, setBreathing] = useState(false);
  const [phaseIdx, setPhaseIdx] = useState(0);
  useEffect(() => {
    if (!breathing) return;
    const t = window.setTimeout(() => {
      setPhaseIdx((i) => (i + 1) % BREATH_PHASES.length);
    }, BREATH_PHASES[phaseIdx].sec * 1000);
    return () => window.clearTimeout(t);
  }, [breathing, phaseIdx]);

  // Add supplement
  const [supName, setSupName] = useState('');
  const [supDose, setSupDose] = useState('');
  const [supTime, setSupTime] = useState('Morning');

  const sleepRatio = Math.min(1, Math.max(0.05, sleep.hours / 10));
  const arcLen = 251.2; // semi-circle r=80
  const dashOffset = arcLen * (1 - sleepRatio);

  const counterHasToday = state.gentleCounter.dates.includes(today);

  const handleToggleSup = (id: string) => {
    updateSection('supplements', (prev) =>
      prev.map((s) => {
        if (s.id !== id) return s;
        const done = s.doneDates.includes(today);
        return {
          ...s,
          doneDates: done ? s.doneDates.filter((d) => d !== today) : [...s.doneDates, today],
        };
      })
    );
  };

  const handleAddSup = (e: React.FormEvent) => {
    e.preventDefault();
    if (!supName.trim()) return;
    const item: SupplementItem = {
      id: `sup-${Date.now()}`,
      name: supName.trim(),
      dose: supDose.trim() || '1 serving',
      timeOfDay: supTime,
      color: supTime === 'Evening' ? 'lavender' : supTime === 'Afternoon' ? 'sage' : 'honey',
      doneDates: [],
    };
    updateSection('supplements', (prev) => [...prev, item]);
    setSupName('');
    setSupDose('');
    toast('Added to your care cards.');
  };

  const activePhase = BREATH_PHASES[phaseIdx];

  return (
    <div className="room-pane bento-grid">
      {/* Sleep Arc Dial (Video 2 signature!) */}
      <div className="card col-6">
        <div className="card-head">
          <div>
            <h2 className="card-title">Sleep arc</h2>
            <p className="card-sub">
              Goal: {state.profile.sleepGoal} hours of soft rest.
            </p>
          </div>
          <Moon size={18} style={{ color: 'var(--lavender)' }} />
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
          <svg viewBox="0 0 220 130" style={{ width: '100%', maxWidth: 280 }}>
            <defs>
              <linearGradient id="sleepGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="var(--lavender)" />
                <stop offset="100%" stopColor="var(--accent)" />
              </linearGradient>
            </defs>
            <path
              d="M30 110 A80 80 0 0 1 190 110"
              fill="none"
              stroke="var(--surface-soft)"
              strokeWidth="16"
              strokeLinecap="round"
            />
            <path
              d="M30 110 A80 80 0 0 1 190 110"
              fill="none"
              stroke="url(#sleepGrad)"
              strokeWidth="16"
              strokeLinecap="round"
              strokeDasharray={arcLen}
              strokeDashoffset={dashOffset}
              style={{ transition: 'stroke-dashoffset 420ms var(--ease)' }}
            />
            <text x="110" y="92" textAnchor="middle" fill="var(--ink)" fontSize="34" fontFamily="var(--font-mono)" fontWeight="600">
              {sleep.hours}h
            </text>
            <text x="110" y="114" textAnchor="middle" fill="var(--ink-muted)" fontSize="12">
              {sleep.hours >= 7.5 ? 'Rested & warm' : sleep.hours >= 6 ? 'Getting there' : 'Go easy today'}
            </text>
          </svg>

          <input
            type="range"
            min="3"
            max="11"
            step="0.5"
            value={sleep.hours}
            aria-label="Sleep hours"
            style={{ width: '80%', accentColor: 'var(--accent)', marginBottom: 12 }}
            onChange={(e) => {
              const hours = Number(e.target.value);
              updateSection('sleep', (prev) => ({
                logsByDate: { ...prev.logsByDate, [today]: { ...sleep, hours } },
              }));
            }}
          />

          <div className="row" style={{ width: '100%', justifyContent: 'center' }}>
            <label className="small muted">
              Bedtime
              <input
                type="time"
                className="input"
                style={{ width: 142, marginTop: 4 }}
                value={sleep.bedtime}
                onChange={(e) =>
                  updateSection('sleep', (prev) => ({
                    logsByDate: { ...prev.logsByDate, [today]: { ...sleep, bedtime: e.target.value } },
                  }))
                }
              />
            </label>
            <label className="small muted">
              Woke up
              <input
                type="time"
                className="input"
                style={{ width: 142, marginTop: 4 }}
                value={sleep.wakeTime}
                onChange={(e) =>
                  updateSection('sleep', (prev) => ({
                    logsByDate: { ...prev.logsByDate, [today]: { ...sleep, wakeTime: e.target.value } },
                  }))
                }
              />
            </label>
          </div>
        </div>
      </div>

      {/* Breathe Watercolor Bubble (Video 3 signature!) */}
      <div className="card col-6" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'space-between' }}>
        <div className="card-head" style={{ width: '100%' }}>
          <div>
            <h2 className="card-title">Breathe</h2>
            <p className="card-sub">A quiet 4-4-6-2 minute whenever your shoulders rise.</p>
          </div>
          <Wind size={18} style={{ color: 'var(--sage)' }} />
        </div>

        <div
          className="breathe-circle"
          style={{
            transform: breathing ? `scale(${activePhase.scale})` : 'scale(1)',
            margin: '16px 0',
          }}
        >
          <button
            type="button"
            onClick={() => {
              setPhaseIdx(0);
              setBreathing((b) => !b);
            }}
            style={{
              border: 0,
              background: 'transparent',
              textAlign: 'center',
              padding: 18,
              color: 'var(--ink)',
            }}
          >
            <div className="font-display" style={{ fontSize: 22 }}>
              {breathing ? activePhase.label : 'Begin'}
            </div>
            <div className="small muted" style={{ marginTop: 4 }}>
              {breathing ? `${activePhase.sec}s · tap to stop` : 'tap softly'}
            </div>
          </button>
        </div>

        <p className="small muted" style={{ textAlign: 'center', margin: 0 }}>
          Zero rushing. Even two slow exhales soften the room.
        </p>
      </div>

      {/* Care & Supplements Pills (Video 2!) */}
      <div className="card col-7">
        <div className="card-head">
          <div>
            <h2 className="card-title">Care &amp; supplements</h2>
            <p className="card-sub">Gentle daily doses and small comforts.</p>
          </div>
          <Pill size={18} style={{ color: 'var(--accent)' }} />
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(175px, 1fr))', gap: 10, marginBottom: 14 }}>
          {state.supplements.map((s) => {
            const done = s.doneDates.includes(today);
            return (
              <div
                key={s.id}
                style={{
                  padding: 14,
                  borderRadius: 16,
                  border: done ? '1px solid var(--sage)' : '1px solid var(--border)',
                  background: done ? 'var(--sage-soft)' : 'var(--surface-soft)',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 8,
                }}
              >
                <div className="row-between">
                  <span className="small muted">{s.timeOfDay}</span>
                  <button
                    type="button"
                    className="btn-ghost"
                    style={{ padding: 2 }}
                    aria-label={`Remove ${s.name}`}
                    onClick={() => updateSection('supplements', (prev) => prev.filter((item) => item.id !== s.id))}
                  >
                    <Trash2 size={12} />
                  </button>
                </div>
                <button
                  type="button"
                  onClick={() => handleToggleSup(s.id)}
                  style={{ border: 0, background: 'transparent', textAlign: 'left', padding: 0 }}
                >
                  <div style={{ fontWeight: 600, fontSize: 15 }}>{s.name}</div>
                  <div className="small muted">{s.dose}</div>
                </button>
                <button
                  type="button"
                  className={`btn btn-sm ${done ? '' : 'btn-primary'}`}
                  onClick={() => handleToggleSup(s.id)}
                >
                  {done ? (
                    <>
                      <Check size={13} /> Taken
                    </>
                  ) : (
                    'Mark taken'
                  )}
                </button>
              </div>
            );
          })}
        </div>

        <form onSubmit={handleAddSup} className="row">
          <input className="input" style={{ flex: '1 1 150px' }} placeholder="Name (e.g. Iron, Herbal tea)" value={supName} onChange={(e) => setSupName(e.target.value)} required />
          <input className="input" style={{ flex: '1 1 120px' }} placeholder="Dose / note" value={supDose} onChange={(e) => setSupDose(e.target.value)} />
          <select className="select" style={{ width: 120 }} value={supTime} onChange={(e) => setSupTime(e.target.value)}>
            <option>Morning</option>
            <option>Afternoon</option>
            <option>Evening</option>
          </select>
          <button type="submit" className="btn btn-sm"><Plus size={14} /> Add</button>
        </form>
      </div>

      {/* Gentle Counter (zero guilt!) */}
      <div className="card col-5">
        <div className="card-head">
          <div>
            <h2 className="card-title">Gentle counter</h2>
            <p className="card-sub">{state.gentleCounter.note}</p>
          </div>
          <Sparkles size={18} style={{ color: 'var(--honey)' }} />
        </div>

        <div style={{ textAlign: 'center', padding: '14px 10px' }}>
          <div className="font-mono" style={{ fontSize: 56, fontWeight: 600, color: 'var(--accent)', lineHeight: 1 }}>
            {state.gentleCounter.dates.length}
          </div>
          <div style={{ marginTop: 8, fontWeight: 500 }}>{state.gentleCounter.label}</div>
          <button
            type="button"
            className={`btn ${counterHasToday ? '' : 'btn-primary'}`}
            style={{ marginTop: 16 }}
            onClick={() =>
              updateSection('gentleCounter', (prev) => ({
                ...prev,
                dates: prev.dates.includes(today)
                  ? prev.dates.filter((d) => d !== today)
                  : [...prev.dates, today],
              }))
            }
          >
            {counterHasToday ? 'Counted today' : 'Add today gently'}
          </button>
        </div>

        <input
          className="input"
          value={state.gentleCounter.label}
          aria-label="Gentle counter label"
          onChange={(e) => updateSection('gentleCounter', (prev) => ({ ...prev, label: e.target.value }))}
          placeholder="What are you counting gently?"
        />
      </div>
    </div>
  );
};
