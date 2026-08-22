const db = require('../config/db');

const getOperatorSchedules = async (req, res, next) => {
    try {
        const query = `
            SELECT s.*, b.bus_number, b.type, f.name as from_name, t.name as to_name
            FROM schedules s
            JOIN buses b ON s.bus_id = b.id
            JOIN routes r ON s.route_id = r.id
            JOIN locations f ON r.from_location_id = f.id
            JOIN locations t ON r.to_location_id = t.id
            ORDER BY s.departure_datetime DESC
        `;
        const [rows] = await db.execute(query);

        // Add occupancy info
        for (let row of rows) {
            const [bookings] = await db.execute(
                "SELECT COUNT(bs.id) as booked_count FROM booking_seats bs JOIN bookings b ON bs.booking_id = b.id WHERE b.schedule_id = ? AND b.status != 'CANCELLED'",
                [row.id]
            );
            row.booked_count = bookings[0].booked_count;
        }

        res.json({ success: true, schedules: rows });
    } catch (error) {
        next(error);
    }
};

const updateScheduleStatus = async (req, res, next) => {
    try {
        const { id } = req.params;
        const { status } = req.body;
        await db.execute('UPDATE schedules SET status = ? WHERE id = ?', [status, id]);
        res.json({ success: true, message: 'Schedule status updated' });
    } catch (error) {
        next(error);
    }
};

const getPassengerList = async (req, res, next) => {
    try {
        const { id } = req.params;
        const query = `
            SELECT b.booking_ref, b.passenger_name, b.passenger_phone, b.status, 
                   GROUP_CONCAT(bs.seat_number) as seats
            FROM bookings b
            JOIN booking_seats bs ON b.id = bs.booking_id
            WHERE b.schedule_id = ? AND b.status != 'CANCELLED'
            GROUP BY b.id
        `;
        const [rows] = await db.execute(query, [id]);
        res.json({ success: true, passengers: rows });
    } catch (error) {
        next(error);
    }
};

module.exports = { getOperatorSchedules, updateScheduleStatus, getPassengerList };
