const db = require('../config/db');
const bcrypt = require('bcrypt');

const getUsers = async (req, res, next) => {
    try {
        const [rows] = await db.execute('SELECT id, name, email, phone, role, status, created_at FROM users');
        res.json({ success: true, count: rows.length, users: rows });
    } catch (error) {
        next(error);
    }
};

const toggleUserStatus = async (req, res, next) => {
    try {
        const { id } = req.params;
        const { status } = req.body; // 'active' or 'suspended'
        await db.execute('UPDATE users SET status = ? WHERE id = ?', [status, id]);
        res.json({ success: true, message: `User status updated to ${status}` });
    } catch (error) {
        next(error);
    }
};

const addAdmin = async (req, res, next) => {
    try {
        const { name, email, password } = req.body;
        const passwordHash = await bcrypt.hash(password, 10);
        await db.execute(
            'INSERT INTO users (name, email, password_hash, role) VALUES (?, ?, ?, "admin")',
            [name, email, passwordHash]
        );
        res.status(201).json({ success: true, message: 'Admin added successfully' });
    } catch (error) {
        next(error);
    }
};

const getReports = async (req, res, next) => {
    try {
        const [dailyBookings] = await db.execute(`
            SELECT DATE(created_at) as date, COUNT(*) as count, SUM(total_amount) as revenue 
            FROM bookings 
            WHERE status = 'PAID' 
            GROUP BY DATE(created_at) 
            ORDER BY date DESC LIMIT 30
        `);

        const [cancellations] = await db.execute(`
            SELECT COUNT(*) as count FROM bookings WHERE status = 'CANCELLED'
        `);

        const [totalRevenue] = await db.execute(`
            SELECT SUM(total_amount) as total FROM bookings WHERE status = 'PAID'
        `);

        const [monthlyRevenue] = await db.execute(`
            SELECT DATE_FORMAT(created_at, '%Y-%m') as month, SUM(total_amount) as revenue
            FROM bookings
            WHERE status = 'PAID' AND created_at >= DATE_SUB(NOW(), INTERVAL 12 MONTH)
            GROUP BY DATE_FORMAT(created_at, '%Y-%m')
            ORDER BY month ASC
        `);

        res.json({
            success: true,
            reports: {
                daily: dailyBookings,
                monthly: monthlyRevenue,
                summary: {
                    total_cancellations: cancellations[0].count,
                    total_revenue: totalRevenue[0].total || 0,
                    active_bookings: dailyBookings.reduce((acc, curr) => acc + curr.count, 0)
                }
            }
        });
    } catch (error) {
        next(error);
    }
};

const deleteUser = async (req, res, next) => {
    try {
        const { id } = req.params;

        // Clean up user data to prevent FK constraints
        // 1. Delete role requests
        await db.execute('DELETE FROM role_requests WHERE user_id = ?', [id]);

        // 2. Delete bookings and related data
        // Get user's active bookings
        const [userBookings] = await db.execute('SELECT id FROM bookings WHERE user_id = ?', [id]);

        if (userBookings.length > 0) {
            const bookingIds = userBookings.map(b => b.id).join(',');

            // Delete booking seats
            await db.execute(`DELETE FROM booking_seats WHERE booking_id IN (${bookingIds})`);

            // Delete payments
            await db.execute(`DELETE FROM payments WHERE booking_id IN (${bookingIds})`);

            // Delete bookings
            await db.execute(`DELETE FROM bookings WHERE user_id = ?`, [id]);
        }

        // 3. Delete the user
        await db.execute('DELETE FROM users WHERE id = ?', [id]);

        res.json({ success: true, message: 'User deleted successfully' });
    } catch (error) {
        next(error);
    }
};

module.exports = { getUsers, toggleUserStatus, addAdmin, getReports, deleteUser };
