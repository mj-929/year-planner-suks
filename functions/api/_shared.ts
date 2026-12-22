export interface D1PreparedStatement {
  bind(...values: unknown[]): D1PreparedStatement;
  first<T = unknown>(): Promise<T | null>;
  all<T = unknown>(): Promise<{ results?: T[] }>;
  run(): Promise<{ success: boolean }>;
}

export interface D1Database {
  prepare(query: string): D1PreparedStatement;
}

export interface Env {
  DB?: D1Database;
  SYNC_PASSCODE?: string;
  TOKEN_SECRET?: string;
  VAULT_ID?: string;
}

const enc = new TextEncoder();

export function json(data: unknown, status = 200): Response {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store',
    },
  });
}

export function getVaultId(env: Env): string {
  const raw = (env.VAULT_ID || 'sukriti-2027').trim();
  return raw.replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 64) || 'sukriti-2027';
}

export function constantTimeEqual(a: string, b: string): boolean {
  const aBytes = enc.encode(a);
  const bBytes = enc.encode(b);
  if (aBytes.length !== bBytes.length) return false;
  let diff = 0;
  for (let i = 0; i < aBytes.length; i++) {
    diff |= aBytes[i] ^ bBytes[i];
  }
  return diff === 0;
}

async function sha256Hex(value: string): Promise<string> {
  const digest = await crypto.subtle.digest('SHA-256', enc.encode(value));
  return Array.from(new Uint8Array(digest))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

async function hmacSign(message: string, secret: string): Promise<string> {
  const key = await crypto.subtle.importKey(
    'raw',
    enc.encode(secret),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign']
  );
  const sig = await crypto.subtle.sign('HMAC', key, enc.encode(message));
  return Array.from(new Uint8Array(sig))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

export async function createSessionToken(env: Env): Promise<string> {
  const vault = getVaultId(env);
  const secret = env.TOKEN_SECRET || env.SYNC_PASSCODE || '';
  const issuedAt = Math.floor(Date.now() / 1000);
  const payload = `${vault}.${issuedAt}`;
  const sig = await hmacSign(payload, secret);
  return `${payload}.${sig}`;
}

export async function verifySessionToken(
  token: string,
  env: Env
): Promise<boolean> {
  if (!token || !env.SYNC_PASSCODE) return false;
  const parts = token.split('.');
  if (parts.length !== 3) return false;
  const [vault, issuedStr, sig] = parts;
  if (!vault || !issuedStr || !sig) return false;
  if (vault !== getVaultId(env)) return false;

  const issuedAt = Number(issuedStr);
  if (!Number.isFinite(issuedAt)) return false;
  // Valid for 180 days so her phone stays quietly synced
  const ageSec = Math.floor(Date.now() / 1000) - issuedAt;
  if (ageSec < -300 || ageSec > 60 * 60 * 24 * 180) return false;

  const secret = env.TOKEN_SECRET || env.SYNC_PASSCODE;
  const expected = await hmacSign(`${vault}.${issuedStr}`, secret);
  return constantTimeEqual(sig, expected);
}

export async function verifyPasscode(input: string, env: Env): Promise<boolean> {
  if (!env.SYNC_PASSCODE || !input) return false;
  const [a, b] = await Promise.all([
    sha256Hex(input.trim()),
    sha256Hex(env.SYNC_PASSCODE.trim()),
  ]);
  return constantTimeEqual(a, b);
}

export function extractBearer(request: Request): string {
  const auth = request.headers.get('Authorization') || '';
  if (auth.toLowerCase().startsWith('bearer ')) {
    return auth.slice(7).trim();
  }
  return '';
}

export function isConfigured(env: Env): boolean {
  return Boolean(env.DB && env.SYNC_PASSCODE);
}

/**
 * Merges two JSON objects section-by-section using per-section ISO timestamps
 * so edits to habits on phone and books on laptop never overwrite each other.
 */
export function mergeBySection(
  existingData: Record<string, unknown>,
  existingVersions: Record<string, string>,
  incomingData: Record<string, unknown>,
  incomingVersions: Record<string, string>
): {
  merged: Record<string, unknown>;
  versions: Record<string, string>;
  changedFromExisting: boolean;
} {
  const merged: Record<string, unknown> = { ...existingData };
  const versions: Record<string, string> = { ...existingVersions };
  let changedFromExisting = false;

  const keys = new Set([...Object.keys(existingData), ...Object.keys(incomingData)]);
  for (const key of keys) {
    if (!(key in incomingData)) continue;
    const inVer = incomingVersions[key] || '';
    const exVer = existingVersions[key] || '';
    if (!(key in existingData) || inVer >= exVer) {
      merged[key] = incomingData[key];
      versions[key] = inVer || new Date().toISOString();
      changedFromExisting = true;
    }
  }

  return { merged, versions, changedFromExisting };
}
