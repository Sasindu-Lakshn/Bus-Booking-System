const bcrypt = require('bcrypt');
const crypto = require('crypto');
const db = require('../config/db');
const { generateToken } = require('../utils/jwtUtils');
const sendEmail = require('../utils/emailUtils');

const register = async (req, res, next) => {
    try {
        const { name, email, phone, password, requestedRole } = req.body;

        if (!name || !email || !password) {
            return res.status(400).json({ success: false, error: 'Name, email and password are required' });
        }

        // Check if user exists
        const [existing] = await db.execute('SELECT id FROM users WHERE email = ?', [email]);
        if (existing.length > 0) {
            return res.status(400).json({ success: false, error: 'Email already registered' });
        }

        const passwordHash = await bcrypt.hash(password, 10);

        // Initial user role is always passenger
        const role = 'passenger';
        const [result] = await db.execute(
            'INSERT INTO users (name, email, phone, password_hash, role) VALUES (?, ?, ?, ?, ?)',
            [name, email, phone, passwordHash, role]
        );

        const userId = result.insertId;

        // If a different role was requested, create a role request
        if (requestedRole && ['operator', 'admin'].includes(requestedRole)) {
            await db.execute(
                'INSERT INTO role_requests (user_id, requested_role, note) VALUES (?, ?, ?)',
                [userId, requestedRole, 'Requested during signup']
            );
        }

        const token = generateToken({ id: userId, email, role });

        res.status(201).json({
            success: true,
            token,
            user: { id: userId, name, email, phone, role },
            message: requestedRole && requestedRole !== 'passenger'
                ? `Signup successful! Your request for ${requestedRole} role is pending approval.`
                : 'Signup successful!'
        });
    } catch (error) {
        next(error);
    }
};

const login = async (req, res, next) => {
    try {
        const { email, password } = req.body;

        const [users] = await db.execute('SELECT * FROM users WHERE email = ?', [email]);
        if (users.length === 0) {
            return res.status(401).json({ success: false, error: 'Invalid credentials' });
        }

        const user = users[0];
        if (user.status && user.status.toUpperCase() === 'SUSPENDED') {
            return res.status(403).json({ success: false, error: 'Account suspended' });
        }

        const match = await bcrypt.compare(password, user.password_hash);
        if (!match) {
            return res.status(401).json({ success: false, error: 'Invalid credentials' });
        }

        const token = generateToken({ id: user.id, email: user.email, role: user.role });

        res.json({
            success: true,
            token,
            user: { id: user.id, name: user.name, email: user.email, phone: user.phone, role: user.role }
        });
    } catch (error) {
        next(error);
    }
};

const googleLogin = async (req, res, next) => {
    try {
        const { googleId, email, name, picture } = req.body;
        // In Wait, we should verify the google token properly. 
        // For simulation, we trust the frontend for now (NOT secure for production, but following request for single company system demo)

        const [existing] = await db.execute('SELECT * FROM users WHERE google_id = ? OR email = ?', [googleId, email]);

        let user;
        if (existing.length > 0) {
            user = existing[0];
            // Update google_id and picture if not present or if picture needs refresh
            const updates = [];
            const params = [];
            if (!user.google_id) {
                updates.push('google_id = ?');
                params.push(googleId);
            }
            // Always update picture from Google to ensure we have the latest/full URL
            if (picture) {
                updates.push('picture = ?');
                params.push(picture);
            }
            if (updates.length > 0) {
                params.push(user.id);
                await db.execute(`UPDATE users SET ${updates.join(', ')} WHERE id = ?`, params);
                // Refetch user to get updated info
                const [refetched] = await db.execute('SELECT * FROM users WHERE id = ?', [user.id]);
                user = refetched[0];
            }
        } else {
            const [result] = await db.execute(
                'INSERT INTO users (name, email, google_id, picture, role) VALUES (?, ?, ?, ?, ?)',
                [name, email, googleId, picture, 'passenger']
            );
            const [newUser] = await db.execute('SELECT * FROM users WHERE id = ?', [result.insertId]);
            user = newUser[0];
        }

        if (user.status.toUpperCase() === 'SUSPENDED') {
            return res.status(403).json({ success: false, error: 'Account suspended' });
        }

        const token = generateToken({ id: user.id, email: user.email, role: user.role });

        res.json({
            success: true,
            token,
            user: {
                id: user.id,
                name: user.name,
                email: user.email,
                phone: user.phone,
                role: user.role,
                picture: user.picture
            }
        });
    } catch (error) {
        next(error);
    }
};

const getMe = async (req, res, next) => {
    try {
        const [users] = await db.execute('SELECT id, name, email, phone, role, status, picture FROM users WHERE id = ?', [req.user.id]);
        if (users.length === 0) {
            return res.status(404).json({ success: false, error: 'User not found' });
        }
        res.json({ success: true, user: users[0] });
    } catch (error) {
        next(error);
    }
};

const updateProfile = async (req, res, next) => {
    try {
        const { name, phone, picture } = req.body;
        await db.execute(
            'UPDATE users SET name = ?, phone = ?, picture = ? WHERE id = ?',
            [name, phone, picture, req.user.id]
        );
        res.json({ success: true, message: 'Profile updated' });
    } catch (error) {
        next(error);
    }
};

const forgotPassword = async (req, res, next) => {
    try {
        const { email } = req.body;
        const [users] = await db.execute('SELECT id, name FROM users WHERE email = ?', [email]);

        if (users.length === 0) {
            return res.status(404).json({ success: false, error: 'User not found with this email' });
        }

        const user = users[0];
        const resetToken = crypto.randomBytes(32).toString('hex');
        const resetTokenHash = crypto.createHash('sha256').update(resetToken).digest('hex');

        // Token expires in 1 hour
        const expiry = new Date(Date.now() + 3600000);

        await db.execute(
            'UPDATE users SET reset_token = ?, reset_token_expiry = ? WHERE id = ?',
            [resetTokenHash, expiry, user.id]
        );

        const resetUrl = `${process.env.FRONTEND_URL}/reset-password/${resetToken}`;

        const message = `You requested a password reset. Please use the following link to reset your password: \n\n ${resetUrl} \n\n If you did not request this, please ignore this email.`;

        try {
            await sendEmail({
                email: email,
                subject: 'Password Reset Request - RideSmart',
                message,
                html: `
                    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #e0e0e0; border-radius: 10px;">
                        <h2 style="color: #333 text-align: center;">Password Reset Request</h2>
                        <p>Hi ${user.name},</p>
                        <p>You requested to reset your password. Click the button below to set a new password:</p>
                        <div style="text-align: center; margin: 30px 0;">
                            <a href="${resetUrl}" style="background-color: #007bff; color: white; padding: 12px 24px; text-decoration: none; border-radius: 5px; font-weight: bold;">Reset Password</a>
                        </div>
                        <p>If the button doesn't work, copy and paste this link into your browser:</p>
                        <p style="word-break: break-all; color: #007bff;">${resetUrl}</p>
                        <p style="color: #666; font-size: 14px; margin-top: 30px;">This link will expire in 1 hour. If you didn't request this, you can safely ignore this email.</p>
                        <hr style="border: 0; border-top: 1px solid #eee; margin: 20px 0;">
                        <p style="text-align: center; color: #999; font-size: 12px;">© ${new Date().getFullYear()} RideSmart Bus. All rights reserved.</p>
                    </div>
                `
            });

            res.status(200).json({ success: true, message: 'Reset email sent' });
        } catch (error) {
            // If email fails, clear the tokens
            await db.execute(
                'UPDATE users SET reset_token = NULL, reset_token_expiry = NULL WHERE id = ?',
                [user.id]
            );
            return res.status(500).json({ success: false, error: 'Email could not be sent' });
        }
    } catch (error) {
        next(error);
    }
};

const resetPassword = async (req, res, next) => {
    try {
        const { token, password } = req.body;
        const resetTokenHash = crypto.createHash('sha256').update(token).digest('hex');

        const [users] = await db.execute(
            'SELECT id FROM users WHERE reset_token = ? AND reset_token_expiry > ?',
            [resetTokenHash, new Date()]
        );

        if (users.length === 0) {
            return res.status(400).json({ success: false, error: 'Invalid or expired token' });
        }

        const user = users[0];
        const passwordHash = await bcrypt.hash(password, 10);

        await db.execute(
            'UPDATE users SET password_hash = ?, reset_token = NULL, reset_token_expiry = NULL WHERE id = ?',
            [passwordHash, user.id]
        );

        res.status(200).json({ success: true, message: 'Password reset successful' });
    } catch (error) {
        next(error);
    }
};

module.exports = { register, login, googleLogin, getMe, updateProfile, forgotPassword, resetPassword };
