const express = require('express');
const pool = require('../config/database');
const authMiddleware = require('../middleware/auth');
const router = express.Router();

// Get complete student profile
router.get('/profile', authMiddleware, async (req, res) => {
    try {
        // Get user info
        const userResult = await pool.query(
            'SELECT id, email, name, created_at FROM users WHERE id = $1',
            [req.userId]
        );
        
        // Get candidate skills
        const candidateResult = await pool.query(
            'SELECT skills, experience, education FROM candidates WHERE user_id = $1',
            [req.userId]
        );
        
        // Get completed courses (unique by course id)
        const completedCourses = await pool.query(`
            SELECT DISTINCT ON (c.id) c.id, c.title, c.description, 
                   e.completed_at, e.progress_percentage
            FROM enrollments e
            JOIN courses c ON e.course_id = c.id
            WHERE e.user_id = $1 AND e.completion_status = 'completed'
            ORDER BY c.id, e.completed_at DESC
        `, [req.userId]);
        
        // Get in-progress courses
        const inProgressCourses = await pool.query(`
            SELECT c.id, c.title, c.description, 
                   e.progress_percentage, e.last_module
            FROM enrollments e
            JOIN courses c ON e.course_id = c.id
            WHERE e.user_id = $1 AND e.completion_status = 'in_progress'
            ORDER BY e.enrolled_at DESC
        `, [req.userId]);
        
        res.json({
            ...userResult.rows[0],
            skills: candidateResult.rows[0]?.skills || [],
            experience: candidateResult.rows[0]?.experience || '',
            education: candidateResult.rows[0]?.education || '',
            completedCourses: completedCourses.rows,
            inProgressCourses: inProgressCourses.rows
        });
    } catch (error) {
        console.error('Error fetching profile:', error);
        res.status(500).json({ error: error.message });
    }
});

// Update candidate skills
router.put('/skills', authMiddleware, async (req, res) => {
    const { skills } = req.body;
    try {
        await pool.query(
            'UPDATE candidates SET skills = $1, updated_at = CURRENT_TIMESTAMP WHERE user_id = $2',
            [JSON.stringify(skills), req.userId]
        );
        res.json({ message: 'Skills updated successfully', skills });
    } catch (error) {
        console.error('Error updating skills:', error);
        res.status(500).json({ error: error.message });
    }
});

// Get notifications for student
router.get('/notifications', authMiddleware, async (req, res) => {
    try {
        const result = await pool.query(
            `SELECT * FROM notifications WHERE user_id = $1 ORDER BY created_at DESC LIMIT 20`,
            [req.userId]
        );
        res.json(result.rows);
    } catch (error) {
        console.error('Error fetching notifications:', error);
        res.status(500).json({ error: error.message });
    }
});

// Mark notification as read
router.put('/notifications/:id/read', authMiddleware, async (req, res) => {
    try {
        await pool.query(
            `UPDATE notifications SET is_read = true WHERE id = $1 AND user_id = $2`,
            [req.params.id, req.userId]
        );
        res.json({ message: 'Notification marked as read' });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

module.exports = router;