-- Add missing name and status columns to buses table
ALTER TABLE buses ADD COLUMN name VARCHAR(255) AFTER bus_number;
ALTER TABLE buses ADD COLUMN status ENUM('active', 'inactive') DEFAULT 'active' AFTER seat_count;

-- Note: type is already an ENUM('AC', 'Non-AC') but UI expects more types.
-- However, I will stick to adding the absolutely missing columns first to fix the error.
