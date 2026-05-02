const express = require('express');
const pool = require('../config/database');
const authMiddleware = require('../middleware/auth');
const router = express.Router();

router.get('/', async (req, res) => {
    try {
        const result = await pool.query('SELECT * FROM jobs WHERE status = $1', ['active']);
        res.json(result.rows);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

router.post('/apply', authMiddleware, async (req, res) => {
    const { jobId } = req.body;
    try {
        const candidateResult = await pool.query('SELECT id FROM candidates WHERE user_id = $1', [req.userId]);
        if (candidateResult.rows.length === 0) return res.status(400).json({ error: 'No candidate profile' });
        
        await pool.query('INSERT INTO applications (candidate_id, job_id) VALUES ($1, $2) ON CONFLICT DO NOTHING', 
            [candidateResult.rows[0].id, jobId]);
        res.json({ message: 'Application submitted' });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

module.exports = router;
