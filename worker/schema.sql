CREATE TABLE IF NOT EXISTS viewer_approvals (
  email TEXT PRIMARY KEY,
  school_approved_by TEXT,
  organiser_approved_by TEXT,
  updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE TABLE IF NOT EXISTS master_asset (
  id INTEGER PRIMARY KEY CHECK (id = 1),
  object_key TEXT NOT NULL,
  size_bytes INTEGER NOT NULL,
  etag TEXT,
  updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);
