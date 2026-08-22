const jwt = require('jsonwebtoken');

const JWT_SECRET = process.env.JWT_SECRET || 'ridesmart_super_secret_jwt_key_2026';

const generateToken = (payload) => {
    return jwt.sign(payload, JWT_SECRET, { expiresIn: '24h' });
};

const verifyToken = (token) => {
    try {
        return jwt.verify(token, JWT_SECRET);
    } catch (error) {
        return null;
    }
};

module.exports = { generateToken, verifyToken };
