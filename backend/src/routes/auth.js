const express = require('express');
const bcrypt = require('bcryptjs');
const pool = require('../config/database');
const { generateToken } = require('../utils/jwt');
const router = express.Router();

// ── Register ─────────────────────────────────────────────────────────────────
router.post('/register', async (req, res) => {
    const { email, password, name, role } = req.body;

    // Block admin self-registration
    if (!['student', 'company'].includes(role)) {
        return res.status(400).json({ error: 'Invalid role. You can only register as a Student or Company.' });
    }

    if (!email || !password || !name) {
        return res.status(400).json({ error: 'Please fill in all required fields.' });
    }

    if (password.length < 6) {
        return res.status(400).json({ error: 'Password must be at least 6 characters long.' });
    }

    const client = await pool.connect();
    try {
        // Check duplicate email
        const existing = await client.query('SELECT id FROM users WHERE email = $1', [email]);
        if (existing.rows.length > 0) {
            return res.status(400).json({ error: 'This email is already registered. Please sign in or use a different email.' });
        }

        await client.query('BEGIN');

        const roleResult = await client.query('SELECT id FROM roles WHERE name = $1', [role]);
        if (roleResult.rows.length === 0) {
            return res.status(400).json({ error: 'Invalid role selected.' });
        }

        const hashedPassword = await bcrypt.hash(password, 10);

        const userResult = await client.query(
            'INSERT INTO users (email, password, name, role_id) VALUES ($1, $2, $3, $4) RETURNING id, email, name',
            [email, hashedPassword, name, roleResult.rows[0].id]
        );
        const user = userResult.rows[0];

        if (role === 'student') {
            await client.query(
                'INSERT INTO candidates (user_id, skills) VALUES ($1, $2)',
                [user.id, '[]']
            );
        }

        await client.query('COMMIT');

        const token = generateToken(user.id, role);
        res.status(201).json({
            user: { id: user.id, email: user.email, name: user.name, role },
            token
        });
    } catch (error) {
        await client.query('ROLLBACK');
        console.error('Registration error:', error);
        res.status(500).json({ error: 'Registration failed. Please try again.' });
    } finally {
        client.release();
    }
});

// ── Login ─────────────────────────────────────────────────────────────────────
router.post('/login', async (req, res) => {
    const { email, password, role } = req.body;

    if (!email || !password) {
        return res.status(400).json({ error: 'Please enter your email and password.' });
    }

    try {
        const userResult = await pool.query(
            `SELECT u.id, u.email, u.password, u.name, r.name as role
             FROM users u
             JOIN roles r ON u.role_id = r.id
             WHERE u.email = $1`,
            [email]
        );

        if (userResult.rows.length === 0) {
            return res.status(401).json({ error: 'No account found with this email address.' });
        }

        const user = userResult.rows[0];

        // Validate role matches (skip for admin since they can only log in directly)
        if (role && role !== 'admin' && user.role !== role) {
            return res.status(401).json({
                error: `This account is registered as a ${user.role}, not a ${role}. Please select the correct role on the login page.`
            });
        }

        const isValid = await bcrypt.compare(password, user.password);
        if (!isValid) {
            return res.status(401).json({ error: 'Incorrect password. Please try again.' });
        }

        const token = generateToken(user.id, user.role);
        res.json({
            user: { id: user.id, email: user.email, name: user.name, role: user.role },
            token
        });
    } catch (error) {
        console.error('Login error:', error);
        res.status(500).json({ error: 'Login failed. Please try again.' });
    }
});

module.exports = router;