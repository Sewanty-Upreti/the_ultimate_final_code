const express = require('express');
const pool = require('../config/database');
const authMiddleware = require('../middleware/auth');
const roleMiddleware = require('../middleware/roles');
const router = express.Router();

// ALL specific paths MUST come before /:id

router.get('/my/enrolled', authMiddleware, async (req, res) => {
    try {
        const result = await pool.query(`
            SELECT c.*, e.progress_percentage, e.completion_status, e.enrolled_at, e.completed_at, e.last_module
            FROM enrollments e
            JOIN courses c ON e.course_id = c.id
            WHERE e.user_id = $1
            ORDER BY e.enrolled_at DESC
        `, [req.userId]);
        res.json(result.rows);
    } catch (error) {
        console.error('Error fetching enrolled courses:', error);
        res.status(500).json({ error: error.message });
    }
});

router.get('/favourites', authMiddleware, async (req, res) => {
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
        console.error('Error fetching favourites:', error);
        res.status(500).json({ error: error.message });
    }
});

router.post('/favourite/toggle', authMiddleware, async (req, res) => {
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
        console.error('Error toggling favourite:', error);
        res.status(500).json({ error: error.message });
    }
});

router.post('/feedback', authMiddleware, async (req, res) => {
    const { courseId, reaction } = req.body;
    if (!['like', 'love', 'dislike'].includes(reaction)) {
        return res.status(400).json({ error: 'Invalid reaction' });
    }
    try {
        await pool.query(`
            INSERT INTO course_feedback (user_id, course_id, reaction)
            VALUES ($1, $2, $3)
            ON CONFLICT (user_id, course_id)
            DO UPDATE SET reaction = $3, updated_at = CURRENT_TIMESTAMP
        `, [req.userId, courseId, reaction]);
        res.json({ message: 'Feedback submitted' });
    } catch (error) {
        console.error('Error submitting feedback:', error);
        res.status(500).json({ error: error.message });
    }
});

router.get('/feedback/stats/:courseId', authMiddleware, async (req, res) => {
    try {
        const result = await pool.query(`
            SELECT
                COUNT(CASE WHEN reaction = 'like' THEN 1 END) as like,
                COUNT(CASE WHEN reaction = 'love' THEN 1 END) as love,
                COUNT(CASE WHEN reaction = 'dislike' THEN 1 END) as dislike
            FROM course_feedback
            WHERE course_id = $1
        `, [req.params.courseId]);
        res.json(result.rows[0] || { like: 0, love: 0, dislike: 0 });
    } catch (error) {
        console.error('Error fetching feedback stats:', error);
        res.status(500).json({ error: error.message });
    }
});

router.get('/progress/tracking/:courseId', authMiddleware, async (req, res) => {
    try {
        const result = await pool.query(`
            SELECT recorded_at, progress_percentage
            FROM progress_tracking
            WHERE user_id = $1 AND course_id = $2
            ORDER BY recorded_at ASC
        `, [req.userId, req.params.courseId]);
        res.json(result.rows);
    } catch (error) {
        console.error('Error fetching progress tracking:', error);
        res.status(500).json({ error: error.message });
    }
});

router.post('/enroll', authMiddleware, roleMiddleware(['student']), async (req, res) => {
    const { courseId } = req.body;
    try {
        await pool.query(`
            INSERT INTO enrollments (user_id, course_id, progress_percentage, completion_status, enrolled_at)
            VALUES ($1, $2, 0, 'in_progress', CURRENT_TIMESTAMP)
            ON CONFLICT (user_id, course_id) DO NOTHING
        `, [req.userId, courseId]);
        res.json({ message: 'Successfully enrolled in course' });
    } catch (error) {
        console.error('Error enrolling:', error);
        res.status(500).json({ error: error.message });
    }
});

router.put('/progress', authMiddleware, roleMiddleware(['student']), async (req, res) => {
    const { courseId, moduleId, progress } = req.body;
    try {
        const courseResult = await pool.query('SELECT title FROM courses WHERE id = $1', [courseId]);
        const courseTitle = courseResult.rows[0]?.title;

        await pool.query(`
            UPDATE enrollments
            SET progress_percentage = $1,
                last_module = $2,
                updated_at = CURRENT_TIMESTAMP,
                completion_status = CASE WHEN $1 >= 100 THEN 'completed' ELSE 'in_progress' END,
                completed_at = CASE WHEN $1 >= 100 AND completed_at IS NULL THEN CURRENT_TIMESTAMP ELSE completed_at END
            WHERE user_id = $3 AND course_id = $4
        `, [progress, moduleId, req.userId, courseId]);

        await pool.query(`
            INSERT INTO progress_tracking (user_id, course_id, progress_percentage, recorded_at)
            VALUES ($1, $2, $3, CURRENT_TIMESTAMP)
        `, [req.userId, courseId, progress]);

        if (progress >= 100 && courseTitle) {
            const candidateResult = await pool.query('SELECT skills FROM candidates WHERE user_id = $1', [req.userId]);
            let skills = candidateResult.rows[0]?.skills || [];
            const skillExists = skills.some(s => s.name && s.name.toLowerCase() === courseTitle.toLowerCase());
            if (!skillExists) {
                skills.push({
                    name: courseTitle,
                    type: 'course_completed',
                    completedDate: new Date().toISOString(),
                    courseId: courseId
                });
                await pool.query(
                    'UPDATE candidates SET skills = $1, updated_at = CURRENT_TIMESTAMP WHERE user_id = $2',
                    [JSON.stringify(skills), req.userId]
                );
            }
        }

        res.json({
            message: progress >= 100 ? 'Course completed! Skill added to your profile.' : 'Progress updated successfully',
            completed: progress >= 100
        });
    } catch (error) {
        console.error('Error updating progress:', error);
        res.status(500).json({ error: error.message });
    }
});

router.get('/', authMiddleware, async (req, res) => {
    try {
        const result = await pool.query(`
            SELECT c.*,
                   COALESCE(e.progress_percentage, 0) as progress_percentage,
                   COALESCE(e.completion_status, 'not_started') as completion_status,
                   e.completed_at
            FROM courses c
            LEFT JOIN enrollments e ON e.course_id = c.id AND e.user_id = $1
            ORDER BY c.id
        `, [req.userId]);
        res.json(result.rows);
    } catch (error) {
        console.error('Error fetching courses:', error);
        res.status(500).json({ error: error.message });
    }
});

// /:id MUST be last
router.get('/:id', authMiddleware, async (req, res) => {
    try {
        const courseResult = await pool.query('SELECT * FROM courses WHERE id = $1', [req.params.id]);
        if (courseResult.rows.length === 0) {
            return res.status(404).json({ error: 'Course not found' });
        }
        const modulesResult = await pool.query(
            'SELECT * FROM modules WHERE course_id = $1 ORDER BY module_order',
            [req.params.id]
        );
        let modules = modulesResult.rows;
        if (modules.length === 0) {
            for (let i = 1; i <= 10; i++) {
                modules.push({
                    id: i,
                    title: `Module ${i}`,
                    content: `Content for module ${i}. Complete this to progress.`,
                    module_order: i - 1
                });
            }
        }
        res.json({ ...courseResult.rows[0], modules });
    } catch (error) {
        console.error('Error fetching course:', error);
        res.status(500).json({ error: error.message });
    }
});

module.exports = router;