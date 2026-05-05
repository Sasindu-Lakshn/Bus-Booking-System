const db = require('./src/config/db');
const fs = require('fs');

async function checkSchema() {
    try {
        const [rows] = await db.execute('SHOW COLUMNS FROM buses');
        let output = 'COLUMNS IN BUSES TABLE:\n';
        rows.forEach(col => {
            output += `- ${col.Field} (${col.Type})\n`;
        });
        fs.writeFileSync('db_cols_final.txt', output);
        process.exit(0);
    } catch (error) {
        fs.writeFileSync('db_cols_final.txt', 'ERROR: ' + error.message);
        process.exit(1);
    }
}

checkSchema();
