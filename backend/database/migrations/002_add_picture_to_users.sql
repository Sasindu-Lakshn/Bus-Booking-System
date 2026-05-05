-- Add picture column to users table
ALTER TABLE users ADD COLUMN picture VARCHAR(255) AFTER google_id;
