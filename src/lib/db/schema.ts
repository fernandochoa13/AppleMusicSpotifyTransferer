export const SCHEMA = `
CREATE TABLE IF NOT EXISTS transfers (
  id TEXT PRIMARY KEY,
  source_service TEXT NOT NULL,
  target_service TEXT NOT NULL,
  source_playlist_id TEXT NOT NULL,
  source_playlist_name TEXT NOT NULL,
  target_playlist_id TEXT,
  status TEXT NOT NULL DEFAULT 'queued',
  total_tracks INTEGER NOT NULL DEFAULT 0,
  matched_tracks INTEGER NOT NULL DEFAULT 0,
  failed_tracks INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  completed_at TEXT
);

CREATE TABLE IF NOT EXISTS transfer_tracks (
  id TEXT PRIMARY KEY,
  transfer_id TEXT NOT NULL,
  source_track_name TEXT NOT NULL,
  source_artist TEXT NOT NULL,
  source_album TEXT NOT NULL,
  source_isrc TEXT,
  source_artwork_url TEXT,
  source_duration_ms INTEGER NOT NULL,
  target_track_id TEXT,
  target_track_name TEXT,
  target_artist TEXT,
  target_artwork_url TEXT,
  match_status TEXT NOT NULL DEFAULT 'pending',
  match_method TEXT,
  FOREIGN KEY (transfer_id) REFERENCES transfers(id)
);
`;
