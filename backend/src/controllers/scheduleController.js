const db = require('../config/db');

const searchSchedules = async (req, res, next) => {
    try {
        const { from, to, date, type } = req.query;

        if (!from || !to || !date) {
            return res.status(400).json({ success: false, error: 'From, To and Date are required' });
        }

        let query = `
            SELECT s.*, b.bus_number, b.type, b.seat_count, r.distance_km, r.duration_minutes,
                   f.name as from_name, t.name as to_name
            FROM schedules s
            JOIN buses b ON s.bus_id = b.id
            JOIN routes r ON s.route_id = r.id
            JOIN locations f ON r.from_location_id = f.id
            JOIN locations t ON r.to_location_id = t.id
            WHERE f.id = ? AND t.id = ? AND DATE(s.departure_datetime) = ?
        `;

        const params = [from, to, date];

        if (type) {
            query += ' AND b.type = ?';
            params.push(type);
        }

        query += ' ORDER BY s.departure_datetime ASC';

        const [rows] = await db.execute(query, params);

        // For each schedule, let's also get the number of available seats
        for (let row of rows) {
            const [bookings] = await db.execute(
                "SELECT COUNT(bs.id) as booked_count FROM booking_seats bs JOIN bookings b ON bs.booking_id = b.id WHERE b.schedule_id = ? AND b.status != 'CANCELLED'",
                [row.id]
            );
            row.available_seats = row.seat_count - bookings[0].booked_count;
        }

        res.json({ success: true, count: rows.length, schedules: rows });
    } catch (error) {
        next(error);
    }
};

const getScheduleSeatMap = async (req, res, next) => {
    try {
        const { id } = req.params;

        // Get schedule and bus info
        const [schedules] = await db.execute(`
            SELECT s.*, b.seat_layout_json, b.seat_count, b.bus_number, b.type
            FROM schedules s
            JOIN buses b ON s.bus_id = b.id
            WHERE s.id = ?
        `, [id]);

        if (schedules.length === 0) {
            return res.status(404).json({ success: false, error: 'Schedule not found' });
        }

        const schedule = schedules[0];

        // Ensure seat_layout is parsed if it's stored as a string
        let seatLayout = schedule.seat_layout_json;
        if (typeof seatLayout === 'string') {
            try {
                seatLayout = JSON.parse(seatLayout);
            } catch (e) {
                console.error('Failed to parse seat layout', e);
                seatLayout = { rows: 10, cols: 4 }; // Fallback
            }
        }

        // Get all booked/pending seats
        const [bookedSeats] = await db.execute(`
            SELECT bs.seat_number, b.status
            FROM booking_seats bs
            JOIN bookings b ON bs.booking_id = b.id
            WHERE b.schedule_id = ? AND b.status != 'CANCELLED'
        `, [id]);

        res.json({
            success: true,
            schedule: {
                id: schedule.id,
                departure_datetime: schedule.departure_datetime,
                fare: schedule.fare,
                bus: {
                    bus_number: schedule.bus_number,
                    type: schedule.type,
                    seat_count: schedule.seat_count,
                    seat_layout: seatLayout
                }
            },
            booked_seats: bookedSeats.map(s => ({
                number: s.seat_number,
                status: s.status === 'PAID' ? 'booked' : 'pending'
            }))
        });
    } catch (error) {
        next(error);
    }
};

const createSchedule = async (req, res, next) => {
    try {
        const { bus_id, route_id, departure_datetime, arrival_datetime, fare } = req.body;

        if (!bus_id || !route_id || !departure_datetime || !fare) {
            return res.status(400).json({ success: false, error: 'Bus, Route, Departure Time and Fare are required' });
        }

        const [result] = await db.execute(
            'INSERT INTO schedules (bus_id, route_id, departure_datetime, arrival_datetime, fare) VALUES (?, ?, ?, ?, ?)',
            [bus_id, route_id, departure_datetime, arrival_datetime || null, fare]
        );

        res.status(201).json({
            success: true,
            message: 'Schedule created successfully',
            scheduleId: result.insertId
        });
    } catch (error) {
        next(error);
    }
};

const deleteSchedule = async (req, res, next) => {
    try {
        const { id } = req.params;

        // Check if there are any bookings for this schedule
        const [bookings] = await db.execute("SELECT id FROM bookings WHERE schedule_id = ? AND status != 'CANCELLED'", [id]);

        if (bookings.length > 0) {
            const { force } = req.query;

            if (force !== 'true') {
                return res.status(400).json({
                    success: false,
                    error: 'Cannot delete schedule with active bookings. Please cancel bookings first.',
                    requiresForce: true
                });
            }
        }

        // Perform cascade delete
        // 1. Delete booking seats
        await db.execute(`
            DELETE bs FROM booking_seats bs 
            JOIN bookings b ON bs.booking_id = b.id 
            WHERE b.schedule_id = ?
        `, [id]);

        // 2. Delete payments (NEW: Fix for payments FK constraint)
        await db.execute(`
            DELETE p FROM payments p
            JOIN bookings b ON p.booking_id = b.id
            WHERE b.schedule_id = ?
        `, [id]);

        // 3. Delete bookings
        await db.execute('DELETE FROM bookings WHERE schedule_id = ?', [id]);

        await db.execute('DELETE FROM schedules WHERE id = ?', [id]);

        res.json({ success: true, message: 'Schedule deleted successfully' });
    } catch (error) {
        next(error);
    }
};

module.exports = { searchSchedules, getScheduleSeatMap, createSchedule, deleteSchedule };
