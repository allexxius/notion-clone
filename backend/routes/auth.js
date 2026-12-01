
import express from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import db from '../db.js';
import { verifyToken } from '../middleware/auth.js';

const router = express.Router();

// REGISTER
router.post('/register', async (req, res) => {
    try {
        const { name, email, password } = req.body;

        if (!name || !email || !password) {
            return res.status(400).json({
                message: 'All fields are required.'
            });
        }

        const username = name.trim();
        const userEmail = email.trim().toLowerCase();

        if (username.length === 0) {
            return res.status(400).json({
                message: 'Name cannot be empty.'
            });
        }

        if (password.length < 8) {
            return res.status(400).json({
                message: 'Password must be at least 8 characters.'
            });
        }

        // Check if username or email already exists
        const [existingUsers] = await db.execute(
            'SELECT id FROM users WHERE username = ? OR email = ?',
            [username, userEmail]
        );

        if (existingUsers.length > 0) {
            return res.status(409).json({
                message: 'Username or email is already in use.'
            });
        }

        // Hash password
        const passwordHash = await bcrypt.hash(password, 12);

        // Create user
        const [result] = await db.execute(
            `INSERT INTO users (username, email, password_hash)
             VALUES (?, ?, ?)`,
            [username, userEmail, passwordHash]
        );

        const userId = result.insertId;

        // Generate JWT
        const token = jwt.sign(
            { id: userId },
            process.env.JWT_SECRET,
            { expiresIn: '7d' }
        );

        res.status(201).json({
            message: 'Account created successfully.',
            token,
            user: {
                id: userId,
                name: username,
                email: userEmail
            }
        });

    } catch (error) {
        console.error('Registration error:', error);

        res.status(500).json({
            message: 'Could not create account.'
        });
    }
});


// LOGIN
router.post('/login', async (req, res) => {
    try {
        const { name, password } = req.body;

        if (!name || !password) {
            return res.status(400).json({
                message: 'Name and password are required.'
            });
        }

        const [users] = await db.execute(
            'SELECT * FROM users WHERE username = ?',
            [name.trim()]
        );

        if (users.length === 0) {
            return res.status(401).json({
                message: 'Invalid username or password.'
            });
        }

        const user = users[0];

        // Verify password
        const passwordMatch = await bcrypt.compare(
            password,
            user.password_hash
        );

        if (!passwordMatch) {
            return res.status(401).json({
                message: 'Invalid username or password.'
            });
        }

        // Generate JWT
        const token = jwt.sign(
            { id: user.id },
            process.env.JWT_SECRET,
            { expiresIn: '7d' }
        );

        res.json({
            message: 'Login successful.',
            token,
            user: {
                id: user.id,
                name: user.username,
                email: user.email
            }
        });

    } catch (error) {
        console.error('Login error:', error);

        res.status(500).json({
            message: 'Could not log in.'
        });
    }
});


// UPDATE USER PROFILE AND PASSWORD
router.put('/profile', verifyToken, async (req, res) => {
    try {
        const { name, email, currentPassword, newPassword, confirmPassword } = req.body;

        const username = name?.trim();
        const userEmail = email?.trim().toLowerCase();

        if (!username || !userEmail) {
            return res.status(400).json({
                message: 'Name and email are required.'
            });
        }

        // Get current user
        const [users] = await db.execute(
            'SELECT * FROM users WHERE id = ?',
            [req.user.id]
        );

        if (users.length === 0) {
            return res.status(404).json({
                message: 'User not found.'
            });
        }

        const user = users[0];

        // Check whether username or email is already used
        const [existingUsers] = await db.execute(
            `SELECT id FROM users
             WHERE (username = ? OR email = ?) AND id != ?`,
            [username, userEmail, req.user.id]
        );

        if (existingUsers.length > 0) {
            return res.status(409).json({
                message: 'Username or email is already in use.'
            });
        }

        let passwordHash = user.password_hash;

        // Change password if requested
        const wantsPasswordChange = currentPassword || newPassword || confirmPassword;

        if (wantsPasswordChange) {
            if (!currentPassword || !newPassword || !confirmPassword) {
                return res.status(400).json({
                    message: 'Complete all password fields.'
                });
            }

            if (newPassword.length < 8) {
                return res.status(400).json({
                    message: 'New password must be at least 8 characters.'
                });
            }

            if (newPassword !== confirmPassword) {
                return res.status(400).json({
                    message: 'New passwords do not match.'
                });
            }

            const passwordMatch = await bcrypt.compare(
                currentPassword,
                user.password_hash
            );

            if (!passwordMatch) {
                return res.status(400).json({
                    message: 'Current password is incorrect.'
                });
            }

            passwordHash = await bcrypt.hash(newPassword, 12);
        }

        // Update database
        await db.execute(
            `UPDATE users
             SET username = ?, email = ?, password_hash = ?
             WHERE id = ?`,
            [username, userEmail, passwordHash, req.user.id]
        );

        res.json({
            message: 'Profile updated successfully.',
            user: {
                id: user.id,
                name: username,
                email: userEmail
            }
        });

    } catch (error) {
        console.error('Profile update error:', error);

        if (error.code === 'ER_DUP_ENTRY') {
            return res.status(409).json({
                message: 'Username or email is already in use.'
            });
        }

        res.status(500).json({
            message: 'Could not update profile.'
        });
    }
});


// DELETE USER ACCOUNT
router.delete('/profile', verifyToken, async (req, res) => {
    try {
        const { currentPassword } = req.body;

        if (!currentPassword) {
            return res.status(400).json({
                message: 'Current password is required.'
            });
        }

        const [users] = await db.execute(
            'SELECT * FROM users WHERE id = ?',
            [req.user.id]
        );

        if (users.length === 0) {
            return res.status(404).json({
                message: 'User not found.'
            });
        }

        const passwordMatch = await bcrypt.compare(
            currentPassword,
            users[0].password_hash
        );

        if (!passwordMatch) {
            return res.status(400).json({
                message: 'Current password is incorrect.'
            });
        }

        await db.execute(
            'DELETE FROM users WHERE id = ?',
            [req.user.id]
        );

        res.json({
            message: 'Account deleted successfully.'
        });

    } catch (error) {
        console.error('Account deletion error:', error);

        res.status(500).json({
            message: 'Could not delete the account.'
        });
    }
});


export default router;
