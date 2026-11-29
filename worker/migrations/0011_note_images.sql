-- Migration 0011: Note images metadata table and images_json column on community_notes
ALTER TABLE community_notes ADD COLUMN images_json TEXT NOT NULL DEFAULT '[]';

CREATE TABLE IF NOT EXISTS note_images (
  image_id TEXT PRIMARY KEY,
  r2_key TEXT NOT NULL,
  user_id TEXT NOT NULL,
  q_id TEXT NOT NULL,
  mime TEXT NOT NULL DEFAULT 'image/webp',
  size_bytes INTEGER NOT NULL,
  width INTEGER NOT NULL DEFAULT 0,
  height INTEGER NOT NULL DEFAULT 0,
  attached INTEGER NOT NULL DEFAULT 0,
  created_at INTEGER NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_note_images_owner ON note_images(user_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_note_images_q_user ON note_images(q_id, user_id);
CREATE INDEX IF NOT EXISTS idx_note_images_unattached ON note_images(attached, created_at);

CREATE TABLE IF NOT EXISTS r2_monthly_usage (
  month_utc TEXT PRIMARY KEY,
  class_a_ops INTEGER NOT NULL DEFAULT 0,
  class_b_ops INTEGER NOT NULL DEFAULT 0,
  updated_at INTEGER NOT NULL DEFAULT 0
);
