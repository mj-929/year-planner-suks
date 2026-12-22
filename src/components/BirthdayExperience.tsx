import React, { useMemo, useState } from 'react';
import { Cake, Heart, Lock, Sparkles } from 'lucide-react';
import {
  DEFAULT_BIRTHDAY_LETTER,
  DEFAULT_THIRTY_THINGS,
  type BirthdayInfo,
} from '@/data/birthday';
import type { BirthdayState } from '@/lib/types';

/* 1. Gentle first-open petal/confetti shower */
export const BirthdayPetalShower: React.FC<{ active: boolean }> = ({ active }) => {
  const petals = useMemo(
    () =>
      Array.from({ length: 28 }, (_, i) => ({
        id: i,
        left: `${(i * 3.7 + (i % 5) * 4.1) % 98}%`,
        delay: `${(i % 9) * 0.28}s`,
        duration: `${4.6 + (i % 5) * 0.8}s`,
        size: 8 + (i % 4) * 3,
        color:
          i % 4 === 0
            ? '#e4809a'
            : i % 4 === 1
              ? '#f5c87b'
              : i % 4 === 2
                ? '#f7d8e1'
                : '#fff3df',
        rotate: `${(i * 37) % 360}deg`,
      })),
    []
  );

  if (!active) return null;

  return (
    <div className="petal-overlay" aria-hidden="true">
      {petals.map((p) => (
        <span
          key={p.id}
          className="petal-flake"
          style={{
            left: p.left,
            width: p.size,
            height: p.size * 0.65,
            background: p.color,
            animationDelay: p.delay,
            animationDuration: p.duration,
            transform: `rotate(${p.rotate})`,
          }}
        />
      ))}
    </div>
  );
};

/* 2. Interactive "Make a Wish" 30th Cake + "30 Little Things" Deck + Unlocked Birthday Letter */
interface BirthdayCenterpieceProps {
  info: BirthdayInfo;
  birthday: BirthdayState;
  partnerSignoff: string;
  onBlowCandle: () => void;
  onSaveWish: (wish: string) => void;
  onReplayPetals: () => void;
}

export const BirthdayCenterpiece: React.FC<BirthdayCenterpieceProps> = ({
  info,
  birthday,
  partnerSignoff,
  onBlowCandle,
  onSaveWish,
  onReplayPetals,
}) => {
  const [wishDraft, setWishDraft] = useState(birthday.wish || '');
  const [openedCards, setOpenedCards] = useState<Record<number, boolean>>({});
  const [letterOpen, setLetterOpen] = useState(false);

  const blown = birthday.candleBlownYear === info.year;
  const things =
    birthday.thirtyThings && birthday.thirtyThings.filter(Boolean).length > 0
      ? birthday.thirtyThings.filter(Boolean)
      : DEFAULT_THIRTY_THINGS;
  const letterText = birthday.letterText?.trim() || DEFAULT_BIRTHDAY_LETTER;
  const openedCount = Object.values(openedCards).filter(Boolean).length;

  return (
    <div className="stack" style={{ gap: 18, marginBottom: 18 }}>
      <div className="bento-grid">
        {/* Interactive Make a Wish Cake */}
        <div
          className="card col-7"
          style={{
            background:
              'linear-gradient(135deg, var(--accent-soft) 0%, var(--honey-soft) 100%)',
            borderColor: 'color-mix(in srgb, var(--accent) 36%, var(--border))',
          }}
        >
          <div className="card-head">
            <div>
              <span className="eyebrow" style={{ color: 'var(--accent)' }}>
                {info.isPreview ? 'Birthday preview · August 19' : 'Today is yours · August 19'}
              </span>
              <h2 className="card-title" style={{ fontSize: 25, marginTop: 4 }}>
                Make your {info.ordinalAge} year wish
              </h2>
              <p className="card-sub">
                {blown
                  ? 'Candles blown out. Tuck your wish below to keep it safe all year.'
                  : 'Close your eyes for a second, then tap the candles to blow them out.'}
              </p>
            </div>
            <button type="button" className="btn btn-sm" onClick={onReplayPetals}>
              <Sparkles size={14} /> Celebrate again
            </button>
          </div>

          <div className="row" style={{ alignItems: 'center', gap: 22, flexWrap: 'wrap' }}>
            <button
              type="button"
              onClick={onBlowCandle}
              style={{
                border: 0,
                background: 'transparent',
                padding: 0,
                cursor: 'pointer',
                flexShrink: 0,
              }}
              aria-label={blown ? 'Relight birthday candles' : 'Blow out birthday candles'}
              title={blown ? 'Tap to relight candles' : 'Tap to blow out candles'}
            >
              <svg viewBox="0 0 180 155" width="164" height="142">
                {/* Glow halo when lit */}
                {!blown && (
                  <circle cx="90" cy="40" r="38" fill="#ffd27d" opacity="0.28" />
                )}
                {/* Milestone numeral candles */}
                <text
                  x="90"
                  y="62"
                  textAnchor="middle"
                  fontFamily="var(--font-display)"
                  fontSize="36"
                  fontWeight="600"
                  fill="var(--honey)"
                  stroke="var(--ink)"
                  strokeWidth="1.2"
                >
                  {info.age}
                </text>
                {/* Twin flames */}
                {!blown ? (
                  <>
                    <path className="candle-flame" d="M77 12 C83 20, 83 26, 77 29 C71 26, 71 20, 77 12 Z" fill="#ffb84d" />
                    <path className="candle-flame" d="M103 12 C109 20, 109 26, 103 29 C97 26, 97 20, 103 12 Z" fill="#ffb84d" />
                  </>
                ) : (
                  <>
                    <path d="M77 29 c-3-8 6-12 2-18" stroke="var(--ink-muted)" strokeWidth="2" fill="none" strokeLinecap="round" opacity="0.45" />
                    <path d="M103 29 c3-8 -6-12 -2-18" stroke="var(--ink-muted)" strokeWidth="2" fill="none" strokeLinecap="round" opacity="0.45" />
                  </>
                )}
                {/* Top tier */}
                <rect x="44" y="68" width="92" height="32" rx="10" fill="#fff6ec" stroke="#c89b6e" strokeWidth="2" />
                <path d="M44 82 Q58 92 72 82 T100 82 T136 82" fill="none" stroke="#e4809a" strokeWidth="6" strokeLinecap="round" />
                {/* Bottom tier */}
                <rect x="26" y="96" width="128" height="40" rx="12" fill="#f6d8e0" stroke="#c98095" strokeWidth="2" />
                <path d="M26 112 Q44 122 62 112 T98 112 T134 112 T154 112" fill="none" stroke="#fff6ec" strokeWidth="5" strokeLinecap="round" />
                {/* Cake stand plate */}
                <ellipse cx="90" cy="140" rx="78" ry="8" fill="#d9c6b2" />
              </svg>
            </button>

            <form
              className="stack"
              style={{ flex: '1 1 220px', gap: 10 }}
              onSubmit={(e) => {
                e.preventDefault();
                onSaveWish(wishDraft.trim());
              }}
            >
              <label className="stack" style={{ gap: 5 }}>
                <span className="eyebrow">Your wish for your {info.ordinalAge} year</span>
                <textarea
                  className="textarea"
                  rows={3}
                  style={{ background: 'var(--surface)' }}
                  placeholder="Write a secret wish for the decade ahead..."
                  value={wishDraft}
                  onChange={(e) => setWishDraft(e.target.value)}
                />
              </label>
              <div className="row">
                <button type="submit" className="btn btn-primary btn-sm">
                  Save wish
                </button>
                {birthday.wish && (
                  <span className="small muted">Saved safely in your vault.</span>
                )}
              </div>
            </form>
          </div>
        </div>

        {/* Golden Birthday Letter Card (unlocked today!) */}
        <div className="card col-5" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
          <div>
            <div className="wax-seal" style={{ background: '#c98e41', width: 42, height: 42 }}>
              <Heart size={18} fill="currentColor" />
            </div>
            <span className="eyebrow" style={{ color: 'var(--honey)' }}>Unlocked for August 19</span>
            <h2 className="card-title" style={{ fontSize: 22, marginTop: 4 }}>
              Your {info.ordinalAge} birthday letter
            </h2>
            <p className="card-sub">
              This golden seal stayed closed all year waiting for today.
            </p>
          </div>
          <button
            type="button"
            className="btn btn-primary"
            style={{ marginTop: 14, background: '#c48633', borderColor: '#c48633', color: '#fffaf3' }}
            onClick={() => setLetterOpen(true)}
          >
            <Cake size={15} /> Open birthday letter
          </button>
        </div>
      </div>

      {/* 30 Little Things Keepsake Deck */}
      <div className="card">
        <div className="card-head">
          <div>
            <h2 className="card-title">{things.length} little things for your 30s</h2>
            <p className="card-sub">
              Tap each wax-sealed card slowly. {openedCount} of {things.length} opened.
            </p>
          </div>
          {openedCount < things.length && (
            <button
              type="button"
              className="btn btn-sm"
              onClick={() => {
                const all: Record<number, boolean> = {};
                things.forEach((_, idx) => (all[idx] = true));
                setOpenedCards(all);
              }}
            >
              Open all
            </button>
          )}
        </div>

        <div className="thirty-grid">
          {things.map((line, idx) => {
            const isOpen = Boolean(openedCards[idx]);
            return (
              <button
                key={idx}
                type="button"
                className={`thirty-card ${isOpen ? 'is-open' : ''}`}
                onClick={() => setOpenedCards((prev) => ({ ...prev, [idx]: !prev[idx] }))}
              >
                {isOpen ? (
                  <span style={{ fontSize: 13, lineHeight: 1.4 }}>{line}</span>
                ) : (
                  <span className="row" style={{ justifyContent: 'center', gap: 6 }}>
                    <Heart size={13} fill="currentColor" style={{ color: 'var(--accent)' }} />
                    <span className="font-mono" style={{ fontWeight: 600 }}>#{idx + 1}</span>
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>

      {letterOpen && (
        <div className="modal-backdrop is-center" onClick={() => setLetterOpen(false)}>
          <div className="modal-card" onClick={(e) => e.stopPropagation()} role="dialog" aria-label="Birthday letter">
            <div className="row-between" style={{ marginBottom: 14 }}>
              <div className="wax-seal" style={{ background: '#c98e41', margin: 0 }}>
                <Heart size={15} fill="currentColor" />
              </div>
              <button type="button" className="btn btn-sm" onClick={() => setLetterOpen(false)}>
                Fold back
              </button>
            </div>
            <h2 className="font-display" style={{ fontSize: 28, marginBottom: 12 }}>
              Happy {info.ordinalAge} birthday, Sukriti
            </h2>
            <p style={{ fontSize: 16, lineHeight: 1.75, whiteSpace: 'pre-wrap' }}>{letterText}</p>
            <div className="small muted" style={{ marginTop: 18, fontStyle: 'italic' }}>
              {partnerSignoff && partnerSignoff !== 'To be confirmed'
                ? `Always yours, ${partnerSignoff}`
                : 'With all my love'}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

/* 4. Time-locked Rose Wax-Seal Match Anniversary Letter (Nov 22, 2026) */
export const SealedAnniversaryLetterCard: React.FC<{
  info: import('@/data/special-dates').MatchInfo;
  letterText: string;
  partnerSignoff: string;
}> = ({ info, letterText, partnerSignoff }) => {
  const [open, setOpen] = useState(false);

  return (
    <>
      <button
        type="button"
        className="envelope-card"
        style={{
          borderColor: info.isAnniversary ? 'var(--accent)' : 'var(--border)',
          background: info.isAnniversary ? 'var(--accent-soft)' : 'var(--surface-soft)',
          cursor: info.isAnniversary ? 'pointer' : 'default',
          opacity: info.isAnniversary ? 1 : 0.9,
        }}
        onClick={() => {
          if (info.isAnniversary) setOpen(true);
        }}
        disabled={!info.isAnniversary}
      >
        <div
          className="wax-seal"
          style={{ background: info.isAnniversary ? '#b85d6e' : '#8a7a78' }}
        >
          {info.isAnniversary ? <Heart size={15} fill="currentColor" /> : <Lock size={14} />}
        </div>
        <div className="font-display" style={{ fontSize: 17 }}>
          Open on Nov 22 ({info.ordinalYears})
        </div>
        <div className="small muted" style={{ marginTop: 4 }}>
          {info.isAnniversary
            ? 'Rose seal unlocked today. Tap to read.'
            : `${info.daysSince} days since we matched · unlocks in ${info.daysUntil}d`}
        </div>
      </button>

      {open && (
        <div className="modal-backdrop is-center" onClick={() => setOpen(false)}>
          <div className="modal-card" onClick={(e) => e.stopPropagation()} role="dialog" aria-label="Anniversary letter">
            <div className="row-between" style={{ marginBottom: 14 }}>
              <div className="wax-seal" style={{ background: '#b85d6e', margin: 0 }}>
                <Heart size={15} fill="currentColor" />
              </div>
              <button type="button" className="btn btn-sm" onClick={() => setOpen(false)}>
                Fold back
              </button>
            </div>
            <h2 className="font-display" style={{ fontSize: 28, marginBottom: 12 }}>
              Happy {info.ordinalYears} anniversary, Sukriti
            </h2>
            <p style={{ fontSize: 16, lineHeight: 1.75, whiteSpace: 'pre-wrap' }}>
              {letterText}
            </p>
            <div className="small muted" style={{ marginTop: 18, fontStyle: 'italic' }}>
              {partnerSignoff && partnerSignoff !== 'To be confirmed'
                ? `Always yours, ${partnerSignoff}`
                : 'Since November 22, 2026'}
            </div>
          </div>
        </div>
      )}
    </>
  );
};

/* 5. Anniversary Banner Card shown on Today on Nov 22 (or preview) */
export const AnniversaryBannerCard: React.FC<{
  info: import('@/data/special-dates').MatchInfo;
  letterText: string;
  partnerSignoff: string;
  onReplayPetals: () => void;
}> = ({ info, letterText, partnerSignoff, onReplayPetals }) => {
  const [open, setOpen] = useState(false);

  return (
    <div
      className="card"
      style={{
        marginBottom: 18,
        background: 'linear-gradient(135deg, var(--accent-soft) 0%, var(--lavender-soft) 100%)',
        borderColor: 'color-mix(in srgb, var(--accent) 42%, var(--border))',
      }}
    >
      <div className="row-between" style={{ flexWrap: 'wrap', gap: 14 }}>
        <div>
          <span className="eyebrow" style={{ color: 'var(--accent)' }}>
            {info.isPreview ? 'Anniversary preview · Nov 22' : 'November 22 · Since 2026'}
          </span>
          <h2 className="card-title" style={{ fontSize: 25, marginTop: 4 }}>
            Happy {info.ordinalYears} anniversary
          </h2>
          <p className="card-sub">
            {info.daysSince} days of laughs, warm mugs, and favorite talks since November 22, 2026.
          </p>
        </div>
        <div className="row">
          <button type="button" className="btn btn-sm" onClick={onReplayPetals}>
            <Sparkles size={14} /> Celebrate
          </button>
          <button type="button" className="btn btn-primary btn-sm" onClick={() => setOpen(true)}>
            <Heart size={14} fill="currentColor" /> Open letter
          </button>
        </div>
      </div>

      {open && (
        <div className="modal-backdrop is-center" onClick={() => setOpen(false)}>
          <div className="modal-card" onClick={(e) => e.stopPropagation()} role="dialog" aria-label="Anniversary letter">
            <div className="row-between" style={{ marginBottom: 14 }}>
              <div className="wax-seal" style={{ background: '#b85d6e', margin: 0 }}>
                <Heart size={15} fill="currentColor" />
              </div>
              <button type="button" className="btn btn-sm" onClick={() => setOpen(false)}>
                Fold back
              </button>
            </div>
            <h2 className="font-display" style={{ fontSize: 28, marginBottom: 12 }}>
              Happy {info.ordinalYears} anniversary, Sukriti
            </h2>
            <p style={{ fontSize: 16, lineHeight: 1.75, whiteSpace: 'pre-wrap' }}>{letterText}</p>
            <div className="small muted" style={{ marginTop: 18, fontStyle: 'italic' }}>
              {partnerSignoff && partnerSignoff !== 'To be confirmed'
                ? `Always yours, ${partnerSignoff}`
                : 'Since November 22, 2026'}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

/* 3. Sealed Birthday Letter Preview Card for Journal Room (shows countdown all year!) */
export const SealedBirthdayLetterCard: React.FC<{
  info: BirthdayInfo;
  letterText: string;
  partnerSignoff: string;
}> = ({ info, letterText, partnerSignoff }) => {
  const [open, setOpen] = useState(false);

  return (
    <>
      <button
        type="button"
        className="envelope-card"
        style={{
          borderColor: info.isBirthday ? '#c98e41' : 'var(--border)',
          background: info.isBirthday ? 'var(--honey-soft)' : 'var(--surface-soft)',
          cursor: info.isBirthday ? 'pointer' : 'default',
          opacity: info.isBirthday ? 1 : 0.9,
        }}
        onClick={() => {
          if (info.isBirthday) setOpen(true);
        }}
        disabled={!info.isBirthday}
      >
        <div
          className="wax-seal"
          style={{ background: info.isBirthday ? '#c98e41' : '#8a7a78' }}
        >
          {info.isBirthday ? <Heart size={15} fill="currentColor" /> : <Lock size={14} />}
        </div>
        <div className="font-display" style={{ fontSize: 17 }}>
          Open on your {info.ordinalAge} birthday
        </div>
        <div className="small muted" style={{ marginTop: 4 }}>
          {info.isBirthday
            ? 'Golden seal unlocked today. Tap to read.'
            : `Sealed until August 19 · ${info.daysUntil} ${info.daysUntil === 1 ? 'day' : 'days'} left`}
        </div>
      </button>

      {open && (
        <div className="modal-backdrop is-center" onClick={() => setOpen(false)}>
          <div className="modal-card" onClick={(e) => e.stopPropagation()} role="dialog" aria-label="Birthday letter">
            <div className="row-between" style={{ marginBottom: 14 }}>
              <div className="wax-seal" style={{ background: '#c98e41', margin: 0 }}>
                <Heart size={15} fill="currentColor" />
              </div>
              <button type="button" className="btn btn-sm" onClick={() => setOpen(false)}>
                Fold back
              </button>
            </div>
            <h2 className="font-display" style={{ fontSize: 28, marginBottom: 12 }}>
              Happy {info.ordinalAge} birthday, Sukriti
            </h2>
            <p style={{ fontSize: 16, lineHeight: 1.75, whiteSpace: 'pre-wrap' }}>
              {letterText || DEFAULT_BIRTHDAY_LETTER}
            </p>
            <div className="small muted" style={{ marginTop: 18, fontStyle: 'italic' }}>
              {partnerSignoff && partnerSignoff !== 'To be confirmed'
                ? `Always yours, ${partnerSignoff}`
                : 'With all my love'}
            </div>
          </div>
        </div>
      )}
    </>
  );
};
