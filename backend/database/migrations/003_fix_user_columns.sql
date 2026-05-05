-- Safely add google_id and picture if they don't exist
ALTER TABLE users ADD COLUMN IF NOT EXISTS google_id VARCHAR(255) UNIQUE AFTER role;
ALTER TABLE users ADD COLUMN IF NOT EXISTS picture VARCHAR(255) AFTER google_id;
