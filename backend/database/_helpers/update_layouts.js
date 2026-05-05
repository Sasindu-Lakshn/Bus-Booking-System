const db = require('../../src/config/db');

async function updateBusLayouts() {
    try {
        const layout = JSON.stringify({ rows: 10, cols: 5 });
        // Update all buses to have 10 rows and 5 columns (2*3 layout)
        // Also update seat_count to 50 (10 * 5)
        const [result] = await db.execute(
            'UPDATE buses SET seat_layout_json = ?, seat_count = 50'
            , [layout]);

        console.log(`Updated ${result.affectedRows} buses to 2*3 layout (10 rows, 5 cols).`);
        process.exit(0);
    } catch (error) {
        console.error('Error updating buses:', error);
        process.exit(1);
    }
}

updateBusLayouts();
