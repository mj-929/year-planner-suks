import type { PlannerState, SectionVersions } from './types';

const LS_STATE_KEY = 'sukriti_2027_state_v1';
const LS_VERSIONS_KEY = 'sukriti_2027_versions_v1';
const IDB_NAME = 'sukriti-2027-vault';
const IDB_STORE = 'vault';
const IDB_STATE_KEY = 'planner_state';
const IDB_VERSIONS_KEY = 'section_versions';

function openDB(): Promise<IDBDatabase | null> {
  if (typeof indexedDB === 'undefined') return Promise.resolve(null);
  return new Promise((resolve) => {
    try {
      const req = indexedDB.open(IDB_NAME, 1);
      req.onupgradeneeded = () => {
        const db = req.result;
        if (!db.objectStoreNames.contains(IDB_STORE)) {
          db.createObjectStore(IDB_STORE);
        }
      };
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => resolve(null);
    } catch {
      resolve(null);
    }
  });
}

async function idbGet<T>(key: string): Promise<T | null> {
  const db = await openDB();
  if (!db) return null;
  return new Promise((resolve) => {
    try {
      const tx = db.transaction(IDB_STORE, 'readonly');
      const req = tx.objectStore(IDB_STORE).get(key);
      req.onsuccess = () => resolve((req.result as T) ?? null);
      req.onerror = () => resolve(null);
    } catch {
      resolve(null);
    }
  });
}

async function idbSet<T>(key: string, value: T): Promise<void> {
  const db = await openDB();
  if (!db) return;
  return new Promise((resolve) => {
    try {
      const tx = db.transaction(IDB_STORE, 'readwrite');
      tx.objectStore(IDB_STORE).put(value, key);
      tx.oncomplete = () => resolve();
      tx.onerror = () => resolve();
    } catch {
      resolve();
    }
  });
}

/**
 * Ask the browser to mark storage persistent so mobile Safari / Chrome
 * avoid silently evicting Sukriti's planner data.
 */
export async function requestPersistentStorage(): Promise<boolean> {
  try {
    if (navigator.storage && typeof navigator.storage.persist === 'function') {
      const already = await navigator.storage.persisted();
      if (already) return true;
      return await navigator.storage.persist();
    }
  } catch {
    // ignore
  }
  return false;
}

export function loadFromLocalStorage(): {
  state: PlannerState | null;
  versions: SectionVersions;
} {
  try {
    const raw = localStorage.getItem(LS_STATE_KEY);
    const verRaw = localStorage.getItem(LS_VERSIONS_KEY);
    return {
      state: raw ? (JSON.parse(raw) as PlannerState) : null,
      versions: verRaw ? (JSON.parse(verRaw) as SectionVersions) : {},
    };
  } catch {
    return { state: null, versions: {} };
  }
}

export async function loadVault(): Promise<{
  state: PlannerState | null;
  versions: SectionVersions;
}> {
  // Prefer IndexedDB (higher quota, survives more gracefully on mobile), fall back to localStorage
  const [idbState, idbVersions] = await Promise.all([
    idbGet<PlannerState>(IDB_STATE_KEY),
    idbGet<SectionVersions>(IDB_VERSIONS_KEY),
  ]);
  if (idbState) {
    return {
      state: idbState,
      versions: idbVersions || {},
    };
  }
  return loadFromLocalStorage();
}

export function saveToVault(state: PlannerState, versions: SectionVersions): void {
  try {
    localStorage.setItem(LS_STATE_KEY, JSON.stringify(state));
    localStorage.setItem(LS_VERSIONS_KEY, JSON.stringify(versions));
  } catch {
    // Storage quota hit on localStorage (e.g. big vision image); IndexedDB still stores it
  }
  void idbSet(IDB_STATE_KEY, state);
  void idbSet(IDB_VERSIONS_KEY, versions);
}
