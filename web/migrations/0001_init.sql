-- Full schema. Safe to run on a database that already holds the imported data:
-- existing tables are left alone and only missing indexes are added.
CREATE TABLE IF NOT EXISTS posts (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  title TEXT NOT NULL,
  link TEXT NOT NULL UNIQUE,
  source TEXT,
  category TEXT,
  teaser TEXT,
  summary TEXT,
  content TEXT,
  image_url TEXT,
  published_at TEXT,
  scraped_at TEXT,
  updated_at TEXT,
  clicks INTEGER DEFAULT 0,
  good_vibes INTEGER DEFAULT 1
);

CREATE TABLE IF NOT EXISTS featured_slots (
  slot_id TEXT PRIMARY KEY,
  label TEXT,
  post_id INTEGER,
  locked_until TEXT,
  updated_at TEXT,
  manual_override INTEGER DEFAULT 0,
  admin_choice INTEGER DEFAULT 0
);

CREATE TABLE IF NOT EXISTS blog_drafts (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  post_id INTEGER,
  title TEXT NOT NULL DEFAULT '',
  teaser TEXT NOT NULL DEFAULT '',
  content_html TEXT NOT NULL DEFAULT '',
  cover_url TEXT NOT NULL DEFAULT '',
  author TEXT NOT NULL DEFAULT '',
  review_status TEXT NOT NULL DEFAULT 'none',
  review_json TEXT,
  review_error TEXT,
  review_requested_at TEXT,
  review_started_at TEXT,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);
CREATE UNIQUE INDEX IF NOT EXISTS blog_drafts_post_id ON blog_drafts(post_id) WHERE post_id IS NOT NULL;

CREATE TABLE IF NOT EXISTS user_category_prefs (
  user_id TEXT NOT NULL,
  category TEXT NOT NULL,
  picked INTEGER NOT NULL DEFAULT 0,
  weight REAL NOT NULL DEFAULT 1.0,
  updated_at TEXT NOT NULL,
  PRIMARY KEY (user_id, category)
);

CREATE TABLE IF NOT EXISTS user_clicks (
  user_id TEXT NOT NULL,
  post_id INTEGER NOT NULL,
  category TEXT NOT NULL,
  clicked_at TEXT NOT NULL,
  PRIMARY KEY (user_id, post_id, clicked_at)
);
CREATE INDEX IF NOT EXISTS idx_user_clicks_user_time ON user_clicks (user_id, clicked_at);

CREATE TABLE IF NOT EXISTS user_saved_posts (
  user_id TEXT NOT NULL,
  post_id INTEGER NOT NULL,
  saved_at TEXT NOT NULL,
  PRIMARY KEY (user_id, post_id)
);

-- Every feed sorts by scraped_at. Without these, each page view reads the whole posts
-- table, which is what used up the Turso read quota in December 2026.
CREATE INDEX IF NOT EXISTS idx_posts_scraped ON posts (scraped_at);
CREATE INDEX IF NOT EXISTS idx_posts_vibes_scraped ON posts (good_vibes, scraped_at);
CREATE INDEX IF NOT EXISTS idx_posts_category_scraped ON posts (category, scraped_at);
CREATE INDEX IF NOT EXISTS idx_posts_category_vibes_scraped ON posts (category, good_vibes, scraped_at);
