const db = require('../../src/config/db');

async function checkUserPhone() {
    try {
        const email = 'sasindu125lakshan@gmail.com';
        const [users] = await db.execute('SELECT id, name, email, phone FROM users WHERE email = ?', [email]);
        if (users.length > 0) {
            console.log('User found:', users[0]);
        } else {
            console.log('User not found');
        }
        process.exit(0);
    } catch (error) {
        console.error('Error fetching user:', error);
        process.exit(1);
    }
}

checkUserPhone();
