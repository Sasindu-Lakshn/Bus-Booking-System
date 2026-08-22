const mysql = require('mysql2/promise');
const fs = require('fs');
const path = require('path');
require('dotenv').config();

async function setupCloudDB() {
    console.log('Connecting to Cloud MySQL database...');
    console.log(`Host: ${process.env.DB_HOST}:${process.env.DB_PORT || 3306}`);

    let connection;
    try {
        connection = await mysql.createConnection({
            host: process.env.DB_HOST,
            user: process.env.DB_USER,
            password: process.env.DB_PASSWORD,
            database: process.env.DB_NAME,
            port: process.env.DB_PORT || 3306,
            multipleStatements: true,
            connectTimeout: 30000
        });

        console.log('✅ Connected to Cloud Database successfully!');

        // 1. Run base schema.sql
        const schemaPath = path.join(__dirname, 'schema.sql');
        if (fs.existsSync(schemaPath)) {
            console.log('Executing base schema.sql...');
            let schemaSql = fs.readFileSync(schemaPath, 'utf8');
            // Remove CREATE DATABASE & USE lines if present to prevent changing database
            schemaSql = schemaSql.replace(/CREATE DATABASE[^\n]*\n?/gi, '');
            schemaSql = schemaSql.replace(/USE [^\n]*\n?/gi, '');

            await connection.query(schemaSql);
            console.log('✅ Base tables created successfully!');
        }

        // 2. Run migrations
        console.log('Running migrations...');
        await connection.query(`
            CREATE TABLE IF NOT EXISTS migrations (
                id INT AUTO_INCREMENT PRIMARY KEY,
                filename VARCHAR(255) NOT NULL UNIQUE,
                executed_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            )
        `);

        const migrationsDir = path.join(__dirname, 'migrations');
        if (fs.existsSync(migrationsDir)) {
            const files = fs.readdirSync(migrationsDir)
                .filter(f => f.endsWith('.sql'))
                .sort();

            const [executed] = await connection.query('SELECT filename FROM migrations');
            const executedFiles = executed.map(row => row.filename);

            for (const file of files) {
                if (executedFiles.includes(file)) {
                    continue;
                }
                console.log(`Applying migration: ${file}`);
                const sql = fs.readFileSync(path.join(migrationsDir, file), 'utf8');
                try {
                    await connection.query(sql);
                    await connection.query('INSERT INTO migrations (filename) VALUES (?)', [file]);
                } catch (err) {
                    if (err.code === 'ER_DUP_FIELDNAME' || err.code === 'ER_DUP_KEYNAME') {
                        await connection.query('INSERT INTO migrations (filename) VALUES (?)', [file]);
                    } else {
                        console.warn(`Migration note (${file}): ${err.message}`);
                    }
                }
            }
        }
        console.log('✅ Migrations completed!');

        // 3. Run seed script
        console.log('Running seed data...');
        await connection.end();

        // Run seed module
        require('./seed');

    } catch (error) {
        console.error('❌ Cloud Database Setup failed:', error.message);
        if (connection) await connection.end();
    }
}

setupCloudDB();
