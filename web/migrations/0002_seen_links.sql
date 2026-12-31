-- Links the curator rejected, so the scraper does not send them to Claude again on every run.
-- The scraper also creates this table itself (ensure_seen_links_table).
CREATE TABLE IF NOT EXISTS seen_links (link TEXT PRIMARY KEY, seen_at TEXT NOT NULL) WITHOUT ROWID;
CREATE INDEX IF NOT EXISTS idx_seen_links_seen_at ON seen_links (seen_at);
