const express = require('express');
const pool = require('../config/database');
const authMiddleware = require('../middleware/auth');
const roleMiddleware = require('../middleware/roles');
const router = express.Router();

router.get('/stats', authMiddleware, roleMiddleware(['admin']), async (req, res) => {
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

router.get('/courses', authMiddleware, roleMiddleware(['admin']), async (req, res) => {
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

router.post('/courses', authMiddleware, roleMiddleware(['admin']), async (req, res) => {
    const { title, description } = req.body;
    if (!title) return res.status(400).json({ error: 'Title is required' });
    const client = await pool.connect();
    try {
        await client.query('BEGIN');
        const courseResult = await client.query(
            'INSERT INTO courses (title, description) VALUES ($1, $2) RETURNING id',
            [title, description || '']
        );
        const courseId = courseResult.rows[0].id;
        const moduleTitles = [
            'Module 1: Introduction & Fundamentals', 'Module 2: Core Concepts & Theory',
            'Module 3: Hands-on Practice', 'Module 4: Advanced Techniques',
            'Module 5: Real-world Applications', 'Module 6: Industry Best Practices',
            'Module 7: Case Studies & Examples', 'Module 8: Expert Insights',
            'Module 9: Mastery & Optimization', 'Module 10: Final Assessment & Certification'
        ];
        const moduleContents = [
            'Welcome to the course! Learn the fundamentals and get an overview.',
            'Deep dive into core concepts with interactive examples.',
            'Hands-on practice with real exercises and projects.',
            'Advanced techniques and optimization strategies.',
            'Apply knowledge to real-world scenarios.',
            'Learn industry best practices and standards.',
            'Review case studies and real examples.',
            'Expert tips and advanced insights.',
            'Master-level content and challenges.',
            'Final assessment and earn your certificate!'
        ];
        for (let i = 0; i < 10; i++) {
            await client.query(
                'INSERT INTO modules (course_id, title, content, module_order) VALUES ($1, $2, $3, $4)',
                [courseId, moduleTitles[i], moduleContents[i], i]
            );
        }
        await client.query('COMMIT');
        res.status(201).json({ id: courseId, message: 'Course created with 10 modules' });
    } catch (error) {
        await client.query('ROLLBACK');
        console.error('Error creating course:', error);
        res.status(500).json({ error: error.message });
    } finally {
        client.release();
    }
});

router.put('/courses/:courseId', authMiddleware, roleMiddleware(['admin']), async (req, res) => {
    const { title, description } = req.body;
    try {
        await pool.query('UPDATE courses SET title = $1, description = $2 WHERE id = $3', [title, description, req.params.courseId]);
        res.json({ message: 'Course updated successfully' });
    } catch (error) {
        console.error('Error:', error);
        res.status(500).json({ error: error.message });
    }
});

router.delete('/courses/:courseId', authMiddleware, roleMiddleware(['admin']), async (req, res) => {
    try {
        await pool.query('DELETE FROM courses WHERE id = $1', [req.params.courseId]);
        res.json({ message: 'Course deleted' });
    } catch (error) {
        console.error('Error:', error);
        res.status(500).json({ error: error.message });
    }
});

router.get('/users', authMiddleware, roleMiddleware(['admin']), async (req, res) => {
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

router.put('/users/:userId/role', authMiddleware, roleMiddleware(['admin']), async (req, res) => {
    const { role } = req.body;
    if (!['student', 'company'].includes(role)) return res.status(400).json({ error: 'Invalid role' });
    try {
        const roleResult = await pool.query('SELECT id FROM roles WHERE name = $1', [role]);
        if (roleResult.rows.length === 0) return res.status(400).json({ error: 'Role not found' });
        await pool.query('UPDATE users SET role_id = $1 WHERE id = $2', [roleResult.rows[0].id, req.params.userId]);
        res.json({ message: 'Role updated' });
    } catch (error) {
        console.error('Error:', error);
        res.status(500).json({ error: error.message });
    }
});

router.delete('/users/:userId', authMiddleware, roleMiddleware(['admin']), async (req, res) => {
    try {
        await pool.query('DELETE FROM users WHERE id = $1', [req.params.userId]);
        res.json({ message: 'User deleted' });
    } catch (error) {
        console.error('Error:', error);
        res.status(500).json({ error: error.message });
    }
});

module.exports = router;