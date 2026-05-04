const express = require('express');
const pool = require('../config/database');
const authMiddleware = require('../middleware/auth');
const router = express.Router();

// Get favourites
router.get('/', authMiddleware, async (req, res) => {
    try {
        const result = await pool.query(`
            SELECT c.*
            FROM favourite_courses fc
            JOIN courses c ON fc.course_id = c.id
            WHERE fc.user_id = $1
            ORDER BY fc.created_at DESC
        `, [req.userId]);
        
        res.json(result.rows);
    } catch (error) {
        console.error('Error:', error);
        res.status(500).json({ error: error.message });
    }
});

// Toggle favourite
router.post('/toggle', authMiddleware, async (req, res) => {
    const { courseId } = req.body;
    
    try {
        const existing = await pool.query(
            'SELECT id FROM favourite_courses WHERE user_id = $1 AND course_id = $2',
            [req.userId, courseId]
        );
        
        if (existing.rows.length > 0) {
            await pool.query('DELETE FROM favourite_courses WHERE user_id = $1 AND course_id = $2', [req.userId, courseId]);
            res.json({ favourited: false });
        } else {
            await pool.query('INSERT INTO favourite_courses (user_id, course_id) VALUES ($1, $2)', [req.userId, courseId]);
            res.json({ favourited: true });
        }
    } catch (error) {
        console.error('Error:', error);
        res.status(500).json({ error: error.message });
    }
});

module.exports = router;
