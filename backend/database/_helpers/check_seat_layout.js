const db = require('../../src/config/db');

async function checkBusLayouts() {
    try {
        const [buses] = await db.execute('SELECT id, bus_number, type, seat_count, seat_layout_json FROM buses');
        console.log('Current Bus Layouts:');
        console.log(JSON.stringify(buses, null, 2));
        process.exit(0);
    } catch (error) {
        console.error('Error fetching buses:', error);
        process.exit(1);
    }
}

checkBusLayouts();
