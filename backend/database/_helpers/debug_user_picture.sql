-- Debug script: Check the current state of your Google user
USE ridesmart_db;

-- Check your user's picture field
SELECT 
    id,
    name,
    email,
    google_id,
    CASE 
        WHEN picture IS NULL THEN 'NULL'
        ELSE CONCAT('Length: ', LENGTH(picture), ' chars - ', LEFT(picture, 100))
    END as picture_info,
    created_at
FROM users 
WHERE email = 'sasindu125lakshan@gmail.com';

-- If picture is still truncated or not null, clear it
UPDATE users 
SET picture = NULL 
WHERE email = 'sasindu125lakshan@gmail.com' 
  AND (picture IS NULL OR LENGTH(picture) < 300);

SELECT 'Picture cleared! Please logout and login again with Google.' as message;
