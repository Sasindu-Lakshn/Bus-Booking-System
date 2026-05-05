-- Complete fix for Google profile picture issue
-- Run this script in MySQL Workbench or command line

USE ridesmart_db;

-- Step 1: Increase the picture column size from VARCHAR(255) to VARCHAR(512)
ALTER TABLE users MODIFY COLUMN picture VARCHAR(512);

-- Step 2: Clear the truncated picture URLs so they can be re-fetched on next login
-- (This removes broken/truncated URLs for Google users)
UPDATE users 
SET picture = NULL 
WHERE picture LIKE 'https://lh3.googleuserco%' 
   OR (picture IS NOT NULL AND LENGTH(picture) = 255);

-- Step 3: Verify the changes
SELECT id, name, email, google_id, 
       CASE 
           WHEN picture IS NULL THEN 'NULL (will be re-fetched on next login)'
           ELSE CONCAT(LEFT(picture, 50), '... (', LENGTH(picture), ' chars)')
       END as picture_status
FROM users 
WHERE google_id IS NOT NULL;

-- Step 4: Check the new column definition
DESCRIBE users;

SELECT 'Migration completed! Now logout and re-login with Google to fetch full profile picture.' as message;
