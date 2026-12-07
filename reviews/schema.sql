-- INNÉ reviews database (Cloudflare D1)
CREATE TABLE IF NOT EXISTS reviews (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  offer TEXT NOT NULL CHECK (offer IN ('guide','program','private')),
  rating INTEGER NOT NULL CHECK (rating BETWEEN 1 AND 5),
  body TEXT NOT NULL,
  lang TEXT NOT NULL DEFAULT 'en',
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending','published','rejected')),
  reply TEXT,
  reply_at TEXT,
  code TEXT,
  created_at TEXT NOT NULL,
  published_at TEXT
);
CREATE INDEX IF NOT EXISTS reviews_status ON reviews(status, published_at);
CREATE TABLE IF NOT EXISTS codes (
  code TEXT PRIMARY KEY,
  label TEXT,
  created_at TEXT NOT NULL,
  used_at TEXT,
  review_id INTEGER
);
CREATE TABLE IF NOT EXISTS settings (
  key TEXT PRIMARY KEY,
  value TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS attempts (
  ip TEXT PRIMARY KEY,
  count INTEGER NOT NULL,
  first_at INTEGER NOT NULL
);
CREATE TABLE IF NOT EXISTS app_clients (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  code TEXT NOT NULL UNIQUE,
  label TEXT,
  token TEXT UNIQUE,
  created_at TEXT NOT NULL,
  activated_at TEXT,
  revoked INTEGER NOT NULL DEFAULT 0,
  share INTEGER NOT NULL DEFAULT 0,
  consent_at TEXT,
  name TEXT,
  edition TEXT,
  data TEXT,
  synced_at TEXT,
  seen_at TEXT,
  push TEXT,
  tz TEXT,
  rem TEXT,
  rem_sent TEXT,
  ask_day TEXT,
  ask_n INTEGER,
  health TEXT
);
-- Coach Studio (created automatically by reviews/studio.js ensureStudio)
-- app_clients also gets: intake TEXT, intake_at TEXT, dossier TEXT
CREATE TABLE IF NOT EXISTS ex_custom (id TEXT PRIMARY KEY, data TEXT NOT NULL, updated_at TEXT NOT NULL);
CREATE TABLE IF NOT EXISTS programs (id TEXT PRIMARY KEY, name TEXT NOT NULL, client_id INTEGER, template INTEGER NOT NULL DEFAULT 0, status TEXT NOT NULL DEFAULT 'draft', version INTEGER NOT NULL DEFAULT 0, data TEXT NOT NULL, note TEXT, created_at TEXT NOT NULL, updated_at TEXT NOT NULL, approved_at TEXT, published_at TEXT);
CREATE TABLE IF NOT EXISTS program_versions (program_id TEXT NOT NULL, version INTEGER NOT NULL, client_id INTEGER, data TEXT NOT NULL, created_at TEXT NOT NULL, PRIMARY KEY (program_id, version));
CREATE TABLE IF NOT EXISTS workouts (id TEXT NOT NULL, client_id INTEGER NOT NULL, ts TEXT NOT NULL, program_id TEXT, pain INTEGER, data TEXT NOT NULL, PRIMARY KEY (client_id, id));
CREATE TABLE IF NOT EXISTS audit (id INTEGER PRIMARY KEY AUTOINCREMENT, ts TEXT NOT NULL, action TEXT NOT NULL, ref TEXT, detail TEXT);
