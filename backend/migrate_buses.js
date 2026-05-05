const db = require('./src/config/db');

async function migrate() {
    try {
        console.log('Migrating buses table...');

        // Check if name column exists
        const [cols] = await db.execute('SHOW COLUMNS FROM buses');
        const hasName = cols.some(c => c.Field === 'name');
        const hasStatus = cols.some(c => c.Field === 'status');

        if (!hasName) {
            console.log('Adding name column...');
            await db.execute('ALTER TABLE buses ADD COLUMN name VARCHAR(255) AFTER bus_number');
        }

        if (!hasStatus) {
            console.log('Adding status column...');
            await db.execute("ALTER TABLE buses ADD COLUMN status ENUM('active', 'inactive') DEFAULT 'active' AFTER seat_count");
        }

        console.log('Updating type ENUM...');
        await db.execute("ALTER TABLE buses MODIFY COLUMN type ENUM('AC', 'Non-AC', 'LUXURY', 'SUPER_LUXURY', 'SEMI_LUXURY', 'NORMAL') NOT NULL");

        console.log('Migration successful!');
        process.exit(0);
    } catch (error) {
        console.error('Migration failed:', error);
        process.exit(1);
    }
}

migrate();
