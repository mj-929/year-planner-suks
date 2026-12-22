import React, { useEffect, useState } from 'react';
import {
  Cloud,
  Download,
  Heart,
  History,
  Lock,
  RefreshCw,
  Upload,
  X,
} from 'lucide-react';
import {
  checkCloudAvailable,
  fetchSnapshot,
  getSyncToken,
  listSnapshots,
  pairWithPasscode,
  setSyncToken,
  type SnapshotSummary,
} from '@/lib/sync';
import type { PlannerState, SectionKey, SyncInfo } from '@/lib/types';

interface SettingsDrawerProps {
  open: boolean;
  initialTab?: 'general' | 'notes' | 'sync';
  state: PlannerState;
  syncInfo: SyncInfo;
  updateSection: <K extends SectionKey>(
    key: K,
    updater: (prev: PlannerState[K]) => PlannerState[K]
  ) => void;
  onClose: () => void;
  onImportState: (next: PlannerState) => void;
  onForceSync: () => Promise<void>;
  onResetSamples: () => void;
  onFreshStart: () => void;
  toast: (msg: string) => void;
}

export const SettingsDrawer: React.FC<SettingsDrawerProps> = ({
  open,
  initialTab = 'general',
  state,
  syncInfo,
  updateSection,
  onClose,
  onImportState,
  onForceSync,
  onResetSamples,
  onFreshStart,
  toast,
}) => {
  const [tab, setTab] = useState<'general' | 'notes' | 'sync'>(initialTab);
  const [cloudAvailable, setCloudAvailable] = useState<boolean | null>(null);
  const [passcode, setPasscode] = useState('');
  const [pairingMsg, setPairingMsg] = useState('');
  const [snapshots, setSnapshots] = useState<SnapshotSummary[]>([]);
  const [notesDraft, setNotesDraft] = useState('');
  const [confirmFresh, setConfirmFresh] = useState(false);

  useEffect(() => {
    setTab(initialTab);
  }, [initialTab, open]);

  useEffect(() => {
    if (!open) return;
    setNotesDraft(state.loveNotes.customMorningNotes.join('\n'));
    void checkCloudAvailable().then(setCloudAvailable);
    if (getSyncToken()) {
      void listSnapshots().then(setSnapshots);
    }
  }, [open, state.loveNotes.customMorningNotes]);

  if (!open) return null;

  const isPaired = Boolean(getSyncToken());

  const handleExport = () => {
    const blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `sukriti-2027-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    updateSection('profile', (p) => ({ ...p, lastBackupAt: new Date().toISOString() }));
    toast('Backup file saved.');
  };

  const handleImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result)) as PlannerState;
        if (parsed && parsed.profile && parsed.habits) {
          onImportState(parsed);
          toast('Backup restored.');
        } else {
          toast('That file did not look like a planner backup.');
        }
      } catch {
        toast('Could not read that JSON file.');
      }
    };
    reader.readAsText(file);
  };

  const handlePair = async (e: React.FormEvent) => {
    e.preventDefault();
    setPairingMsg('Checking passcode…');
    const res = await pairWithPasscode(passcode);
    if (!res.ok) {
      setPairingMsg(res.error || 'Could not pair.');
      return;
    }
    setPasscode('');
    setPairingMsg('Paired! Syncing now…');
    await onForceSync();
    const list = await listSnapshots();
    setSnapshots(list);
    setPairingMsg('Connected to Cloudflare D1 cloud sync.');
  };

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <aside className="drawer-panel" onClick={(e) => e.stopPropagation()} role="dialog" aria-label="Settings">
        <div className="row-between" style={{ marginBottom: 14 }}>
          <h2 className="font-display" style={{ fontSize: 24 }}>Settings</h2>
          <button type="button" className="btn btn-ghost btn-sm" onClick={onClose} aria-label="Close settings">
            <X size={18} />
          </button>
        </div>

        <div className="row" style={{ marginBottom: 18 }}>
          <button type="button" className={`pill-btn ${tab === 'general' ? 'is-accent' : ''}`} onClick={() => setTab('general')}>
            Preferences
          </button>
          <button type="button" className={`pill-btn ${tab === 'notes' ? 'is-accent' : ''}`} onClick={() => setTab('notes')}>
            <Heart size={13} /> Notes from me
          </button>
          <button type="button" className={`pill-btn ${tab === 'sync' ? 'is-accent' : ''}`} onClick={() => setTab('sync')}>
            <Cloud size={13} /> Cloud sync
          </button>
        </div>

        {tab === 'general' && (
          <div className="stack" style={{ gap: 14 }}>
            <label className="stack" style={{ gap: 4 }}>
              <span className="eyebrow">Greeting name</span>
              <input className="input" value={state.profile.name} onChange={(e) => updateSection('profile', (p) => ({ ...p, name: e.target.value }))} />
            </label>

            <label className="stack" style={{ gap: 4 }}>
              <span className="eyebrow">Your sign-off (morning notes &amp; letters)</span>
              <input className="input" placeholder="e.g. Mahesh" value={state.profile.partnerSignoff} onChange={(e) => updateSection('profile', (p) => ({ ...p, partnerSignoff: e.target.value }))} />
            </label>

            <div
              className="small muted"
              style={{
                padding: '10px 12px',
                borderRadius: 12,
                background: 'var(--surface-soft)',
                border: '1px solid var(--border)',
              }}
            >
              Sky and colors follow your real time of day automatically (dawn, morning, afternoon, golden hour, and candlelit night).
            </div>

            <div className="row">
              <label className="stack" style={{ flex: 1, gap: 4 }}>
                <span className="eyebrow">Water glasses</span>
                <input type="number" min={1} max={20} className="input" value={state.profile.waterGoal} onChange={(e) => updateSection('profile', (p) => ({ ...p, waterGoal: Math.max(1, Number(e.target.value)) }))} />
              </label>
              <label className="stack" style={{ flex: 1, gap: 4 }}>
                <span className="eyebrow">Step goal</span>
                <input type="number" min={1000} step={500} className="input" value={state.profile.stepGoal} onChange={(e) => updateSection('profile', (p) => ({ ...p, stepGoal: Math.max(500, Number(e.target.value)) }))} />
              </label>
            </div>

            <div className="row">
              <label className="stack" style={{ flex: 1, gap: 4 }}>
                <span className="eyebrow">Pages / day</span>
                <input type="number" min={1} className="input" value={state.profile.readingPagesGoal} onChange={(e) => updateSection('profile', (p) => ({ ...p, readingPagesGoal: Math.max(1, Number(e.target.value)) }))} />
              </label>
              <label className="stack" style={{ flex: 1, gap: 4 }}>
                <span className="eyebrow">Books in 2027</span>
                <input type="number" min={1} className="input" value={state.profile.readingBooksGoal} onChange={(e) => updateSection('profile', (p) => ({ ...p, readingBooksGoal: Math.max(1, Number(e.target.value)) }))} />
              </label>
            </div>

            <div style={{ paddingTop: 12, borderTop: '1px solid var(--border)' }} className="stack">
              <span className="eyebrow">Local backup safety net</span>
              <div className="row">
                <button type="button" className="btn btn-sm" onClick={handleExport}>
                  <Download size={14} /> Export JSON
                </button>
                <label className="btn btn-sm" style={{ cursor: 'pointer' }}>
                  <Upload size={14} /> Restore JSON
                  <input type="file" accept="application/json" onChange={handleImport} style={{ display: 'none' }} />
                </label>
              </div>
              {state.profile.lastBackupAt && (
                <span className="small muted">
                  Last exported: {new Date(state.profile.lastBackupAt).toLocaleDateString()}
                </span>
              )}
              <div className="row" style={{ marginTop: 6 }}>
                <button type="button" className="btn btn-sm" onClick={onResetSamples}>
                  Clear sample items
                </button>
                {!confirmFresh ? (
                  <button
                    type="button"
                    className="btn btn-ghost btn-sm"
                    style={{ color: 'var(--terracotta)' }}
                    onClick={() => setConfirmFresh(true)}
                  >
                    Start completely fresh…
                  </button>
                ) : (
                  <div className="stack" style={{ width: '100%', padding: 12, borderRadius: 12, background: 'var(--terracotta-soft)', border: '1px solid var(--terracotta)' }}>
                    <span className="small" style={{ color: 'var(--ink)' }}>
                      This clears all mock logs, sample events, goals, trips, dates, plants, books, expenses, vision cards, journal entries, focus sessions, and XP (syncs to D1 if paired). Your name, sign-off, custom morning notes, letters, and spin wheel stay safe.
                    </span>
                    <div className="row">
                      <button
                        type="button"
                        className="btn btn-primary btn-sm"
                        style={{ background: 'var(--terracotta)', borderColor: 'var(--terracotta)', color: '#fff' }}
                        onClick={() => {
                          onFreshStart();
                          setConfirmFresh(false);
                        }}
                      >
                        Yes, clear all mock data
                      </button>
                      <button type="button" className="btn btn-sm" onClick={() => setConfirmFresh(false)}>
                        Cancel
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {tab === 'notes' && (
          <div className="stack" style={{ gap: 14 }}>
            <p className="small muted" style={{ margin: 0 }}>
              Leave this blank to use all <strong>365 built-in daily love notes</strong> (a fresh one every morning by her local date). Or write your own lines below (one per line) to rotate through yours instead.
            </p>
            <textarea
              className="textarea"
              rows={8}
              value={notesDraft}
              onChange={(e) => setNotesDraft(e.target.value)}
              placeholder={'Good morning love. Coffee first.\nHope today feels soft.\nText me what made you smile.'}
            />
            <button
              type="button"
              className="btn btn-primary btn-sm"
              onClick={() => {
                const lines = notesDraft.split('\n').map((s) => s.trim()).filter(Boolean);
                updateSection('loveNotes', (prev) => ({ ...prev, customMorningNotes: lines }));
                toast(lines.length ? `Saved ${lines.length} morning notes.` : 'Reverted to 365 built-in notes.');
              }}
            >
              Save morning notes
            </button>

            <div style={{ paddingTop: 12, borderTop: '1px solid var(--border)' }} className="stack">
              <span className="eyebrow">Open when… letters</span>
              {state.loveNotes.letters.map((letter) => (
                <div key={letter.id} style={{ padding: 12, borderRadius: 14, background: 'var(--surface-soft)' }} className="stack">
                  <input
                    className="input"
                    value={letter.title}
                    onChange={(e) =>
                      updateSection('loveNotes', (prev) => ({
                        ...prev,
                        letters: prev.letters.map((l) =>
                          l.id === letter.id ? { ...l, title: e.target.value, isSample: false } : l
                        ),
                      }))
                    }
                  />
                  <textarea
                    className="textarea"
                    rows={3}
                    value={letter.body}
                    onChange={(e) =>
                      updateSection('loveNotes', (prev) => ({
                        ...prev,
                        letters: prev.letters.map((l) =>
                          l.id === letter.id ? { ...l, body: e.target.value, isSample: false } : l
                        ),
                      }))
                    }
                  />
                </div>
              ))}
            </div>
          </div>
        )}

        {tab === 'sync' && (
          <div className="stack" style={{ gap: 14 }}>
            <div style={{ padding: 14, borderRadius: 16, background: 'var(--surface-soft)', border: '1px solid var(--border)' }}>
              <div className="row-between">
                <strong style={{ fontSize: 14 }}>Cloudflare D1 Sync</strong>
                <span className="row small" style={{ gap: 6 }}>
                  <span className={`sync-dot ${syncInfo.status}`} />
                  {syncInfo.status === 'synced'
                    ? 'Synced'
                    : syncInfo.status === 'syncing'
                      ? 'Syncing…'
                      : syncInfo.status === 'offline'
                        ? 'Offline (saved locally)'
                        : syncInfo.status === 'local'
                          ? 'Local vault'
                          : 'Not paired'}
                </span>
              </div>
              <p className="small muted" style={{ margin: '6px 0 0' }}>
                Every edit always saves immediately to IndexedDB + localStorage on this device. Once paired on Cloudflare Pages with D1, her phone and laptop sync continuously and merge by section.
              </p>
              {syncInfo.lastSyncedAt && (
                <p className="small muted" style={{ margin: '6px 0 0' }}>
                  Last synced: {new Date(syncInfo.lastSyncedAt).toLocaleTimeString()} · Rev {syncInfo.revision}
                </p>
              )}
            </div>

            {cloudAvailable === false && (
              <div className="small muted" style={{ padding: 12, borderRadius: 12, background: 'var(--honey-soft)', color: 'var(--ink)' }}>
                Cloud sync endpoint is not active in this local preview yet. Follow <code>docs/CLOUDFLARE_SETUP.md</code> after deploying to Cloudflare Pages to turn on free D1 sync.
              </div>
            )}

            {isPaired ? (
              <div className="stack" style={{ gap: 10 }}>
                <div className="row">
                  <button type="button" className="btn btn-primary btn-sm" onClick={() => void onForceSync()}>
                    <RefreshCw size={14} /> Sync now
                  </button>
                  <button
                    type="button"
                    className="btn btn-sm"
                    onClick={() => {
                      setSyncToken('');
                      setSnapshots([]);
                      toast('Unpaired this device. Local data is still safe.');
                    }}
                  >
                    Disconnect
                  </button>
                </div>

                {snapshots.length > 0 && (
                  <div className="stack" style={{ marginTop: 8 }}>
                    <div className="row small" style={{ gap: 6 }}>
                      <History size={14} />
                      <span className="eyebrow">Safety snapshots in D1</span>
                    </div>
                    {snapshots.map((snap) => (
                      <div key={snap.id} className="row-between small" style={{ padding: '8px 10px', borderRadius: 10, background: 'var(--surface-soft)' }}>
                        <span>Rev {snap.revision} · {new Date(snap.created_at).toLocaleString()}</span>
                        <button
                          type="button"
                          className="btn btn-sm"
                          onClick={async () => {
                            const restored = await fetchSnapshot(snap.id);
                            if (restored) {
                              onImportState(restored);
                              toast(`Restored snapshot rev ${snap.revision}.`);
                            }
                          }}
                        >
                          Restore
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            ) : (
              <form onSubmit={handlePair} className="stack" style={{ gap: 10 }}>
                <label className="stack" style={{ gap: 4 }}>
                  <span className="eyebrow">Private sync passcode</span>
                  <div className="row">
                    <input
                      type="password"
                      className="input"
                      style={{ flex: 1 }}
                      placeholder="Enter SYNC_PASSCODE"
                      value={passcode}
                      onChange={(e) => setPasscode(e.target.value)}
                      required
                    />
                    <button type="submit" className="btn btn-primary btn-sm">
                      <Lock size={14} /> Pair
                    </button>
                  </div>
                </label>
                {pairingMsg && <span className="small muted">{pairingMsg}</span>}
              </form>
            )}
          </div>
        )}
      </aside>
    </div>
  );
};
