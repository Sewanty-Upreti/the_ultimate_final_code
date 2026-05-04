const express = require('express');
const pool = require('../config/database');
const authMiddleware = require('../middleware/auth');
const router = express.Router();

// Get platform statistics
router.get('/stats', authMiddleware, async (req, res) => {
    try {
        const result = await pool.query(`
            SELECT 
                (SELECT COUNT(*) FROM users WHERE role_id = (SELECT id FROM roles WHERE name = 'student')) as total_students,
                (SELECT COUNT(*) FROM users WHERE role_id = (SELECT id FROM roles WHERE name = 'company')) as total_companies,
                (SELECT COUNT(*) FROM courses) as total_courses,
                (SELECT COUNT(*) FROM enrollments) as total_enrollments,
                (SELECT COUNT(*) FROM enrollments WHERE completion_status = 'completed') as completed_courses,
                (SELECT COUNT(*) FROM jobs) as total_jobs,
                (SELECT COUNT(*) FROM applications) as total_applications
        `);
        res.json(result.rows[0]);
    } catch (error) {
        console.error('Error:', error);
        res.status(500).json({ error: error.message });
    }
});

// Get all courses with stats
router.get('/courses', authMiddleware, async (req, res) => {
    try {
        const result = await pool.query(`
            SELECT c.*, 
                   COUNT(DISTINCT e.user_id) as enrolled_count,
                   COUNT(DISTINCT CASE WHEN e.completion_status = 'completed' THEN e.user_id END) as completed_count
            FROM courses c
            LEFT JOIN enrollments e ON c.id = e.course_id
            GROUP BY c.id
            ORDER BY c.created_at DESC
        `);
        res.json(result.rows);
    } catch (error) {
        console.error('Error:', error);
        res.status(500).json({ error: error.message });
    }
});

// Delete course
router.delete('/courses/:courseId', authMiddleware, async (req, res) => {
    try {
        await pool.query('DELETE FROM courses WHERE id = $1', [req.params.courseId]);
        res.json({ message: 'Course deleted' });
    } catch (error) {
        console.error('Error:', error);
        res.status(500).json({ error: error.message });
    }
});

// Get all users
router.get('/users', authMiddleware, async (req, res) => {
    try {
        const result = await pool.query(`
            SELECT u.id, u.name, u.email, u.created_at, r.name as role
            FROM users u
            JOIN roles r ON u.role_id = r.id
            WHERE r.name != 'admin'
            ORDER BY u.created_at DESC
        `);
        res.json(result.rows);
    } catch (error) {
        console.error('Error:', error);
        res.status(500).json({ error: error.message });
    }
});

// Delete user
router.delete('/users/:userId', authMiddleware, async (req, res) => {
    try {
        await pool.query('DELETE FROM users WHERE id = $1', [req.params.userId]);
        res.json({ message: 'User deleted' });
    } catch (error) {
        console.error('Error:', error);
        res.status(500).json({ error: error.message });
    }
});

module.exports = router;