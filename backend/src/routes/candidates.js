const express = require('express');
const pool = require('../config/database');
const authMiddleware = require('../middleware/auth');
const router = express.Router();

router.get('/profile', authMiddleware, async (req, res) => {
    try {
        const userResult = await pool.query('SELECT id, email, name FROM users WHERE id = $1', [req.userId]);
        const candidateResult = await pool.query('SELECT * FROM candidates WHERE user_id = $1', [req.userId]);
        res.json({ ...userResult.rows[0], ...candidateResult.rows[0] });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

router.put('/skills', authMiddleware, async (req, res) => {
    const { skills } = req.body;
    try {
        await pool.query('UPDATE candidates SET skills = $1 WHERE user_id = $2', [JSON.stringify(skills), req.userId]);
        res.json({ message: 'Skills updated successfully' });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

module.exports = router;
