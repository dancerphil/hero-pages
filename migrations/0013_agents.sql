CREATE TABLE stock (
  ts_code TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  cnspell TEXT
);

CREATE TABLE scene (
  uuid TEXT PRIMARY KEY,
  user_id INTEGER NOT NULL REFERENCES user(id) ON DELETE CASCADE,
  scene TEXT NOT NULL,
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);
