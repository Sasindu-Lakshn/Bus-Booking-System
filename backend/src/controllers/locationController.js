const db = require('../config/db');

const getAllLocations = async (req, res, next) => {
    try {
        const [rows] = await db.execute('SELECT id, name, district FROM locations ORDER BY name ASC');
        res.json({ success: true, count: rows.length, locations: rows });
    } catch (error) {
        next(error);
    }
};

const searchLocations = async (req, res, next) => {
    try {
        const { query } = req.query;
        const [rows] = await db.execute(
            'SELECT id, name, district FROM locations WHERE name LIKE ? ORDER BY name ASC',
            [`%${query}%`]
        );
        res.json({ success: true, count: rows.length, locations: rows });
    } catch (error) {
        next(error);
    }
};

const createLocation = async (req, res, next) => {
    try {
        const { name, district } = req.body;
        const [result] = await db.execute(
            'INSERT INTO locations (name, district) VALUES (?, ?)',
            [name, district]
        );
        res.status(201).json({ success: true, id: result.insertId });
    } catch (error) {
        next(error);
    }
};

const updateLocation = async (req, res, next) => {
    try {
        const { name, district } = req.body;
        await db.execute(
            'UPDATE locations SET name=?, district=? WHERE id=?',
            [name, district, req.params.id]
        );
        res.json({ success: true });
    } catch (error) {
        next(error);
    }
};

const deleteLocation = async (req, res, next) => {
    try {
        await db.execute('DELETE FROM locations WHERE id = ?', [req.params.id]);
        res.json({ success: true });
    } catch (error) {
        next(error);
    }
};

module.exports = { getAllLocations, searchLocations, createLocation, updateLocation, deleteLocation };
