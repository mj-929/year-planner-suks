-- Cloudflare D1 schema for Sukriti's 2027 Planner
-- Free-tier SQLite persistence & cross-device sync

CREATE TABLE IF NOT EXISTS planner_state (
  id TEXT PRIMARY KEY,
  payload TEXT NOT NULL,
  section_versions TEXT NOT NULL DEFAULT '{}',
  revision INTEGER NOT NULL DEFAULT 1,
  updated_at TEXT NOT NULL,
  updated_by TEXT NOT NULL DEFAULT 'device'
);

CREATE TABLE IF NOT EXISTS planner_snapshots (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  vault_id TEXT NOT NULL,
  payload TEXT NOT NULL,
  revision INTEGER NOT NULL,
  note TEXT NOT NULL DEFAULT 'auto',
  created_at TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_snapshots_vault_created
  ON planner_snapshots (vault_id, created_at DESC);
