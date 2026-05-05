const mysql = require('mysql2/promise');
require('dotenv').config({ path: '../../.env' });

async function checkRoutes() {
    try {
        const connection = await mysql.createConnection({
            host: process.env.DB_HOST || 'localhost',
            user: process.env.DB_USER || 'root',
            password: process.env.DB_PASSWORD || '',
            database: process.env.DB_NAME || 'ridesmart_db'
        });

        // Check for Route Number 15
        const [routeNum] = await connection.execute(
            "SELECT * FROM routes WHERE route_number = '15'"
        );
        console.log('Route Number 15:', routeNum);

        // Check for Colombo to Vavuniya
        // First get location IDs
        const [locs] = await connection.execute(
            "SELECT id, name FROM locations WHERE name IN ('Colombo', 'Vavuniya')"
        );
        console.log('Locations:', locs);

        const colomboId = locs.find(l => l.name === 'Colombo')?.id;
        const vavuniyaId = locs.find(l => l.name === 'Vavuniya')?.id;

        if (colomboId && vavuniyaId) {
            const [routePath] = await connection.execute(
                "SELECT * FROM routes WHERE from_location_id = ? AND to_location_id = ?",
                [colomboId, vavuniyaId]
            );
            console.log('Route Colombo->Vavuniya:', routePath);
        }

        await connection.end();
    } catch (error) {
        console.error('Error:', error);
    }
}

checkRoutes();
