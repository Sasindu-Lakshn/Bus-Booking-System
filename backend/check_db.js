const db = require('./src/config/db');

async function checkSchema() {
    try {
        console.log('--- BUSES TABLE COLUMNS ---');
        const [rows] = await db.execute('SHOW COLUMNS FROM buses');
        rows.forEach(col => console.log(`Column: ${col.Field}, Type: ${col.Type}`));
        console.log('---------------------------');
        process.exit(0);
    } catch (error) {
        console.error('Error:', error);
        process.exit(1);
    }
}

checkSchema();
