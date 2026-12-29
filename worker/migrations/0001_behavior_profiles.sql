CREATE TABLE behavior_profiles (
  id TEXT PRIMARY KEY,
  vector TEXT NOT NULL, -- JSON array of numbers
  created_at INTEGER NOT NULL -- milliseconds
);

CREATE INDEX idx_created_at ON behavior_profiles(created_at);
