const db = require('../config/db');

const getAllRoutes = async (req, res, next) => {
    try {
        const query = `
            SELECT r.*, f.name as from_name, t.name as to_name 
            FROM routes r
            JOIN locations f ON r.from_location_id = f.id
            JOIN locations t ON r.to_location_id = t.id
        `;
        const [rows] = await db.execute(query);
        res.json({ success: true, count: rows.length, routes: rows });
    } catch (error) {
        next(error);
    }
};

const getRouteById = async (req, res, next) => {
    try {
        const query = `
            SELECT r.*, f.name as from_name, t.name as to_name 
            FROM routes r
            JOIN locations f ON r.from_location_id = f.id
            JOIN locations t ON r.to_location_id = t.id
            WHERE r.id = ?
        `;
        const [rows] = await db.execute(query, [req.params.id]);
        if (rows.length === 0) {
            return res.status(404).json({ success: false, error: 'Route not found' });
        }
        res.json({ success: true, route: rows[0] });
    } catch (error) {
        next(error);
    }
};

const createRoute = async (req, res, next) => {
    try {
        const { route_number, from_location_id, to_location_id, distance_km, duration_minutes } = req.body;

        if (!from_location_id || !to_location_id) {
            return res.status(400).json({ success: false, error: 'From and To locations are required' });
        }

        const [result] = await db.execute(
            'INSERT INTO routes (route_number, from_location_id, to_location_id, distance_km, duration_minutes) VALUES (?, ?, ?, ?, ?)',
            [route_number || null, from_location_id, to_location_id, distance_km || null, duration_minutes || null]
        );

        res.status(201).json({ success: true, message: 'Route created successfully', routeId: result.insertId });
    } catch (error) {
        if (error.code === 'ER_DUP_ENTRY') {
            return res.status(400).json({ success: false, error: 'Route or Route Number already exists' });
        }
        next(error);
    }
};

const updateRoute = async (req, res, next) => {
    try {
        const { id } = req.params;
        const { route_number, from_location_id, to_location_id, distance_km, duration_minutes } = req.body;

        await db.execute(
            'UPDATE routes SET route_number=?, from_location_id=?, to_location_id=?, distance_km=?, duration_minutes=? WHERE id=?',
            [route_number || null, from_location_id, to_location_id, distance_km || null, duration_minutes || null, id]
        );

        res.json({ success: true, message: 'Route updated successfully' });
    } catch (error) {
        next(error);
    }
};

const deleteRoute = async (req, res, next) => {
    try {
        const { id } = req.params;

        // Check if there are any schedules using this route
        const [schedules] = await db.execute('SELECT id FROM schedules WHERE route_id = ?', [id]);

        if (schedules.length > 0) {
            return res.status(400).json({
                success: false,
                error: 'Cannot delete route with existing schedules. Please delete schedules first.'
            });
        }

        await db.execute('DELETE FROM routes WHERE id = ?', [id]);

        res.json({ success: true, message: 'Route deleted successfully' });
    } catch (error) {
        next(error);
    }
};

module.exports = { getAllRoutes, getRouteById, createRoute, updateRoute, deleteRoute };
