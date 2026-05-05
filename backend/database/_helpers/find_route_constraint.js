const mysql = require('mysql2/promise');
require('dotenv').config({ path: '../../.env' });

async function findConstraint() {
    try {
        const connection = await mysql.createConnection({
            host: process.env.DB_HOST || 'localhost',
            user: process.env.DB_USER || 'root',
            password: process.env.DB_PASSWORD || '',
            database: process.env.DB_NAME || 'ridesmart_db'
        });

        const [rows] = await connection.execute(
            `SELECT CONSTRAINT_NAME 
             FROM information_schema.KEY_COLUMN_USAGE 
             WHERE TABLE_SCHEMA = ? AND TABLE_NAME = 'routes' AND COLUMN_NAME = 'from_location_id' 
             AND REFERENCED_TABLE_NAME IS NULL`, // Filter out FKs usually
            [process.env.DB_NAME || 'ridesmart_db']
        );

        // Better query to list all indexes
        const [indexes] = await connection.execute(
            `SHOW INDEX FROM routes`
        );

        console.log('Indexes:', indexes);
        await connection.end();
    } catch (error) {
        console.error('Error:', error);
    }
}

findConstraint();
