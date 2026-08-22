const mysql = require('mysql2/promise');
require('dotenv').config();

async function checkData() {
    console.log('Connecting to Aiven Cloud Database...');
    try {
        const connection = await mysql.createConnection({
            host: process.env.DB_HOST,
            user: process.env.DB_USER,
            password: process.env.DB_PASSWORD,
            database: process.env.DB_NAME,
            port: process.env.DB_PORT || 3306
        });

        console.log('--- USERS ---');
        const [users] = await connection.query('SELECT id, name, email, role, status FROM users');
        console.table(users);

        console.log('--- LOCATIONS ---');
        const [locations] = await connection.query('SELECT * FROM locations LIMIT 10');
        console.table(locations);

        console.log('--- BUSES ---');
        const [buses] = await connection.query('SELECT id, bus_number, type, seat_count FROM buses');
        console.table(buses);

        console.log('--- SCHEDULES ---');
        const [schedules] = await connection.query('SELECT id, bus_id, route_id, departure_datetime, fare, status FROM schedules');
        console.table(schedules);

        await connection.end();
    } catch (err) {
        console.error('Error fetching data:', err.message);
    }
}

checkData();
