import React, { useMemo, useRef, useState } from 'react';
import { BookOpen, Minus, Plus, Trash2 } from 'lucide-react';
import { addDaysISO, todayISO } from '@/lib/timeOfDay';
import type { BookItem, PlannerState, SectionKey } from '@/lib/types';

interface LibraryRoomProps {
  state: PlannerState;
  updateSection: <K extends SectionKey>(
    key: K,
    updater: (prev: PlannerState[K]) => PlannerState[K]
  ) => void;
  toast: (msg: string) => void;
}

const SPINE_COLORS = ['#7b9b8c', '#b85d6e', '#c58b3b', '#36415e', '#6a4d6d', '#9e4b5a', '#4e6e58'];

export const LibraryRoom: React.FC<LibraryRoomProps> = ({ state, updateSection, toast }) => {
  const today = todayISO();
  const [selectedBookId, setSelectedBookId] = useState<string | null>(null);
  const [showAdd, setShowAdd] = useState(false);
  const [title, setTitle] = useState('');
  const [author, setAuthor] = useState('');
  const [totalPages, setTotalPages] = useState(280);
  const [status, setStatus] = useState<BookItem['status']>('reading');
  const holdRef = useRef<number | null>(null);

  const pagesToday = state.readingLog.pagesByDate[today] || 0;
  const pageGoal = state.profile.readingPagesGoal || 20;
  const readingBooks = state.books.filter((b) => b.status === 'reading');
  const finishedBooks = state.books.filter((b) => b.status === 'finished');
  const wantBooks = state.books.filter((b) => b.status === 'want');
  const selectedBook = state.books.find((b) => b.id === selectedBookId) || null;

  // 26 weeks (182 days) cozy quilt
  const quiltDays = useMemo(() => {
    const days: { date: string; count: number }[] = [];
    for (let i = 181; i >= 0; i--) {
      const d = addDaysISO(today, -i);
      const count = (state.activityLog[d] || 0) + (state.readingLog.pagesByDate[d] ? 1 : 0);
      days.push({ date: d, count });
    }
    return days;
  }, [state.activityLog, state.readingLog.pagesByDate, today]);

  const bumpPages = (delta: number) => {
    updateSection('readingLog', (prev) => ({
      pagesByDate: {
        ...prev.pagesByDate,
        [today]: Math.max(0, (prev.pagesByDate[today] || 0) + delta),
      },
    }));
  };

  const startHold = (delta: number) => {
    bumpPages(delta);
    holdRef.current = window.setInterval(() => bumpPages(delta), 140);
  };
  const stopHold = () => {
    if (holdRef.current) {
      window.clearInterval(holdRef.current);
      holdRef.current = null;
    }
  };

  const handleAddBook = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    const color = SPINE_COLORS[state.books.length % SPINE_COLORS.length];
    const book: BookItem = {
      id: `bk-${Date.now()}`,
      title: title.trim(),
      author: author.trim() || 'Author',
      totalPages: Math.max(10, totalPages),
      currentPage: status === 'finished' ? totalPages : 0,
      status,
      spineColor: color,
      textColor: '#fbf7f0',
      finishedDate: status === 'finished' ? today : undefined,
    };
    updateSection('books', (prev) => [book, ...prev]);
    setTitle('');
    setAuthor('');
    setShowAdd(false);
    toast(`Placed "${book.title}" on the shelf.`);
  };

  const goalPct = Math.min(100, Math.round((finishedBooks.length / state.profile.readingBooksGoal) * 100));

  return (
    <div className="room-pane stack" style={{ gap: 18 }}>
      {/* Illustrated Wooden Bookshelf (Video 3 signature!) */}
      <div className="bookshelf-frame">
        <div className="row-between" style={{ marginBottom: 12, padding: '0 6px' }}>
          <div>
            <h2 className="font-display" style={{ fontSize: 24, color: '#fff6ec' }}>Library</h2>
            <p style={{ margin: 0, fontSize: 13, color: 'rgba(255,244,230,0.78)' }}>
              {finishedBooks.length} finished · {readingBooks.length} open now · tap any book to update pages
            </p>
          </div>
          <button
            type="button"
            className="btn btn-sm"
            style={{ background: 'rgba(255,246,236,0.16)', color: '#fff6ec', borderColor: 'rgba(255,246,236,0.28)' }}
            onClick={() => setShowAdd((v) => !v)}
          >
            <Plus size={14} /> Add book
          </button>
        </div>

        {showAdd && (
          <form
            onSubmit={handleAddBook}
            className="row"
            style={{ marginBottom: 14, padding: 12, borderRadius: 14, background: 'rgba(255,248,238,0.1)' }}
          >
            <input className="input" style={{ flex: '1 1 180px', background: '#faf3e8', color: '#2b201a' }} placeholder="Book title" value={title} onChange={(e) => setTitle(e.target.value)} required />
            <input className="input" style={{ flex: '1 1 150px', background: '#faf3e8', color: '#2b201a' }} placeholder="Author" value={author} onChange={(e) => setAuthor(e.target.value)} />
            <input type="number" className="input" style={{ width: 90, background: '#faf3e8', color: '#2b201a' }} value={totalPages} onChange={(e) => setTotalPages(Number(e.target.value))} min={10} />
            <select className="select" style={{ width: 130, background: '#faf3e8', color: '#2b201a' }} value={status} onChange={(e) => setStatus(e.target.value as BookItem['status'])}>
              <option value="reading">Reading now</option>
              <option value="finished">Finished</option>
              <option value="want">Want to read</option>
            </select>
            <button type="submit" className="btn btn-primary btn-sm">Place book</button>
          </form>
        )}

        {/* Top shelf: currently reading covers facing out + tiny spines */}
        <div className="shelf-row">
          {readingBooks.map((bk) => (
            <button
              key={bk.id}
              type="button"
              className="book-cover-card"
              style={{ background: bk.spineColor, color: bk.textColor }}
              onClick={() => setSelectedBookId(bk.id)}
            >
              <span className="font-display" style={{ fontSize: 13.5, lineHeight: 1.15 }}>
                {bk.title}
              </span>
              <div>
                <div style={{ fontSize: 10, opacity: 0.85 }}>{bk.author}</div>
                <div style={{ fontSize: 10, marginTop: 4, opacity: 0.9 }}>
                  p. {bk.currentPage} / {bk.totalPages}
                </div>
              </div>
            </button>
          ))}
          {wantBooks.map((bk, idx) => (
            <button
              key={bk.id}
              type="button"
              className="book-spine"
              style={{
                background: bk.spineColor,
                color: bk.textColor,
                height: `${118 + (idx % 3) * 14}px`,
                opacity: 0.9,
              }}
              onClick={() => setSelectedBookId(bk.id)}
              title={`${bk.title} (want to read)`}
            >
              {bk.title.length > 20 ? `${bk.title.slice(0, 19)}…` : bk.title}
            </button>
          ))}
          {/* Trailing shelf plant */}
          <svg viewBox="0 0 64 96" width="54" height="80" style={{ marginLeft: 'auto', flexShrink: 0 }} aria-hidden="true">
            <path d="M22 50 C14 36, 12 24, 24 20 C26 32, 30 40, 32 50" fill="#5e8767" />
            <path d="M42 50 C50 36, 52 24, 40 20 C38 32, 34 40, 32 50" fill="#709b79" />
            <path d="M32 50 C30 34, 30 16, 36 10 C40 22, 38 36, 34 50" fill="#4f7558" />
            <path d="M18 52 C8 60, 10 74, 16 84" stroke="#6f9c78" strokeWidth="3.5" fill="none" strokeLinecap="round" />
            <polygon points="18,52 46,52 42,88 22,88" fill="#c97a58" />
            <rect x="15" y="48" width="34" height="8" rx="3" fill="#d98b69" />
          </svg>
        </div>
        <div className="shelf-plank" />

        {/* Bottom shelf: finished spines + framed reading goal + glowing candle */}
        <div className="shelf-row">
          {finishedBooks.map((bk, idx) => (
            <button
              key={bk.id}
              type="button"
              className="book-spine"
              style={{
                background: bk.spineColor,
                color: bk.textColor,
                height: `${122 + (idx % 4) * 10}px`,
              }}
              onClick={() => setSelectedBookId(bk.id)}
              title={`${bk.title} — Finished`}
            >
              {bk.title.length > 20 ? `${bk.title.slice(0, 19)}…` : bk.title}
            </button>
          ))}

          <div className="shelf-goal-frame" aria-label={`Reading goal ${finishedBooks.length} of ${state.profile.readingBooksGoal}`}>
            <svg viewBox="0 0 60 60" width="54" height="54">
              <circle cx="30" cy="30" r="24" fill="none" stroke="#e5d7c4" strokeWidth="5" />
              <circle
                cx="30"
                cy="30"
                r="24"
                fill="none"
                stroke="#b85d6e"
                strokeWidth="5"
                strokeLinecap="round"
                strokeDasharray="150.8"
                strokeDashoffset={150.8 * (1 - goalPct / 100)}
                transform="rotate(-90 30 30)"
              />
              <text x="30" y="35" textAnchor="middle" fontSize="16" fontWeight="600" fill="#2b201a" fontFamily="var(--font-display)">
                {finishedBooks.length}
              </text>
            </svg>
            <span style={{ fontSize: 10.5, color: '#6e5c50', marginTop: 4 }}>
              of {state.profile.readingBooksGoal} in 2027
            </span>
          </div>

          {/* Cozy glowing shelf candle */}
          <svg viewBox="0 0 36 62" width="32" height="54" style={{ flexShrink: 0, marginLeft: 8 }}>
            <ellipse cx="18" cy="14" rx="14" ry="14" fill="rgba(255,210,120,0.22)" />
            <path className="candle-flame" d="M18 8 C22 14, 22 18, 18 20 C14 18, 14 14, 18 8 Z" fill="#ffbe55" />
            <rect x="11" y="22" width="14" height="32" rx="3" fill="#fff5e6" />
            <rect x="11" y="36" width="14" height="10" fill="#e4809a" opacity="0.65" />
          </svg>
        </div>
        <div className="shelf-plank" style={{ marginBottom: 4 }} />
      </div>

      {/* Selected Book Quick Editor */}
      {selectedBook && (
        <div className="card">
          <div className="row-between">
            <div>
              <h3 className="card-title">{selectedBook.title}</h3>
              <p className="card-sub">{selectedBook.author} · {selectedBook.totalPages} pages</p>
            </div>
            <div className="row">
              <button
                type="button"
                className="btn-ghost btn-sm"
                onClick={() => {
                  updateSection('books', (prev) => prev.filter((b) => b.id !== selectedBook.id));
                  setSelectedBookId(null);
                }}
              >
                <Trash2 size={14} /> Remove
              </button>
              <button type="button" className="btn btn-sm" onClick={() => setSelectedBookId(null)}>
                Close
              </button>
            </div>
          </div>

          <div className="row" style={{ marginTop: 14 }}>
            <select
              className="select"
              style={{ width: 150 }}
              value={selectedBook.status}
              onChange={(e) => {
                const next = e.target.value as BookItem['status'];
                updateSection('books', (prev) =>
                  prev.map((b) =>
                    b.id === selectedBook.id
                      ? {
                          ...b,
                          status: next,
                          currentPage: next === 'finished' ? b.totalPages : b.currentPage,
                          finishedDate: next === 'finished' ? today : b.finishedDate,
                        }
                      : b
                  )
                );
              }}
            >
              <option value="reading">Reading now</option>
              <option value="finished">Finished</option>
              <option value="want">Want to read</option>
            </select>
            <label className="row small" style={{ gap: 8 }}>
              Page
              <input
                type="number"
                className="input"
                style={{ width: 90 }}
                min={0}
                max={selectedBook.totalPages}
                value={selectedBook.currentPage}
                onChange={(e) => {
                  const p = Math.min(selectedBook.totalPages, Math.max(0, Number(e.target.value)));
                  updateSection('books', (prev) =>
                    prev.map((b) => (b.id === selectedBook.id ? { ...b, currentPage: p } : b))
                  );
                }}
              />
              <span className="muted">of {selectedBook.totalPages}</span>
            </label>
          </div>
        </div>
      )}

      <div className="bento-grid">
        {/* Dot-Matrix Reading Counter (Video 2 signature!) */}
        <div className="card col-5" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
          <div className="card-head">
            <div>
              <h2 className="card-title">Pages today</h2>
              <p className="card-sub">Goal {pageGoal} pages · hold + to speed up</p>
            </div>
            <BookOpen size={18} style={{ color: 'var(--accent)' }} />
          </div>

          <div className="row-between" style={{ padding: '14px 8px' }}>
            <button
              type="button"
              className="btn"
              style={{ width: 48, height: 48, borderRadius: '50%' }}
              onClick={() => bumpPages(-1)}
              aria-label="Minus 1 page"
            >
              <Minus size={18} />
            </button>
            <div style={{ textAlign: 'center' }}>
              <div className="font-mono" style={{ fontSize: 52, fontWeight: 600, letterSpacing: '0.06em', lineHeight: 1 }}>
                {pagesToday}
              </div>
              <div className="small muted" style={{ marginTop: 6 }}>pages today</div>
            </div>
            <button
              type="button"
              className="btn btn-primary"
              style={{ width: 48, height: 48, borderRadius: '50%' }}
              onPointerDown={() => startHold(1)}
              onPointerUp={stopHold}
              onPointerLeave={stopHold}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  bumpPages(1);
                }
              }}
              aria-label="Plus 1 page"
            >
              <Plus size={18} />
            </button>
          </div>

          <div style={{ height: 8, borderRadius: 999, background: 'var(--surface-soft)', overflow: 'hidden' }}>
            <div
              style={{
                width: `${Math.min(100, (pagesToday / pageGoal) * 100)}%`,
                height: '100%',
                background: 'var(--accent)',
                transition: 'width 260ms var(--ease)',
              }}
            />
          </div>
        </div>

        {/* 26-week Consistency Quilt (Video 3 & Video 4!) */}
        <div className="card col-7">
          <div className="card-head">
            <div>
              <h2 className="card-title">Consistency quilt</h2>
              <p className="card-sub">Every gentle check-in, glass, and page weaves a softer square.</p>
            </div>
          </div>

          <div className="quilt-grid" aria-label="Activity heatmap">
            {quiltDays.map((cell) => {
              const lvl =
                cell.count >= 6 ? 'lvl-4' : cell.count >= 4 ? 'lvl-3' : cell.count >= 2 ? 'lvl-2' : cell.count >= 1 ? 'lvl-1' : '';
              return (
                <div
                  key={cell.date}
                  className={`quilt-cell ${lvl}`}
                  title={`${cell.date}: ${cell.count} gentle moments`}
                />
              );
            })}
          </div>
          <div className="row-between small muted" style={{ marginTop: 10 }}>
            <span>6 months ago</span>
            <div className="row" style={{ gap: 4 }}>
              <span>Quiet</span>
              <span className="quilt-cell" style={{ width: 11, height: 11 }} />
              <span className="quilt-cell lvl-1" style={{ width: 11, height: 11 }} />
              <span className="quilt-cell lvl-2" style={{ width: 11, height: 11 }} />
              <span className="quilt-cell lvl-4" style={{ width: 11, height: 11 }} />
              <span>Full</span>
            </div>
            <span>Today</span>
          </div>
        </div>
      </div>
    </div>
  );
};
