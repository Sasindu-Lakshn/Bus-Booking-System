const mysql = require('mysql2/promise');
const fs = require('fs');
const path = require('path');
require('dotenv').config();

async function migrate() {
    const connection = await mysql.createConnection({
        host: process.env.DB_HOST || 'localhost',
        user: process.env.DB_USER || 'root',
        password: process.env.DB_PASSWORD || '',
        database: process.env.DB_NAME || 'ridesmart_db',
        port: process.env.DB_PORT || 3306,
        multipleStatements: true
    });

    try {
        console.log('Migration started...');

        // Create migrations table if not exists
        await connection.query(`
            CREATE TABLE IF NOT EXISTS migrations (
                id INT AUTO_INCREMENT PRIMARY KEY,
                filename VARCHAR(255) NOT NULL UNIQUE,
                executed_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            )
        `);

        const migrationsDir = path.join(__dirname, 'migrations');
        const files = fs.readdirSync(migrationsDir)
            .filter(f => f.endsWith('.sql'))
            .sort();

        // Get executed migrations
        const [executed] = await connection.query('SELECT filename FROM migrations');
        const executedFiles = executed.map(row => row.filename);

        for (const file of files) {
            if (executedFiles.includes(file)) {
                console.log(`Skipping already executed migration: ${file}`);
                continue;
            }

            console.log(`Running migration: ${file}`);
            const sql = fs.readFileSync(path.join(migrationsDir, file), 'utf8');

            try {
                await connection.query(sql);
                await connection.query('INSERT INTO migrations (filename) VALUES (?)', [file]);
                console.log(`Successfully executed: ${file}`);
            } catch (err) {
                // If it's a duplicate column error, we might want to mark it as done anyway 
                // but it's safer to let the user know.
                if (err.code === 'ER_DUP_FIELDNAME' || err.code === 'ER_DUP_KEYNAME') {
                    console.log(`Note: ${file} contained elements already in DB. Marking as executed.`);
                    await connection.query('INSERT INTO migrations (filename) VALUES (?)', [file]);
                } else {
                    throw err;
                }
            }
        }

        console.log('All pending migrations completed successfully!');
    } catch (error) {
        console.error('Migration failed:', error);
    } finally {
        await connection.end();
    }
}

migrate();
