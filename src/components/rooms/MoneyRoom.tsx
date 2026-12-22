import React, { useMemo, useState } from 'react';
import { Plus, Trash2, Wallet } from 'lucide-react';
import { todayISO } from '@/lib/timeOfDay';
import type { ExpenseCategory, PlannerState, SectionKey } from '@/lib/types';

interface MoneyRoomProps {
  state: PlannerState;
  updateSection: <K extends SectionKey>(
    key: K,
    updater: (prev: PlannerState[K]) => PlannerState[K]
  ) => void;
  toast: (msg: string) => void;
}

const CAT_COLORS: Record<ExpenseCategory, string> = {
  'Coffee & Treats': '#c98e41',
  Home: '#5d8469',
  Food: '#b85d6e',
  'Fun & Dates': '#e4809a',
  Shopping: '#77639a',
  Travel: '#4d7c9c',
  Care: '#b55e43',
};

const CATEGORIES = Object.keys(CAT_COLORS) as ExpenseCategory[];

export const MoneyRoom: React.FC<MoneyRoomProps> = ({ state, updateSection, toast }) => {
  const [hoveredCat, setHoveredCat] = useState<ExpenseCategory | null>(null);
  const [title, setTitle] = useState('');
  const [amount, setAmount] = useState('');
  const [category, setCategory] = useState<ExpenseCategory>('Coffee & Treats');

  const currency = state.profile.currency;
  const budget = state.profile.monthlyBudget || 40000;

  const { total, byCat } = useMemo(() => {
    const map: Record<string, number> = {};
    let sum = 0;
    for (const item of state.money) {
      sum += item.amount;
      map[item.category] = (map[item.category] || 0) + item.amount;
    }
    const list = CATEGORIES.map((c) => ({ cat: c, amount: map[c] || 0 })).filter((x) => x.amount > 0);
    return { total: sum, byCat: list };
  }, [state.money]);

  const circumference = 2 * Math.PI * 76;
  let runningOffset = 0;

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    const num = Number(amount);
    if (!title.trim() || !Number.isFinite(num) || num <= 0) return;
    updateSection('money', (prev) => [
      { id: `ex-${Date.now()}`, title: title.trim(), amount: num, category, date: todayISO() },
      ...prev,
    ]);
    setTitle('');
    setAmount('');
    toast('Added calmly.');
  };

  const left = budget - total;

  return (
    <div className="room-pane bento-grid">
      {/* Interactive Budget Ring (Video 4!) */}
      <div className="card col-6">
        <div className="card-head">
          <div>
            <h2 className="card-title">Every {currency === '£' ? 'pound' : currency === '₹' ? 'rupee' : currency === '$' ? 'dollar' : 'coin'}</h2>
            <p className="card-sub">
              {currency}{total.toLocaleString()} of {currency}{budget.toLocaleString()} · hover a slice
            </p>
          </div>
          <select
            className="select"
            style={{ width: 68, padding: '5px 8px' }}
            aria-label="Currency"
            value={currency}
            onChange={(e) =>
              updateSection('profile', (p) => ({
                ...p,
                currency: e.target.value as PlannerState['profile']['currency'],
              }))
            }
          >
            <option value="£">£</option>
            <option value="₹">₹</option>
            <option value="$">$</option>
            <option value="€">€</option>
          </select>
        </div>

        <div className="row" style={{ alignItems: 'center', justifyContent: 'space-around', gap: 20 }}>
          <svg viewBox="0 0 200 200" width="210" height="210">
            <circle cx="100" cy="100" r="76" fill="none" stroke="var(--surface-soft)" strokeWidth="26" />
            {total > 0 &&
              byCat.map((item) => {
                const segLen = (item.amount / total) * circumference;
                const dashOffset = -runningOffset;
                runningOffset += segLen;
                const isHov = hoveredCat === item.cat;
                return (
                  <circle
                    key={item.cat}
                    cx="100"
                    cy="100"
                    r="76"
                    fill="none"
                    stroke={CAT_COLORS[item.cat]}
                    strokeWidth={isHov ? 32 : 26}
                    strokeDasharray={`${segLen} ${circumference}`}
                    strokeDashoffset={dashOffset}
                    transform="rotate(-90 100 100)"
                    style={{ transition: 'stroke-width 180ms var(--ease)', cursor: 'pointer' }}
                    onMouseEnter={() => setHoveredCat(item.cat)}
                    onMouseLeave={() => setHoveredCat(null)}
                  />
                );
              })}
            <text x="100" y="96" textAnchor="middle" fill="var(--ink)" fontSize="22" fontFamily="var(--font-mono)" fontWeight="600">
              {currency}{(hoveredCat ? byCat.find((c) => c.cat === hoveredCat)?.amount || 0 : total).toLocaleString()}
            </text>
            <text x="100" y="116" textAnchor="middle" fill="var(--ink-muted)" fontSize="11.5">
              {hoveredCat || 'spent gently'}
            </text>
          </svg>

          <div className="stack" style={{ flex: '1 1 160px', gap: 8 }}>
            {byCat.map((item) => (
              <div
                key={item.cat}
                className="row-between small"
                style={{
                  padding: '6px 10px',
                  borderRadius: 10,
                  background: hoveredCat === item.cat ? 'var(--surface-soft)' : 'transparent',
                }}
                onMouseEnter={() => setHoveredCat(item.cat)}
                onMouseLeave={() => setHoveredCat(null)}
              >
                <span className="row" style={{ gap: 8 }}>
                  <span style={{ width: 9, height: 9, borderRadius: '50%', background: CAT_COLORS[item.cat] }} />
                  {item.cat}
                </span>
                <strong className="font-mono">{currency}{item.amount.toLocaleString()}</strong>
              </div>
            ))}
          </div>
        </div>

        <div className="bento-grid" style={{ marginTop: 18, gap: 10 }}>
          <div className="col-4" style={{ padding: 12, borderRadius: 14, background: 'var(--surface-soft)' }}>
            <div className="small muted">Monthly cap</div>
            <input
              type="number"
              className="input font-mono"
              style={{ marginTop: 4, padding: '5px 8px', fontWeight: 600 }}
              value={budget}
              onChange={(e) => updateSection('profile', (p) => ({ ...p, monthlyBudget: Math.max(0, Number(e.target.value)) }))}
            />
          </div>
          <div className="col-4" style={{ padding: 12, borderRadius: 14, background: 'var(--sage-soft)' }}>
            <div className="small muted">Room left</div>
            <div className="font-mono" style={{ fontSize: 18, fontWeight: 600, marginTop: 8 }}>
              {currency}{Math.max(0, left).toLocaleString()}
            </div>
          </div>
          <div className="col-4" style={{ padding: 12, borderRadius: 14, background: 'var(--honey-soft)' }}>
            <div className="small muted">Biggest</div>
            <div style={{ fontSize: 13.5, fontWeight: 600, marginTop: 8 }}>
              {byCat.sort((a, b) => b.amount - a.amount)[0]?.cat || 'None'}
            </div>
          </div>
        </div>
      </div>

      {/* Add & Recent Entries */}
      <div className="card col-6">
        <div className="card-head">
          <div>
            <h2 className="card-title">Log an expense</h2>
            <p className="card-sub">Clarity, never guilt. Treats and coffee belong here too.</p>
          </div>
          <Wallet size={18} style={{ color: 'var(--sage)' }} />
        </div>

        <form onSubmit={handleAdd} className="stack" style={{ marginBottom: 16 }}>
          <input className="input" placeholder="What was it? (e.g. Iced latte & croissant)" value={title} onChange={(e) => setTitle(e.target.value)} required />
          <div className="row">
            <input type="number" className="input font-mono" style={{ flex: 1 }} placeholder="Amount" value={amount} onChange={(e) => setAmount(e.target.value)} min="1" required />
            <select className="select" style={{ flex: 1 }} value={category} onChange={(e) => setCategory(e.target.value as ExpenseCategory)}>
              {CATEGORIES.map((c) => (
                <option key={c}>{c}</option>
              ))}
            </select>
            <button type="submit" className="btn btn-primary btn-sm"><Plus size={14} /> Add</button>
          </div>
        </form>

        <div className="stack" style={{ gap: 8, maxHeight: 280, overflowY: 'auto' }}>
          {state.money.map((item) => (
            <div key={item.id} className="row-between" style={{ padding: '10px 12px', borderRadius: 12, background: 'var(--surface-soft)' }}>
              <div>
                <div style={{ fontWeight: 500, fontSize: 14 }}>{item.title}</div>
                <div className="small muted">{item.category} · {item.date}</div>
              </div>
              <div className="row">
                <strong className="font-mono">{currency}{item.amount.toLocaleString()}</strong>
                <button
                  type="button"
                  className="btn-ghost btn-sm"
                  style={{ padding: 4 }}
                  aria-label={`Remove ${item.title}`}
                  onClick={() => updateSection('money', (prev) => prev.filter((x) => x.id !== item.id))}
                >
                  <Trash2 size={13} />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
