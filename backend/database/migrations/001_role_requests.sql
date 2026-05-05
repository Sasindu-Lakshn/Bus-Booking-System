-- Add status and phone to users if not present (handled by schema.sql mostly, but ensuring compatibility)
-- Ensure role ENUM is correct
ALTER TABLE users MODIFY COLUMN role ENUM('passenger', 'operator', 'admin') DEFAULT 'passenger';
ALTER TABLE users MODIFY COLUMN status ENUM('ACTIVE', 'SUSPENDED') DEFAULT 'ACTIVE';

-- Role Requests table
CREATE TABLE IF NOT EXISTS role_requests (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    requested_role ENUM('operator', 'admin') NOT NULL,
    status ENUM('PENDING', 'APPROVED', 'REJECTED') DEFAULT 'PENDING',
    note VARCHAR(255) NULL,
    reviewed_by INT NULL,
    reviewed_at DATETIME NULL,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id),
    FOREIGN KEY (reviewed_by) REFERENCES users(id),
    INDEX idx_status (status),
    INDEX idx_requested_role (requested_role),
    INDEX idx_user_id (user_id)
);
