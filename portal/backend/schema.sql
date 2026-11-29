-- Skema backend portal, tidak menyimpan data medis pasien.
PRAGMA foreign_keys = ON;
CREATE TABLE IF NOT EXISTS users (
  id TEXT PRIMARY KEY,
  username TEXT NOT NULL UNIQUE,
  display_name TEXT NOT NULL,
  role TEXT NOT NULL CHECK(role IN ('writer','program','editor','admin','complaint_public','complaint_staff','oversight')),
  password_salt TEXT NOT NULL,
  password_hash TEXT NOT NULL,
  active INTEGER NOT NULL DEFAULT 1,
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE TABLE IF NOT EXISTS articles (
  id TEXT PRIMARY KEY,
  slug TEXT UNIQUE,
  title TEXT NOT NULL,
  summary TEXT NOT NULL DEFAULT '',
  body TEXT NOT NULL,
  category TEXT NOT NULL DEFAULT 'Berita Puskesmas',
  village TEXT,
  event_date TEXT,
  author_id TEXT NOT NULL REFERENCES users(id),
  state TEXT NOT NULL DEFAULT 'draft' CHECK(state IN ('draft','review','published','rejected')),
  reviewer_id TEXT REFERENCES users(id),
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  published_at TEXT
);
CREATE INDEX IF NOT EXISTS idx_articles_public ON articles(state, published_at DESC);
CREATE TABLE IF NOT EXISTS ckg_events (
  id TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  village TEXT NOT NULL,
  event_date TEXT,
  target_count INTEGER CHECK(target_count>=0),
  checked_count INTEGER CHECK(checked_count>=0),
  followup_count INTEGER CHECK(followup_count>=0),
  summary TEXT NOT NULL DEFAULT '',
  state TEXT NOT NULL DEFAULT 'draft' CHECK(state IN ('draft','review','published','rejected')),
  created_by TEXT NOT NULL REFERENCES users(id),
  reviewed_by TEXT REFERENCES users(id),
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  published_at TEXT
);
CREATE INDEX IF NOT EXISTS idx_ckg_public ON ckg_events(state, village, event_date DESC);
CREATE TABLE IF NOT EXISTS media (
  id TEXT PRIMARY KEY,
  article_id TEXT NOT NULL REFERENCES articles(id),
  object_key TEXT NOT NULL UNIQUE,
  mime TEXT NOT NULL,
  bytes INTEGER NOT NULL CHECK(bytes>0),
  caption TEXT NOT NULL DEFAULT '',
  created_by TEXT NOT NULL REFERENCES users(id),
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE TABLE IF NOT EXISTS audit_log (
  id TEXT PRIMARY KEY,
  actor_id TEXT REFERENCES users(id),
  action TEXT NOT NULL,
  record_type TEXT NOT NULL,
  record_id TEXT NOT NULL,
  happened_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- Dua kanal pengaduan privat; tidak memiliki endpoint untuk pembacaan publik.
CREATE TABLE IF NOT EXISTS complaints (
 id TEXT PRIMARY KEY,
 ticket TEXT NOT NULL UNIQUE,
 kind TEXT NOT NULL CHECK(kind IN ('public','staff')),
 category TEXT NOT NULL,
 village TEXT,
 place TEXT,
 incident_date TEXT,
 description TEXT NOT NULL,
 anonymous_requested INTEGER NOT NULL DEFAULT 1,
 reporter_name TEXT,
 reporter_contact TEXT,
 routing TEXT NOT NULL CHECK(routing IN ('public','staff','oversight')),
 status TEXT NOT NULL DEFAULT 'diterima' CHECK(status IN ('diterima','ditinjau','ditindaklanjuti','selesai','ditutup')),
 created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
 updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX IF NOT EXISTS idx_complaints_inbox ON complaints(routing,created_at DESC);
