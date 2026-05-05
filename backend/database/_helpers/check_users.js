const mysql = require('mysql2/promise');
require('dotenv').config({ path: '../../.env' }); // Adjust path to .env

async function checkUsers() {
    try {
        const connection = await mysql.createConnection({
            host: process.env.DB_HOST || 'localhost',
            user: process.env.DB_USER || 'root',
            password: process.env.DB_PASSWORD || '',
            database: process.env.DB_NAME || 'ridesmart_db'
        });

        const [rows] = await connection.execute(
            "SELECT id, name, email, role, status, password_hash FROM users WHERE email IN ('admin@ridesmart.com', 'operator@ridesmart.com')"
        );

        console.log('Users found:', rows);
        await connection.end();
    } catch (error) {
        console.error('Error:', error);
    }
}

checkUsers();
