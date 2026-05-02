const express = require('express');
const bcrypt = require('bcryptjs');
const pool = require('../config/database');
const { generateToken } = require('../utils/jwt');
const router = express.Router();

router.post('/register', async (req, res) => {
    const { email, password, name, role, skills } = req.body;
    try {
        const hashedPassword = await bcrypt.hash(password, 10);
        const roleResult = await pool.query('SELECT id FROM roles WHERE name = $1', [role]);
        if (roleResult.rows.length === 0) return res.status(400).json({ error: 'Invalid role' });
        
        const userResult = await pool.query(
            'INSERT INTO users (email, password, name, role_id) VALUES ($1, $2, $3, $4) RETURNING id, email, name',
            [email, hashedPassword, name, roleResult.rows[0].id]
        );
        const user = userResult.rows[0];
        
        if (role === 'student') {
            await pool.query('INSERT INTO candidates (user_id, skills) VALUES ($1, $2)', [user.id, skills || '[]']);
        }
        
        const token = generateToken(user.id, role);
        res.status(201).json({ user: { id: user.id, email: user.email, name: user.name, role }, token });
    } catch (error) {
        console.error(error);
        res.status(400).json({ error: error.message });
    }
});

router.post('/login', async (req, res) => {
    const { email, password } = req.body;
    try {
        const userResult = await pool.query(
            `SELECT u.id, u.email, u.password, u.name, r.name as role 
             FROM users u JOIN roles r ON u.role_id = r.id WHERE u.email = $1`,
            [email]
        );
        if (userResult.rows.length === 0) return res.status(401).json({ error: 'Invalid credentials' });
        
        const user = userResult.rows[0];
        const isValid = await bcrypt.compare(password, user.password);
        if (!isValid) return res.status(401).json({ error: 'Invalid credentials' });
        
        const token = generateToken(user.id, user.role);
        res.json({ user: { id: user.id, email: user.email, name: user.name, role: user.role }, token });
    } catch (error) {
        res.status(500).json({ error: 'Server error' });
    }
});

module.exports = router;
