const axios = require('axios');

async function testLiveBackend() {
    const liveUrl = 'https://smart-bus-backend-seven.vercel.app/api/v1';
    console.log('Testing live Vercel backend at:', liveUrl);

    try {
        // 1. Test Login
        console.log('\n--- 1. Testing Admin Login ---');
        const loginRes = await axios.post(`${liveUrl}/auth/login`, {
            email: 'admin@ridesmart.com',
            password: 'admin123'
        });
        console.log('Login Response Status:', loginRes.status);
        console.log('User Role:', loginRes.data.user?.role);
        const token = loginRes.data.token;
        console.log('Token received:', token ? 'YES' : 'NO');

        // 2. Test Get Operator Schedules
        console.log('\n--- 2. Testing Get Operator Schedules ---');
        const schedulesRes = await axios.get(`${liveUrl}/operator/schedules`, {
            headers: { Authorization: `Bearer ${token}` }
        });
        console.log('Schedules Response Status:', schedulesRes.status);
        console.log('Schedules Count:', schedulesRes.data.schedules?.length);
        console.log('First Schedule Sample:', schedulesRes.data.schedules?.[0]);

    } catch (error) {
        console.error('❌ Live API Test Failed!');
        if (error.response) {
            console.error('Status:', error.response.status);
            console.error('Data:', error.response.data);
        } else {
            console.error('Error:', error.message);
        }
    }
}

testLiveBackend();
