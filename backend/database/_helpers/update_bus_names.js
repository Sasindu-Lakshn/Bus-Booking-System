const mysql = require('mysql2/promise');
require('dotenv').config({ path: '../../.env' });

async function updateBusNames() {
    try {
        const connection = await mysql.createConnection({
            host: process.env.DB_HOST || 'localhost',
            user: process.env.DB_USER || 'root',
            password: process.env.DB_PASSWORD || '',
            database: process.env.DB_NAME || 'ridesmart_db'
        });

        // Update buses with empty/null names to have a default name
        const [result] = await connection.execute(
            "UPDATE buses SET name = CONCAT('Bus ', bus_number) WHERE name IS NULL OR name = ''"
        );

        console.log('Updated buses:', result.affectedRows);
        await connection.end();
    } catch (error) {
        console.error('Error:', error);
    }
}

updateBusNames();
