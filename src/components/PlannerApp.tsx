import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  BookOpen,
  CalendarHeart,
  Coffee,
  Compass,
  Feather,
  Heart,
  Settings,
  Sunrise,
  Wallet,
} from 'lucide-react';
import { createInitialState } from '@/data/defaults';
import { getBirthdayInfo } from '@/data/birthday';
import { getMatchInfo } from '@/data/special-dates';
import {
  DEFAULT_LOCATION,
  fetchCityWeather,
  fetchVisitorLocation,
  getCityIndiaTimeWhisper,
  resolveLocalSky,
  type CityWeather,
  type VisitorLocation,
} from '@/lib/sheffield';
import { parseQuickCapture } from '@/lib/nlp';
import {
  loadFromLocalStorage,
  loadVault,
  requestPersistentStorage,
  saveToVault,
} from '@/lib/storage';
import {
  checkCloudAvailable,
  getSyncToken,
  mergeStates,
  pullFromCloud,
  pushToCloud,
} from '@/lib/sync';
import {
  daysBetweenISO,
  resolveTheme,
  todayISO,
} from '@/lib/timeOfDay';
import type {
  PlannerState,
  RoomId,
  SectionKey,
  SectionVersions,
  SyncInfo,
} from '@/lib/types';
import { SkyHero } from './SkyHero';
import { SettingsDrawer } from './SettingsDrawer';
import { BirthdayPetalShower } from './BirthdayExperience';
import { TodayRoom } from './rooms/TodayRoom';
import { PlansRoom } from './rooms/PlansRoom';
import { WellbeingRoom } from './rooms/WellbeingRoom';
import { PeopleRoom } from './rooms/PeopleRoom';
import { LibraryRoom } from './rooms/LibraryRoom';
import { MoneyRoom } from './rooms/MoneyRoom';
import { JournalRoom } from './rooms/JournalRoom';

const ROOMS: Array<{ id: RoomId; label: string; icon: React.ReactNode }> = [
  { id: 'today', label: 'Today', icon: <Coffee size={17} /> },
  { id: 'plans', label: 'Plans', icon: <Compass size={17} /> },
  { id: 'wellbeing', label: 'Wellbeing', icon: <Heart size={17} /> },
  { id: 'people', label: 'Dates', icon: <CalendarHeart size={17} /> },
  { id: 'library', label: 'Library', icon: <BookOpen size={17} /> },
  { id: 'money', label: 'Money', icon: <Wallet size={17} /> },
  { id: 'journal', label: 'Journal', icon: <Feather size={17} /> },
];

const SKY_LABELS: Record<string, string> = {
  dawn: 'Dawn',
  morning: 'Morning',
  afternoon: 'Afternoon',
  sunset: 'Golden hour',
  night: 'Night',
};

export const PlannerApp: React.FC = () => {
  const [state, setState] = useState<PlannerState>(() => createInitialState());
  const [versions, setVersions] = useState<SectionVersions>({});
  const [hydrated, setHydrated] = useState(false);
  const [activeRoom, setActiveRoom] = useState<RoomId>('today');
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [settingsTab, setSettingsTab] = useState<'general' | 'notes' | 'sync'>('general');
  const [toastMsg, setToastMsg] = useState<string | null>(null);
  const [clockTick, setClockTick] = useState(() => new Date());
  const [location, setLocation] = useState<VisitorLocation>(DEFAULT_LOCATION);
  const [weather, setWeather] = useState<CityWeather | null>(null);
  const [petalBurstKey, setPetalBurstKey] = useState<number>(0);
  const [showPetals, setShowPetals] = useState(false);
  const [syncInfo, setSyncInfo] = useState<SyncInfo>({
    status: 'local',
    lastSyncedAt: null,
    revision: 0,
  });

  const stateRef = useRef(state);
  const versionsRef = useRef(versions);
  const pushTimerRef = useRef<number | null>(null);
  const toastTimerRef = useRef<number | null>(null);
  const dirtyRef = useRef(false);

  stateRef.current = state;
  versionsRef.current = versions;

  const toast = useCallback((msg: string) => {
    setToastMsg(msg);
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => setToastMsg(null), 2600);
  }, []);

  // Load vault immediately (localStorage synchronously on mount, then IndexedDB upgrade)
  useEffect(() => {
    const syncLoaded = loadFromLocalStorage();
    if (syncLoaded.state) {
      setState(syncLoaded.state);
      setVersions(syncLoaded.versions);
    }
    setHydrated(true);

    void requestPersistentStorage();
    void loadVault().then((vault) => {
      if (vault.state) {
        setState(vault.state);
        setVersions(vault.versions);
      }
    });

    // Register service worker for offline PWA support
    if ('serviceWorker' in navigator && window.location.protocol.startsWith('http')) {
      navigator.serviceWorker.register('/sw.js').catch(() => {});
    }
  }, []);

  // Keep the page automatically aligned with the real time of day
  useEffect(() => {
    const updateClock = () => setClockTick(new Date());
    const timer = window.setInterval(updateClock, 60_000);
    const onVis = () => {
      if (!document.hidden) updateClock();
    };
    document.addEventListener('visibilitychange', onVis);
    return () => {
      window.clearInterval(timer);
      document.removeEventListener('visibilitychange', onVis);
    };
  }, []);

  // Detect approximate city from Cloudflare edge (/api/location), default to Sheffield, UK,
  // then lazily load live weather for that exact city every 30 min.
  useEffect(() => {
    let active = true;
    let currentLoc = DEFAULT_LOCATION;
    const refreshEnv = async () => {
      const loc = await fetchVisitorLocation();
      if (!active) return;
      currentLoc = loc;
      setLocation(loc);
      const w = await fetchCityWeather(loc);
      if (active && w) setWeather(w);
    };
    void refreshEnv();
    const timer = window.setInterval(() => {
      void fetchCityWeather(currentLoc).then((w) => {
        if (active && w) setWeather(w);
      });
    }, 30 * 60_000);
    return () => {
      active = false;
      window.clearInterval(timer);
    };
  }, []);

  const sky = useMemo(() => resolveLocalSky(clockTick, location), [clockTick, location]);
  const theme = useMemo(() => resolveTheme('auto', sky), [sky]);
  const timeWhisper = useMemo(
    () => getCityIndiaTimeWhisper(clockTick, location),
    [clockTick, location]
  );
  const birthdayInfo = useMemo(() => getBirthdayInfo(clockTick, false), [clockTick]);
  const matchInfo = useMemo(() => getMatchInfo(clockTick, false), [clockTick]);

  // Remove any previously auto-pinned surprise countdown cards so dates stay a surprise
  useEffect(() => {
    if (!hydrated) return;
    if (state.dates.some((d) => d.id === 'dt-sukriti-bday' || d.id === 'dt-match-anniv')) {
      setState((prev) => ({
        ...prev,
        dates: prev.dates.filter(
          (d) => d.id !== 'dt-sukriti-bday' && d.id !== 'dt-match-anniv'
        ),
      }));
    }
  }, [hydrated, state.dates]);

  const triggerPetals = useCallback(() => {
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return;
    setPetalBurstKey((k) => k + 1);
    setShowPetals(true);
    window.setTimeout(() => setShowPetals(false), 7600);
  }, []);

  // Gentle automatic petal shower once on her real birthday or match anniversary visit
  useEffect(() => {
    if (!hydrated) return;
    if (birthdayInfo.isBirthday && !birthdayInfo.isPreview) {
      const key = `sukriti_bday_petals_${birthdayInfo.year}`;
      try {
        if (!localStorage.getItem(key)) {
          localStorage.setItem(key, '1');
          triggerPetals();
        }
      } catch {}
    } else if (matchInfo.isAnniversary && !matchInfo.isPreview) {
      const key = `sukriti_anniv_petals_${matchInfo.year}`;
      try {
        if (!localStorage.getItem(key)) {
          localStorage.setItem(key, '1');
          triggerPetals();
        }
      } catch {}
    }
  }, [
    hydrated,
    birthdayInfo.isBirthday,
    birthdayInfo.isPreview,
    birthdayInfo.year,
    matchInfo.isAnniversary,
    matchInfo.isPreview,
    matchInfo.year,
    triggerPetals,
  ]);

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    document.documentElement.dataset.sky = sky;
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) {
      meta.setAttribute('content', theme === 'dark' ? '#16101B' : '#FAF6F0');
    }
  }, [theme, sky]);

  // Continuous Cloudflare D1 sync engine
  const performPull = useCallback(async () => {
    if (!navigator.onLine) {
      setSyncInfo((p) => ({ ...p, status: getSyncToken() ? 'offline' : 'local' }));
      return;
    }
    if (!getSyncToken()) {
      const avail = await checkCloudAvailable();
      setSyncInfo((p) => ({ ...p, status: avail ? 'unpaired' : 'local' }));
      return;
    }
    const res = await pullFromCloud();
    if (res.unauthorized) {
      setSyncInfo((p) => ({ ...p, status: 'unpaired' }));
      return;
    }
    if (!res.ok) {
      setSyncInfo((p) => ({ ...p, status: 'error' }));
      return;
    }
    if (res.empty) {
      const pushed = await pushToCloud(stateRef.current, versionsRef.current, { note: 'initial' });
      if (pushed.ok) {
        setSyncInfo({
          status: 'synced',
          lastSyncedAt: pushed.updatedAt || new Date().toISOString(),
          revision: pushed.revision || 1,
        });
      }
      return;
    }
    if (res.data && res.sectionVersions) {
      const merged = mergeStates(
        stateRef.current,
        versionsRef.current,
        res.data,
        res.sectionVersions
      );
      if (merged.changed) {
        setState(merged.state);
        setVersions(merged.versions);
        saveToVault(merged.state, merged.versions);
      }
      setSyncInfo({
        status: 'synced',
        lastSyncedAt: res.updatedAt || new Date().toISOString(),
        revision: res.revision || 0,
      });
    }
  }, []);

  const performPush = useCallback(async (keepalive = false) => {
    if (!getSyncToken()) return;
    if (!navigator.onLine) {
      setSyncInfo((p) => ({ ...p, status: 'offline' }));
      return;
    }
    setSyncInfo((p) => ({ ...p, status: 'syncing' }));
    const res = await pushToCloud(stateRef.current, versionsRef.current, { keepalive });
    if (res.ok) {
      dirtyRef.current = false;
      if (res.data && res.sectionVersions) {
        const merged = mergeStates(
          stateRef.current,
          versionsRef.current,
          res.data,
          res.sectionVersions
        );
        if (merged.changed) {
          setState(merged.state);
          setVersions(merged.versions);
          saveToVault(merged.state, merged.versions);
        }
      }
      setSyncInfo({
        status: 'synced',
        lastSyncedAt: res.updatedAt || new Date().toISOString(),
        revision: res.revision || 0,
      });
    } else if (res.unauthorized) {
      setSyncInfo((p) => ({ ...p, status: 'unpaired' }));
    } else {
      setSyncInfo((p) => ({ ...p, status: 'error' }));
    }
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    void performPull();

    const interval = window.setInterval(() => {
      if (!document.hidden && getSyncToken()) {
        if (dirtyRef.current) void performPush();
        else void performPull();
      }
    }, 30_000);

    const onVisibility = () => {
      if (document.hidden && dirtyRef.current && getSyncToken()) {
        void performPush(true);
      } else if (!document.hidden && getSyncToken()) {
        void performPull();
      }
    };
    const onOnline = () => {
      if (dirtyRef.current) void performPush();
      else void performPull();
    };
    const onFocus = () => {
      if (getSyncToken() && !dirtyRef.current) void performPull();
    };

    document.addEventListener('visibilitychange', onVisibility);
    window.addEventListener('online', onOnline);
    window.addEventListener('focus', onFocus);
    window.addEventListener('pagehide', onVisibility);

    return () => {
      window.clearInterval(interval);
      document.removeEventListener('visibilitychange', onVisibility);
      window.removeEventListener('online', onOnline);
      window.removeEventListener('focus', onFocus);
      window.removeEventListener('pagehide', onVisibility);
    };
  }, [hydrated, performPull, performPush]);

  const schedulePush = useCallback(() => {
    dirtyRef.current = true;
    if (!getSyncToken()) return;
    if (pushTimerRef.current) window.clearTimeout(pushTimerRef.current);
    pushTimerRef.current = window.setTimeout(() => {
      void performPush();
    }, 1200);
  }, [performPush]);

  const updateSection = useCallback(
    <K extends SectionKey>(key: K, updater: (prev: PlannerState[K]) => PlannerState[K]) => {
      const nowIso = new Date().toISOString();
      setState((prev) => {
        const nextVal = updater(prev[key]);
        const nextState = { ...prev, [key]: nextVal };
        const nextVersions = { ...versionsRef.current, [key]: nowIso };
        versionsRef.current = nextVersions;
        setVersions(nextVersions);
        saveToVault(nextState, nextVersions);
        return nextState;
      });
      schedulePush();
    },
    [schedulePush]
  );

  // Natural-language quick capture dispatcher
  const handleQuickCapture = useCallback(
    (input: string) => {
      const parsed = parseQuickCapture(input);
      if (parsed.kind === 'trip') {
        updateSection('trips', (prev) => [
          {
            id: `tr-${Date.now()}`,
            destination: parsed.title.replace(/\btrip\b/i, '').trim() || parsed.title,
            note: 'Added from quick capture',
            startDate: parsed.date || '2027-06-15',
            theme: 'coast',
            packing: [{ id: `pk-${Date.now()}`, text: 'Essentials', packed: false }],
          },
          ...prev,
        ]);
        toast(`Created trip postcard: ${parsed.title}`);
        setActiveRoom('plans');
      } else if (parsed.kind === 'birthday' || parsed.kind === 'anniversary') {
        const dt = parsed.date ? new Date(parsed.date + 'T00:00:00') : new Date();
        updateSection('dates', (prev) => [
          ...prev,
          {
            id: `dt-${Date.now()}`,
            title: parsed.title,
            person: parsed.title,
            kind: parsed.kind === 'anniversary' ? 'anniversary' : 'birthday',
            month: parsed.month || dt.getMonth() + 1,
            day: parsed.day || dt.getDate(),
            candleLit: true,
          },
        ]);
        toast(`Added ${parsed.kind} cake for ${parsed.title}`);
        setActiveRoom('people');
      } else if (parsed.kind === 'book') {
        updateSection('books', (prev) => [
          {
            id: `bk-${Date.now()}`,
            title: parsed.title,
            author: 'Author',
            totalPages: 280,
            currentPage: 0,
            status: 'reading',
            spineColor: '#7b9b8c',
            textColor: '#fbf7f0',
          },
          ...prev,
        ]);
        toast(`Placed "${parsed.title}" on your shelf.`);
        setActiveRoom('library');
      } else {
        updateSection('events', (prev) => [
          ...prev,
          {
            id: `ev-${Date.now()}`,
            title: parsed.title,
            date: parsed.date || todayISO(),
            time: parsed.time,
            category: 'task',
            done: false,
            recurringDays: parsed.recurringDays,
          },
        ]);
        toast(`Saved: ${parsed.summary}`);
      }
    },
    [toast, updateSection]
  );

  const handleImportState = useCallback(
    (next: PlannerState) => {
      const nowIso = new Date().toISOString();
      const nextVers: SectionVersions = {};
      (Object.keys(next) as Array<keyof PlannerState>).forEach((k) => {
        if (k !== 'schemaVersion') nextVers[k as SectionKey] = nowIso;
      });
      setState(next);
      setVersions(nextVers);
      saveToVault(next, nextVers);
      schedulePush();
    },
    [schedulePush]
  );

  const handleResetSamples = useCallback(() => {
    const nowIso = new Date().toISOString();
    setState((prev) => {
      const cleaned: PlannerState = {
        ...prev,
        events: prev.events.filter((ev) => !ev.title.toLowerCase().includes('(sample)')),
        goals: prev.goals.filter((g) => !g.isSample),
        trips: prev.trips.filter((t) => !t.isSample),
        dates: prev.dates.filter((d) => d.isPermanent || !d.isSample),
        plants: prev.plants.filter((p) => !p.isSample),
        books: prev.books.filter((b) => !b.isSample),
        money: prev.money.filter((m) => !m.isSample),
        vision: { ...prev.vision, cards: prev.vision.cards.filter((c) => !c.isSample) },
      };
      const nextVers: SectionVersions = {
        ...versionsRef.current,
        events: nowIso,
        goals: nowIso,
        trips: nowIso,
        dates: nowIso,
        plants: nowIso,
        books: nowIso,
        money: nowIso,
        vision: nowIso,
      };
      versionsRef.current = nextVers;
      setVersions(nextVers);
      saveToVault(cleaned, nextVers);
      return cleaned;
    });
    schedulePush();
    toast('Starter sample items cleared.');
  }, [schedulePush, toast]);

  const handleFreshStart = useCallback(() => {
    const nowIso = new Date().toISOString();
    setState((prev) => {
      const fresh: PlannerState = {
        ...prev,
        profile: { ...prev.profile, forestXp: 0 },
        habits: prev.habits.map((h) => ({ ...h, doneDates: [] })),
        supplements: prev.supplements.map((s) => ({ ...s, doneDates: [] })),
        gentleCounter: { ...prev.gentleCounter, dates: [] },
        water: { glassMl: prev.water.glassMl, logsByDate: {} },
        coffee: { logsByDate: {} },
        steps: { logsByDate: {} },
        sleep: { logsByDate: {} },
        readingLog: { pagesByDate: {} },
        events: [],
        goals: [],
        trips: [],
        dates: [],
        plants: [],
        books: [],
        money: [],
        journal: {},
        focus: [],
        activityLog: {},
        wheel: { ...prev.wheel, lastResult: null },
        vision: { mantra: '2027: calm, soft, warm, mine.', cards: [] },
      };
      const nextVers: SectionVersions = {
        ...versionsRef.current,
        profile: nowIso,
        habits: nowIso,
        supplements: nowIso,
        gentleCounter: nowIso,
        water: nowIso,
        coffee: nowIso,
        steps: nowIso,
        sleep: nowIso,
        readingLog: nowIso,
        events: nowIso,
        goals: nowIso,
        trips: nowIso,
        dates: nowIso,
        plants: nowIso,
        books: nowIso,
        money: nowIso,
        journal: nowIso,
        focus: nowIso,
        activityLog: nowIso,
        wheel: nowIso,
        vision: nowIso,
      };
      versionsRef.current = nextVers;
      setVersions(nextVers);
      saveToVault(fresh, nextVers);
      return fresh;
    });
    schedulePush();
    toast('All mock data cleared. Fresh canvas ready for 2027!');
  }, [schedulePush, toast]);

  const daysToEnd2027 = daysBetweenISO(todayISO(), '2027-12-31');
  const daysLeftLabel =
    daysToEnd2027 > 365
      ? `${daysBetweenISO(todayISO(), '2027-01-01')} days to 2027`
      : daysToEnd2027 >= 0
        ? `${daysToEnd2027} days left in 2027`
        : '2027 archive';

  return (
    <div className="app-shell">
      {/* Desktop Side Rail */}
      <aside className="side-rail" aria-label="Rooms navigation">
        <div className="brand-mark">
          <div className="brand-cup">
            <Coffee size={18} />
          </div>
          <div>
            <div className="brand-title">{state.profile.name}</div>
            <div className="brand-sub">First Pour · 2027</div>
          </div>
        </div>

        <nav className="rail-nav">
          {ROOMS.map((room) => (
            <button
              key={room.id}
              type="button"
              className={`rail-btn ${activeRoom === room.id ? 'is-active' : ''}`}
              onClick={() => setActiveRoom(room.id)}
            >
              {room.icon}
              <span>{room.label}</span>
            </button>
          ))}
        </nav>

        <div className="rail-footer">
          <button
            type="button"
            className="rail-btn"
            onClick={() => {
              setSettingsTab('sync');
              setSettingsOpen(true);
            }}
          >
            <span className={`sync-dot ${syncInfo.status}`} />
            <span style={{ fontSize: 13 }}>
              {syncInfo.status === 'synced'
                ? 'Cloud synced'
                : syncInfo.status === 'syncing'
                  ? 'Syncing…'
                  : syncInfo.status === 'unpaired'
                    ? 'Pair cloud sync'
                    : 'Local vault'}
            </span>
          </button>
          <button
            type="button"
            className="rail-btn"
            onClick={() => {
              setSettingsTab('general');
              setSettingsOpen(true);
            }}
          >
            <Settings size={17} />
            <span>Settings</span>
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="main-area">
        <div className="top-bar">
          <div className="top-bar-left">
            <span className="pill-btn" style={{ cursor: 'default' }} aria-label={`Current sky mood in ${location.city}: ${SKY_LABELS[sky] || sky}`}>
              <Sunrise size={14} />
              <span>{SKY_LABELS[sky] || sky}</span>
            </span>
            <span className="pill-btn time-whisper-pill" style={{ cursor: 'default', opacity: 0.88 }} title="Sheffield (GMT/BST) and India (IST) right now">
              <span>{timeWhisper}</span>
            </span>
          </div>
          <div className="top-bar-right">
            <button
              type="button"
              className="pill-btn"
              onClick={() => {
                setSettingsTab('sync');
                setSettingsOpen(true);
              }}
            >
              <span className={`sync-dot ${syncInfo.status}`} />
              <span>
                {syncInfo.status === 'synced'
                  ? 'Synced'
                  : syncInfo.status === 'syncing'
                    ? 'Syncing…'
                    : 'Local'}
              </span>
            </button>
            <button
              type="button"
              className="pill-btn"
              onClick={() => {
                setSettingsTab('general');
                setSettingsOpen(true);
              }}
              aria-label="Open settings"
            >
              <Settings size={14} />
            </button>
          </div>
        </div>

        <SkyHero
          name={state.profile.name}
          partnerSignoff={state.profile.partnerSignoff}
          customMorningNotes={state.loveNotes.customMorningNotes}
          now={clockTick}
          sky={sky}
          theme={theme}
          activeRoom={activeRoom}
          daysLeftLabel={daysLeftLabel}
          birthdayInfo={birthdayInfo}
          matchInfo={matchInfo}
          weather={weather}
          onEditNote={() => {
            setSettingsTab('notes');
            setSettingsOpen(true);
          }}
        />

        {activeRoom === 'today' && (
          <TodayRoom
            state={state}
            birthdayInfo={birthdayInfo}
            matchInfo={matchInfo}
            updateSection={updateSection}
            onCapture={handleQuickCapture}
            onOpenRoom={(r) => setActiveRoom(r)}
            onReplayPetals={triggerPetals}
            toast={toast}
          />
        )}
        {activeRoom === 'plans' && (
          <PlansRoom state={state} updateSection={updateSection} toast={toast} />
        )}
        {activeRoom === 'wellbeing' && (
          <WellbeingRoom state={state} updateSection={updateSection} toast={toast} />
        )}
        {activeRoom === 'people' && (
          <PeopleRoom state={state} updateSection={updateSection} toast={toast} />
        )}
        {activeRoom === 'library' && (
          <LibraryRoom state={state} updateSection={updateSection} toast={toast} />
        )}
        {activeRoom === 'money' && (
          <MoneyRoom state={state} updateSection={updateSection} toast={toast} />
        )}
        {activeRoom === 'journal' && (
          <JournalRoom
            state={state}
            birthdayInfo={birthdayInfo}
            matchInfo={matchInfo}
            updateSection={updateSection}
            toast={toast}
          />
        )}
      </main>

      {/* Mobile Bottom Dock */}
      <nav className="mobile-dock" aria-label="Mobile rooms">
        {ROOMS.map((room) => (
          <button
            key={room.id}
            type="button"
            className={`dock-btn ${activeRoom === room.id ? 'is-active' : ''}`}
            onClick={() => setActiveRoom(room.id)}
          >
            {room.icon}
            <span>{room.label}</span>
          </button>
        ))}
      </nav>

      <SettingsDrawer
        open={settingsOpen}
        initialTab={settingsTab}
        state={state}
        syncInfo={syncInfo}
        updateSection={updateSection}
        onClose={() => setSettingsOpen(false)}
        onImportState={handleImportState}
        onForceSync={() => performPush()}
        onResetSamples={handleResetSamples}
        onFreshStart={handleFreshStart}
        toast={toast}
      />

      <BirthdayPetalShower key={petalBurstKey} active={showPetals} />

      {toastMsg && (
        <div className="toast" role="status" aria-live="polite">
          {toastMsg}
        </div>
      )}
    </div>
  );
};
