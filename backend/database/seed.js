const mysql = require('mysql2/promise');
require('dotenv').config();

const locations = [
    { name: 'Colombo', district: 'Colombo' },
    { name: 'Kandy', district: 'Kandy' },
    { name: 'Galle', district: 'Galle' },
    { name: 'Matara', district: 'Matara' },
    { name: 'Jaffna', district: 'Jaffna' },
    { name: 'Anuradhapura', district: 'Anuradhapura' },
    { name: 'Trincomalee', district: 'Trincomalee' },
    { name: 'Batticaloa', district: 'Batticaloa' },
    { name: 'Kurunegala', district: 'Kurunegala' },
    { name: 'Ratnapura', district: 'Ratnapura' },
    { name: 'Badulla', district: 'Badulla' },
    { name: 'Nuwara Eliya', district: 'Nuwara Eliya' },
    { name: 'Negombo', district: 'Gampaha' },
    { name: 'Kalutara', district: 'Kalutara' },
    { name: 'Polonnaruwa', district: 'Polonnaruwa' },
    { name: 'Dambulla', district: 'Matale' },
    { name: 'Sigiriya', district: 'Matale' },
    { name: 'Ella', district: 'Badulla' },
    { name: 'Hikkaduwa', district: 'Galle' },
    { name: 'Bentota', district: 'Galle' }
];

const buses = [
    { bus_number: 'NB-1234', type: 'AC', seat_count: 40, layout: { rows: 10, cols: 4, arrangement: '2-2' } },
    { bus_number: 'NB-5678', type: 'Non-AC', seat_count: 50, layout: { rows: 10, cols: 5, arrangement: '2-3' } },
    { bus_number: 'NB-9012', type: 'AC', seat_count: 36, layout: { rows: 9, cols: 4, arrangement: '2-2' } },
    { bus_number: 'NB-3456', type: 'AC', seat_count: 40, layout: { rows: 10, cols: 4, arrangement: '2-2' } },
    { bus_number: 'NB-7890', type: 'Non-AC', seat_count: 50, layout: { rows: 10, cols: 5, arrangement: '2-3' } }
];

async function seed() {
    const connection = await mysql.createConnection({
        host: process.env.DB_HOST || 'localhost',
        user: process.env.DB_USER || 'root',
        password: process.env.DB_PASSWORD || '',
        database: process.env.DB_NAME || 'ridesmart_db',
        port: process.env.DB_PORT || 3306,
        multipleStatements: true
    });

    try {
        console.log('Seed started...');

        // Seed Locations
        for (const loc of locations) {
            await connection.execute(
                'INSERT IGNORE INTO locations (name, district) VALUES (?, ?)',
                [loc.name, loc.district]
            );
        }
        console.log('Locations seeded.');

        // Seed Buses
        for (const bus of buses) {
            await connection.execute(
                'INSERT IGNORE INTO buses (bus_number, type, seat_layout_json, seat_count) VALUES (?, ?, ?, ?)',
                [bus.bus_number, bus.type, JSON.stringify(bus.layout), bus.seat_count]
            );
        }
        console.log('Buses seeded.');

        // Seed some Routes
        const [rows] = await connection.execute('SELECT id, name FROM locations');
        const locMap = rows.reduce((acc, row) => ({ ...acc, [row.name]: row.id }), {});

        const sampleRoutes = [
            { from: 'Colombo', to: 'Kandy', km: 115, mins: 180 },
            { from: 'Colombo', to: 'Galle', km: 125, mins: 150 },
            { from: 'Colombo', to: 'Jaffna', km: 395, mins: 420 },
            { from: 'Kandy', to: 'Colombo', km: 115, mins: 180 }
        ];

        for (const r of sampleRoutes) {
            await connection.execute(
                'INSERT IGNORE INTO routes (from_location_id, to_location_id, distance_km, duration_minutes) VALUES (?, ?, ?, ?)',
                [locMap[r.from], locMap[r.to], r.km, r.mins]
            );
        }
        console.log('Routes seeded.');

        // Create Admin user
        const bcrypt = require('bcrypt');
        const adminPass = await bcrypt.hash('admin123', 10);
        await connection.execute(
            'INSERT IGNORE INTO users (name, email, password_hash, role) VALUES (?, ?, ?, ?)',
            ['System Admin', 'admin@ridesmart.com', adminPass, 'admin']
        );
        // Seed some Schedules
        const [busRows] = await connection.execute('SELECT id FROM buses');
        const [routeRows] = await connection.execute('SELECT id FROM routes');

        const today = new Date();
        today.setHours(8, 0, 0, 0); // 8 AM today

        const tomorrow = new Date();
        tomorrow.setDate(tomorrow.getDate() + 1);
        tomorrow.setHours(10, 30, 0, 0); // 10:30 AM tomorrow

        const sampleSchedules = [
            { bus_id: busRows[0].id, route_id: routeRows[0].id, departure: today, fare: 1250 },
            { bus_id: busRows[1].id, route_id: routeRows[0].id, departure: new Date(today.getTime() + 4 * 60 * 60 * 1000), fare: 950 }, // 4 hours later
            { bus_id: busRows[0].id, route_id: routeRows[1].id, departure: today, fare: 1500 },
            { bus_id: busRows[2].id, route_id: routeRows[2].id, departure: today, fare: 2800 },
            { bus_id: busRows[0].id, route_id: routeRows[0].id, departure: tomorrow, fare: 1250 }
        ];

        for (const s of sampleSchedules) {
            await connection.execute(
                'INSERT IGNORE INTO schedules (bus_id, route_id, departure_datetime, fare) VALUES (?, ?, ?, ?)',
                [s.bus_id, s.route_id, s.departure, s.fare]
            );
        }
        console.log('Schedules seeded.');

        // Create Operator user
        const opPass = await bcrypt.hash('operator123', 10);
        await connection.execute(
            'INSERT IGNORE INTO users (name, email, password_hash, role, status) VALUES (?, ?, ?, ?, ?)',
            ['Bus Operator', 'operator@ridesmart.com', opPass, 'operator', 'ACTIVE']
        );
        console.log('Operator user created.');

        // Create Passenger user
        const psPass = await bcrypt.hash('passenger123', 10);
        await connection.execute(
            'INSERT IGNORE INTO users (name, email, password_hash, role, status) VALUES (?, ?, ?, ?, ?)',
            ['John Doe', 'passenger@ridesmart.com', psPass, 'passenger', 'ACTIVE']
        );
        console.log('Passenger user created.');

        // Seed some pending role requests
        const [psRows] = await connection.execute('SELECT id FROM users WHERE email = ?', ['passenger@ridesmart.com']);
        if (psRows.length > 0) {
            await connection.execute(
                'INSERT IGNORE INTO role_requests (user_id, requested_role, status, note) VALUES (?, ?, ?, ?)',
                [psRows[0].id, 'operator', 'PENDING', 'I want to be an operator']
            );
        }
        console.log('Role requests seeded.');

        console.log('Seed completed successfully!');
    } catch (error) {
        console.error('Seed failed:', error);
    } finally {
        await connection.end();
    }
}

seed();
