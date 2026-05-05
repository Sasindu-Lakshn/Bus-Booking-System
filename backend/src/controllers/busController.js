const db = require('../config/db');

const getAllBuses = async (req, res, next) => {
    try {
        const [rows] = await db.execute('SELECT * FROM buses');
        res.json({ success: true, count: rows.length, buses: rows });
    } catch (error) {
        next(error);
    }
};

const getBusById = async (req, res, next) => {
    try {
        const [rows] = await db.execute('SELECT * FROM buses WHERE id = ?', [req.params.id]);
        if (rows.length === 0) {
            return res.status(404).json({ success: false, error: 'Bus not found' });
        }
        res.json({ success: true, bus: rows[0] });
    } catch (error) {
        next(error);
    }
};

const createBus = async (req, res, next) => {
    try {
        const { bus_number, name, type, total_seats, seat_layout } = req.body;
        const [result] = await db.execute(
            'INSERT INTO buses (bus_number, name, type, seat_count, seat_layout_json) VALUES (?, ?, ?, ?, ?)',
            [bus_number, name, type, total_seats, JSON.stringify(seat_layout)]
        );
        res.status(201).json({ success: true, id: result.insertId });
    } catch (error) {
        next(error);
    }
};

const updateBus = async (req, res, next) => {
    try {
        const { bus_number, name, type, total_seats, seat_layout, status } = req.body;
        await db.execute(
            'UPDATE buses SET bus_number=?, name=?, type=?, seat_count=?, seat_layout_json=?, status=? WHERE id=?',
            [bus_number, name || null, type, total_seats, JSON.stringify(seat_layout), status || 'active', req.params.id]
        );
        res.json({ success: true });
    } catch (error) {
        next(error);
    }
};

const deleteBus = async (req, res, next) => {
    try {
        await db.execute('DELETE FROM buses WHERE id = ?', [req.params.id]);
        res.json({ success: true });
    } catch (error) {
        next(error);
    }
};

module.exports = { getAllBuses, getBusById, createBus, updateBus, deleteBus };
