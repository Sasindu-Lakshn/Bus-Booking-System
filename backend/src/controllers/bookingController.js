const db = require('../config/db');
const QRCode = require('qrcode');
const { jsPDF } = require('jspdf');
require('jspdf-autotable');

const createBooking = async (req, res, next) => {
    const connection = await db.getConnection();
    try {
        await connection.beginTransaction();

        const { scheduleId, seatNumbers, passengerName, passengerPhone, totalAmount } = req.body;
        const userId = req.user.id;

        // Check if seats are already booked
        const [existing] = await connection.query(
            'SELECT seat_number FROM booking_seats bs JOIN bookings b ON bs.booking_id = b.id WHERE b.schedule_id = ? AND bs.seat_number IN (?) AND b.status != "CANCELLED"',
            [scheduleId, seatNumbers]
        );

        if (existing.length > 0) {
            await connection.rollback();
            return res.status(400).json({
                success: false,
                error: `Seats ${existing.map(s => s.seat_number).join(', ')} are already booked`
            });
        }

        const bookingRef = 'RS' + Date.now().toString().slice(-8).toUpperCase();

        const [bookingResult] = await connection.execute(
            'INSERT INTO bookings (user_id, schedule_id, booking_ref, status, total_amount, passenger_name, passenger_phone) VALUES (?, ?, ?, ?, ?, ?, ?)',
            [userId, scheduleId, bookingRef, 'PENDING', totalAmount, passengerName, passengerPhone]
        );

        const bookingId = bookingResult.insertId;

        for (const seat of seatNumbers) {
            await connection.execute(
                'INSERT INTO booking_seats (booking_id, seat_number) VALUES (?, ?)',
                [bookingId, seat]
            );
        }

        await connection.commit();

        res.status(201).json({
            success: true,
            booking: { id: bookingId, bookingRef, status: 'PENDING' }
        });
    } catch (error) {
        await connection.rollback();
        next(error);
    } finally {
        connection.release();
    }
};

const processPayment = async (req, res, next) => {
    const connection = await db.getConnection();
    try {
        await connection.beginTransaction();

        const { bookingId, method } = req.body;

        const [bookings] = await connection.execute('SELECT * FROM bookings WHERE id = ?', [bookingId]);
        if (bookings.length === 0) {
            await connection.rollback();
            return res.status(404).json({ success: false, error: 'Booking not found' });
        }

        const booking = bookings[0];
        const txnRef = 'TXN' + Math.random().toString(36).substr(2, 9).toUpperCase();

        // Update booking status
        await connection.execute('UPDATE bookings SET status = "PAID" WHERE id = ?', [bookingId]);

        // Insert payment record
        await connection.execute(
            'INSERT INTO payments (booking_id, method, amount, status, txn_ref, paid_at) VALUES (?, ?, ?, ?, ?, NOW())',
            [bookingId, method || 'ONLINE', booking.total_amount, 'success', txnRef]
        );

        await connection.commit();

        res.json({
            success: true,
            message: 'Payment successful',
            txnRef
        });
    } catch (error) {
        await connection.rollback();
        next(error);
    } finally {
        connection.release();
    }
};

const getTicketData = async (req, res, next) => {
    try {
        const { id } = req.params;

        const query = `
            SELECT b.*, s.departure_datetime, bus.bus_number, bus.type, 
                   f.name as from_name, t.name as to_name
            FROM bookings b
            JOIN schedules s ON b.schedule_id = s.id
            JOIN buses bus ON s.bus_id = bus.id
            JOIN routes r ON s.route_id = r.id
            JOIN locations f ON r.from_location_id = f.id
            JOIN locations t ON r.to_location_id = t.id
            WHERE b.id = ?
        `;

        const [bookings] = await db.execute(query, [id]);
        if (bookings.length === 0) {
            return res.status(404).json({ success: false, error: 'Booking not found' });
        }

        const booking = bookings[0];

        const [seats] = await db.execute('SELECT seat_number FROM booking_seats WHERE booking_id = ?', [id]);
        booking.seats = seats.map(s => s.seat_number);

        res.json({ success: true, booking });
    } catch (error) {
        next(error);
    }
};

const cancelBooking = async (req, res, next) => {
    try {
        const { id } = req.params;
        const userId = req.user.id;

        const [bookings] = await db.execute(`
            SELECT b.*, s.departure_datetime 
            FROM bookings b
            JOIN schedules s ON b.schedule_id = s.id
            WHERE b.id = ? AND b.user_id = ?
        `, [id, userId]);

        if (bookings.length === 0) {
            return res.status(404).json({ success: false, error: 'Booking not found' });
        }

        const booking = bookings[0];

        // 1-hour rule
        const departureTime = new Date(booking.departure_datetime);
        const currentTime = new Date();
        const diffInMs = departureTime - currentTime;
        const diffInHours = diffInMs / (1000 * 60 * 60);

        if (diffInHours < 1) {
            return res.status(400).json({
                success: false,
                error: 'Cancellation not allowed within 1 hour of departure'
            });
        }

        await db.execute('UPDATE bookings SET status = "CANCELLED" WHERE id = ?', [id]);

        res.json({ success: true, message: 'Booking cancelled successfully' });
    } catch (error) {
        next(error);
    }
};

const getMyBookings = async (req, res, next) => {
    try {
        const userId = req.user.id;
        const query = `
            SELECT b.*, s.departure_datetime, f.name as from_name, t.name as to_name
            FROM bookings b
            JOIN schedules s ON b.schedule_id = s.id
            JOIN routes r ON s.route_id = r.id
            JOIN locations f ON r.from_location_id = f.id
            JOIN locations t ON r.to_location_id = t.id
            WHERE b.user_id = ?
            ORDER BY b.created_at DESC
        `;
        const [rows] = await db.execute(query, [userId]);

        // Fetch seats for each booking
        for (let row of rows) {
            const [seats] = await db.execute('SELECT seat_number FROM booking_seats WHERE booking_id = ?', [row.id]);
            row.seats = seats.map(s => s.seat_number);
        }

        res.json({ success: true, count: rows.length, bookings: rows });
    } catch (error) {
        next(error);
    }
};

const deleteBooking = async (req, res, next) => {
    const connection = await db.getConnection();
    try {
        await connection.beginTransaction();

        const { id } = req.params;
        const userId = req.user.id;

        // Verify booking exists and belongs to user
        const [bookings] = await connection.execute(
            'SELECT * FROM bookings WHERE id = ? AND user_id = ?',
            [id, userId]
        );

        if (bookings.length === 0) {
            await connection.rollback();
            return res.status(404).json({ success: false, error: 'Booking not found' });
        }

        const booking = bookings[0];

        // Ensure we only delete CANCELLED bookings (safety check)
        // If user wants to remove others, they should cancel first.
        // Actually, let's allow removing 'PENDING' ones too if they are stale?
        // For now, Strict: Only CANCELLED.
        if (booking.status !== 'CANCELLED') {
            await connection.rollback();
            return res.status(400).json({ success: false, error: 'Only CANCELLED bookings can be removed.' });
        }

        // Delete dependencies first
        await connection.execute('DELETE FROM booking_seats WHERE booking_id = ?', [id]);
        await connection.execute('DELETE FROM payments WHERE booking_id = ?', [id]);

        // Delete booking
        await connection.execute('DELETE FROM bookings WHERE id = ?', [id]);

        await connection.commit();

        res.json({ success: true, message: 'Booking removed successfully' });
    } catch (error) {
        await connection.rollback();
        next(error);
    } finally {
        connection.release();
    }
};

module.exports = { createBooking, processPayment, getTicketData, cancelBooking, getMyBookings, deleteBooking };
