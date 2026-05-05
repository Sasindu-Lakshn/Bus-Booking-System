const db = require('../config/db');

const createRequest = async (req, res, next) => {
    try {
        const { requestedRole, note } = req.body;
        const userId = req.user.id;

        if (!['operator', 'admin'].includes(requestedRole)) {
            return res.status(400).json({ success: false, error: 'Invalid role requested' });
        }

        // Check if user already has this role
        const [user] = await db.execute('SELECT role FROM users WHERE id = ?', [userId]);
        if (user[0].role === requestedRole) {
            return res.status(400).json({ success: false, error: 'You already have this role' });
        }

        // Check if there is a pending request for the same role
        const [existing] = await db.execute(
            'SELECT id FROM role_requests WHERE user_id = ? AND requested_role = ? AND status = ?',
            [userId, requestedRole, 'PENDING']
        );
        if (existing.length > 0) {
            return res.status(400).json({ success: false, error: 'You already have a pending request for this role' });
        }

        await db.execute(
            'INSERT INTO role_requests (user_id, requested_role, note) VALUES (?, ?, ?)',
            [userId, requestedRole, note]
        );

        res.status(201).json({ success: true, message: 'Role request submitted successfully' });
    } catch (error) {
        next(error);
    }
};

const getAllRequests = async (req, res, next) => {
    try {
        const status = req.query.status || 'PENDING';
        const [requests] = await db.execute(
            `SELECT rr.*, u.name as user_name, u.email as user_email 
             FROM role_requests rr 
             JOIN users u ON rr.user_id = u.id 
             WHERE rr.status = ? 
             ORDER BY rr.created_at DESC`,
            [status]
        );

        res.json({ success: true, requests });
    } catch (error) {
        next(error);
    }
};

const approveRequest = async (req, res, next) => {
    try {
        const { id } = req.params;
        const adminId = req.user.id;

        const [requests] = await db.execute('SELECT * FROM role_requests WHERE id = ?', [id]);
        if (requests.length === 0) {
            return res.status(404).json({ success: false, error: 'Request not found' });
        }

        const request = requests[0];
        if (request.status !== 'PENDING') {
            return res.status(400).json({ success: false, error: 'Request already processed' });
        }

        // Start transaction
        const connection = await db.getConnection();
        await connection.beginTransaction();

        try {
            // Update request status
            await connection.execute(
                'UPDATE role_requests SET status = ?, reviewed_by = ?, reviewed_at = NOW() WHERE id = ?',
                ['APPROVED', adminId, id]
            );

            // Update user role
            await connection.execute(
                'UPDATE users SET role = ? WHERE id = ?',
                [request.requested_role, request.user_id]
            );

            await connection.commit();
            res.json({ success: true, message: 'Request approved and user role updated' });
        } catch (error) {
            await connection.rollback();
            throw error;
        } finally {
            connection.release();
        }
    } catch (error) {
        next(error);
    }
};

const rejectRequest = async (req, res, next) => {
    try {
        const { id } = req.params;
        const adminId = req.user.id;

        const [requests] = await db.execute('SELECT * FROM role_requests WHERE id = ?', [id]);
        if (requests.length === 0) {
            return res.status(404).json({ success: false, error: 'Request not found' });
        }

        const request = requests[0];
        if (request.status !== 'PENDING') {
            return res.status(400).json({ success: false, error: 'Request already processed' });
        }

        await db.execute(
            'UPDATE role_requests SET status = ?, reviewed_by = ?, reviewed_at = NOW() WHERE id = ?',
            ['REJECTED', adminId, id]
        );

        res.json({ success: true, message: 'Request rejected' });
    } catch (error) {
        next(error);
    }
};

const getMyRequests = async (req, res, next) => {
    try {
        const userId = req.user.id;
        const [requests] = await db.execute(
            'SELECT * FROM role_requests WHERE user_id = ? ORDER BY created_at DESC',
            [userId]
        );
        res.json({ success: true, requests });
    } catch (error) {
        next(error);
    }
};

module.exports = { createRequest, getAllRequests, approveRequest, rejectRequest, getMyRequests };
