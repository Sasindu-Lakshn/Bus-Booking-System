const mysql = require('mysql2/promise');
require('dotenv').config({ path: '../../.env' });

async function checkBuses() {
    try {
        const connection = await mysql.createConnection({
            host: process.env.DB_HOST || 'localhost',
            user: process.env.DB_USER || 'root',
            password: process.env.DB_PASSWORD || '',
            database: process.env.DB_NAME || 'ridesmart_db'
        });

        const [rows] = await connection.execute(
            "SELECT id, bus_number, name, type FROM buses"
        );

        console.log('Buses found:', rows);
        await connection.end();
    } catch (error) {
        console.error('Error:', error);
    }
}

checkBuses();
