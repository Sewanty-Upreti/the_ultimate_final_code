const express = require('express');
const pool = require('../config/database');
const authMiddleware = require('../middleware/auth');
const router = express.Router();

router.get('/', async (req, res) => {
    try {
        const result = await pool.query('SELECT * FROM courses ORDER BY id');
        res.json(result.rows);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

router.get('/:id', async (req, res) => {
    try {
        const courseResult = await pool.query('SELECT * FROM courses WHERE id = $1', [req.params.id]);
        if (courseResult.rows.length === 0) {
            return res.status(404).json({ error: 'Course not found' });
        }
        
        const modulesResult = await pool.query(
            'SELECT * FROM modules WHERE course_id = $1 ORDER BY module_order',
            [req.params.id]
        );
        
        res.json({
            ...courseResult.rows[0],
            modules: modulesResult.rows
        });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

router.get('/my/enrolled', authMiddleware, async (req, res) => {
    try {
        const result = await pool.query(
            `SELECT c.*, e.progress_percentage, e.completion_status, e.last_module, e.enrolled_at, e.updated_at
             FROM enrollments e JOIN courses c ON e.course_id = c.id
             WHERE e.user_id = $1
             ORDER BY e.enrolled_at DESC`,
            [req.userId]
        );
        res.json(result.rows);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

router.post('/enroll', authMiddleware, async (req, res) => {
    const { courseId } = req.body;
    try {
        await pool.query(
            'INSERT INTO enrollments (user_id, course_id, progress_percentage, completion_status) VALUES ($1, $2, 0, $3) ON CONFLICT (user_id, course_id) DO NOTHING',
            [req.userId, courseId, 'in_progress']
        );
        res.json({ message: 'Enrolled successfully' });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

router.put('/progress', authMiddleware, async (req, res) => {
    const { courseId, moduleId, progress } = req.body;
    const client = await pool.connect();
    
    try {
        await client.query('BEGIN');
        
        await client.query(
            `UPDATE enrollments 
             SET progress_percentage = $1, 
                 last_module = $2, 
                 updated_at = CURRENT_TIMESTAMP,
                 completion_status = CASE WHEN $1 >= 100 THEN 'completed' ELSE 'in_progress' END
             WHERE user_id = $3 AND course_id = $4`,
            [progress, moduleId, req.userId, courseId]
        );
        
        if (progress >= 100) {
            const courseResult = await client.query('SELECT title FROM courses WHERE id = $1', [courseId]);
            const courseTitle = courseResult.rows[0].title;
            
            const candidateResult = await client.query('SELECT skills FROM candidates WHERE user_id = $1', [req.userId]);
            let skills = candidateResult.rows[0]?.skills || [];
            
            const skillExists = skills.some(s => s.name === courseTitle);
            
            if (!skillExists) {
                skills.push({ 
                    name: courseTitle, 
                    level: 'completed', 
                    completed_date: new Date(),
                    verified: false,
                    certificate_pending: true
                });
                
                await client.query(
                    'UPDATE candidates SET skills = $1, updated_at = CURRENT_TIMESTAMP WHERE user_id = $2',
                    [JSON.stringify(skills), req.userId]
                );
            }
        }
        
        await client.query('COMMIT');
        res.json({ message: 'Progress updated successfully', completed: progress >= 100 });
    } catch (error) {
        await client.query('ROLLBACK');
        res.status(500).json({ error: error.message });
    } finally {
        client.release();
    }
});

router.get('/journey/:userId', authMiddleware, async (req, res) => {
    try {
        const userId = req.params.userId || req.userId;
        
        const enrollments = await pool.query(
            `SELECT c.id, c.title, c.description, e.progress_percentage, e.completion_status, e.enrolled_at, e.updated_at,
                    COUNT(m.id) as total_modules
             FROM enrollments e
             JOIN courses c ON e.course_id = c.id
             LEFT JOIN modules m ON c.id = m.course_id
             WHERE e.user_id = $1
             GROUP BY c.id, c.title, c.description, e.progress_percentage, e.completion_status, e.enrolled_at, e.updated_at
             ORDER BY e.enrolled_at DESC`,
            [userId]
        );
        
        const completedCourses = enrollments.rows.filter(e => e.completion_status === 'completed');
        
        const candidateResult = await pool.query('SELECT skills FROM candidates WHERE user_id = $1', [userId]);
        const skills = candidateResult.rows[0]?.skills || [];
        const verifiedSkills = skills.filter(s => s.verified === true);
        const pendingSkills = skills.filter(s => s.verified === false);
        
        const totalProgress = enrollments.rows.length > 0 
            ? Math.round(enrollments.rows.reduce((sum, e) => sum + e.progress_percentage, 0) / enrollments.rows.length)
            : 0;
        
        res.json({
            enrolled_courses: enrollments.rows.length,
            completed_courses: completedCourses.length,
            overall_progress: totalProgress,
            courses: enrollments.rows,
            skills: {
                total: skills.length,
                verified: verifiedSkills.length,
                pending: pendingSkills.length,
                list: skills
            },
            certificates: completedCourses.map(c => ({
                course_title: c.title,
                completed_date: c.updated_at,
                certificate_ready: true
            }))
        });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

module.exports = router;
