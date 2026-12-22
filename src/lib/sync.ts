import type { PlannerState, SectionKey, SectionVersions } from './types';

const LS_TOKEN_KEY = 'sukriti_2027_sync_token';
const LS_DEVICE_KEY = 'sukriti_2027_device_name';

export function getSyncToken(): string {
  try {
    return localStorage.getItem(LS_TOKEN_KEY) || '';
  } catch {
    return '';
  }
}

export function setSyncToken(token: string): void {
  try {
    if (token) localStorage.setItem(LS_TOKEN_KEY, token);
    else localStorage.removeItem(LS_TOKEN_KEY);
  } catch {
    // ignore
  }
}

export function getDeviceLabel(): string {
  try {
    const saved = localStorage.getItem(LS_DEVICE_KEY);
    if (saved) return saved;
    const isMobile = /iPhone|iPad|Android|Mobile/i.test(navigator.userAgent);
    const label = isMobile ? 'phone' : 'laptop';
    localStorage.setItem(LS_DEVICE_KEY, label);
    return label;
  } catch {
    return 'device';
  }
}

export async function checkCloudAvailable(): Promise<boolean> {
  try {
    const res = await fetch('/api/auth', { cache: 'no-store' });
    if (!res.ok) return false;
    const data = (await res.json()) as { configured?: boolean };
    return Boolean(data.configured);
  } catch {
    return false;
  }
}

export async function pairWithPasscode(passcode: string): Promise<{
  ok: boolean;
  token?: string;
  error?: string;
}> {
  try {
    const res = await fetch('/api/auth', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ passcode }),
    });
    const data = (await res.json()) as { ok?: boolean; token?: string; error?: string };
    if (!res.ok || !data.token) {
      return { ok: false, error: data.error || 'Could not verify passcode.' };
    }
    setSyncToken(data.token);
    return { ok: true, token: data.token };
  } catch {
    return { ok: false, error: 'Could not reach the sync server.' };
  }
}

export function mergeStates(
  local: PlannerState,
  localVersions: SectionVersions,
  remote: PlannerState,
  remoteVersions: SectionVersions
): { state: PlannerState; versions: SectionVersions; changed: boolean } {
  const next = { ...local } as Record<string, unknown>;
  const nextVersions: SectionVersions = { ...localVersions };
  let changed = false;

  const keys = Object.keys(remote) as Array<keyof PlannerState>;
  for (const key of keys) {
    if (key === 'schemaVersion') continue;
    const sKey = key as SectionKey;
    const rVer = remoteVersions[sKey] || '';
    const lVer = localVersions[sKey] || '';
    if (rVer && rVer > lVer) {
      next[key] = remote[key];
      nextVersions[sKey] = rVer;
      changed = true;
    }
  }

  return {
    state: next as unknown as PlannerState,
    versions: nextVersions,
    changed,
  };
}

export async function pullFromCloud(): Promise<{
  ok: boolean;
  empty?: boolean;
  unauthorized?: boolean;
  revision?: number;
  updatedAt?: string | null;
  data?: PlannerState;
  sectionVersions?: SectionVersions;
}> {
  const token = getSyncToken();
  if (!token) return { ok: false, unauthorized: true };
  try {
    const res = await fetch('/api/sync', {
      headers: { Authorization: `Bearer ${token}` },
      cache: 'no-store',
    });
    if (res.status === 401) return { ok: false, unauthorized: true };
    if (!res.ok) return { ok: false };
    const body = (await res.json()) as {
      empty?: boolean;
      revision?: number;
      updatedAt?: string | null;
      data?: PlannerState | null;
      sectionVersions?: SectionVersions;
    };
    return {
      ok: true,
      empty: body.empty,
      revision: body.revision || 0,
      updatedAt: body.updatedAt || null,
      data: body.data || undefined,
      sectionVersions: body.sectionVersions || {},
    };
  } catch {
    return { ok: false };
  }
}

export async function pushToCloud(
  state: PlannerState,
  versions: SectionVersions,
  options?: { keepalive?: boolean; note?: string }
): Promise<{
  ok: boolean;
  unauthorized?: boolean;
  revision?: number;
  updatedAt?: string;
  data?: PlannerState;
  sectionVersions?: SectionVersions;
}> {
  const token = getSyncToken();
  if (!token) return { ok: false, unauthorized: true };
  try {
    const res = await fetch('/api/sync', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      keepalive: Boolean(options?.keepalive),
      body: JSON.stringify({
        data: state,
        sectionVersions: versions,
        deviceName: getDeviceLabel(),
        note: options?.note,
      }),
    });
    if (res.status === 401) return { ok: false, unauthorized: true };
    if (!res.ok) return { ok: false };
    const body = (await res.json()) as {
      revision?: number;
      updatedAt?: string;
      data?: PlannerState;
      sectionVersions?: SectionVersions;
    };
    return {
      ok: true,
      revision: body.revision,
      updatedAt: body.updatedAt,
      data: body.data,
      sectionVersions: body.sectionVersions,
    };
  } catch {
    return { ok: false };
  }
}

export interface SnapshotSummary {
  id: number;
  revision: number;
  note: string;
  created_at: string;
}

export async function listSnapshots(): Promise<SnapshotSummary[]> {
  const token = getSyncToken();
  if (!token) return [];
  try {
    const res = await fetch('/api/snapshots', {
      headers: { Authorization: `Bearer ${token}` },
      cache: 'no-store',
    });
    if (!res.ok) return [];
    const data = (await res.json()) as { snapshots?: SnapshotSummary[] };
    return data.snapshots || [];
  } catch {
    return [];
  }
}

export async function fetchSnapshot(id: number): Promise<PlannerState | null> {
  const token = getSyncToken();
  if (!token) return null;
  try {
    const res = await fetch(`/api/snapshots?id=${encodeURIComponent(String(id))}`, {
      headers: { Authorization: `Bearer ${token}` },
      cache: 'no-store',
    });
    if (!res.ok) return null;
    const data = (await res.json()) as { data?: PlannerState };
    return data.data || null;
  } catch {
    return null;
  }
}
