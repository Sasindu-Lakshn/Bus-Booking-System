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

        const [indexes] = await connection.execute(
            `SELECT INDEX_NAME, COLUMN_NAME, NON_UNIQUE 
             FROM information_schema.STATISTICS 
             WHERE TABLE_SCHEMA = ? AND TABLE_NAME = 'routes' AND NON_UNIQUE = 0 
             AND INDEX_NAME != 'PRIMARY'`,
            [process.env.DB_NAME || 'ridesmart_db']
        );

        console.log('Unique Indexes:', JSON.stringify(indexes, null, 2));
        await connection.end();
    } catch (error) {
        console.error('Error:', error);
    }
}

findConstraint();
