-- Migration 005: Fix picture column length for Google profile URLs
-- Google profile picture URLs can exceed 255 characters, so we need to increase the column size

-- Check if the column needs to be modified (only alter if current length is less than 512)
SET @col_length = (
    SELECT CHARACTER_MAXIMUM_LENGTH 
    FROM information_schema.COLUMNS 
    WHERE TABLE_SCHEMA = DATABASE()
    AND TABLE_NAME = 'users' 
    AND COLUMN_NAME = 'picture'
);

-- Only modify if the column exists and is less than 512 characters
SET @sql = IF(@col_length IS NOT NULL AND @col_length < 512,
    'ALTER TABLE users MODIFY COLUMN picture VARCHAR(512)',
    'SELECT "Picture column already VARCHAR(512) or larger - no changes needed" as message'
);

PREPARE stmt FROM @sql;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;
