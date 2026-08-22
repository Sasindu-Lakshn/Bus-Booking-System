require('dotenv').config();
const express = require('express');
const cors = require('cors');
const morgan = require('morgan');
const { errorHandler } = require('./src/middlewares/errorMiddleware');

const app = express();

// Middleware
app.use(cors());
app.use(express.json());
app.use(morgan('dev'));

// COOP and COEP headers for Google Login
app.use((req, res, next) => {
    // These headers are required for Google One Tap and some Google Login features
    res.setHeader('Cross-Origin-Opener-Policy', 'same-origin-allow-popups');
    res.setHeader('Cross-Origin-Embedder-Policy', 'require-corp'); // Optional but recommended with COOP
    res.setHeader('Cross-Origin-Resource-Policy', 'cross-origin');
    next();
});

app.get('/api/v1/health', async (req, res) => {
    try {
        const db = require('./src/config/db');
        await db.execute('SELECT 1');
        res.status(200).json({
            status: 'OK',
            message: 'RideSmart API is running',
            database: 'Connected'
        });
    } catch (error) {
        console.error('Database Health Check Failed:', error.message);
        res.status(500).json({
            status: 'ERROR',
            message: 'RideSmart API is running but database is disconnected',
            error: error.message,
            hint: 'Please ensure MySQL service is running and ridesmart_db exists.'
        });
    }
});

// Routes
app.use('/api/v1/health', (req, res) => res.json({ status: 'OK' }));
app.use('/api/v1/auth', require('./src/routes/authRoutes'));
app.use('/api/v1/role-requests', require('./src/routes/roleRequestRoutes'));
app.use('/api/v1/locations', require('./src/routes/locationRoutes'));
app.use('/api/v1/routes', require('./src/routes/routeRoutes'));
app.use('/api/v1/buses', require('./src/routes/busRoutes'));
app.use('/api/v1/schedules', require('./src/routes/scheduleRoutes'));
app.use('/api/v1/bookings', require('./src/routes/bookingRoutes'));
app.use('/api/v1/operator', require('./src/routes/operatorRoutes'));
app.use('/api/v1/admin', require('./src/routes/adminRoutes'));
app.use('/api/v1/ai', require('./src/routes/aiRoutes'));

// Error handling
app.use(errorHandler);

const PORT = process.env.PORT || 5000;
if (process.env.NODE_ENV !== 'production' || !process.env.VERCEL) {
    app.listen(PORT, () => {
        console.log(`Server running on port ${PORT}`);
    });
}

module.exports = app;
