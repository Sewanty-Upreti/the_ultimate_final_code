const express = require('express');
const pool = require('../config/database');
const authMiddleware = require('../middleware/auth');
const roleMiddleware = require('../middleware/roles');
const router = express.Router();

router.get('/applications/:jobId', authMiddleware, roleMiddleware(['company']), async (req, res) => {
    try {
        const jobCheck = await pool.query('SELECT id FROM jobs WHERE id = $1 AND company_id = $2', [req.params.jobId, req.userId]);
        if (jobCheck.rows.length === 0) return res.status(403).json({ error: 'Access denied' });

        const result = await pool.query(`
            SELECT DISTINCT ON (a.id)
                a.id as application_id,
                a.applied_at,
                a.status,
                u.id as student_id,
                u.name as student_name,
                u.email as student_email,
                c.skills,
                ps.stage,
                ps.updated_at as stage_updated_at,
                i.id as interview_id,
                i.scheduled_at,
                i.meeting_link,
                ir.student_response as interview_response
            FROM applications a
            JOIN users u ON a.student_id = u.id
            LEFT JOIN candidates c ON u.id = c.user_id
            LEFT JOIN pipeline_stages ps ON a.id = ps.application_id
            LEFT JOIN interviews i ON a.id = i.application_id
            LEFT JOIN interview_responses ir ON i.id = ir.interview_id
            WHERE a.job_id = $1
            ORDER BY a.id, ps.updated_at DESC
        `, [req.params.jobId]);

        // Rejected removed from pipeline display
        const grouped = { applied: [], shortlisted: [], interview: [], selected: [] };
        result.rows.forEach(row => {
            const stage = row.stage || 'applied';
            if (grouped[stage]) grouped[stage].push(row);
        });
        res.json(grouped);
    } catch (error) {
        console.error('Error fetching pipeline applications:', error);
        res.status(500).json({ error: 'Failed to fetch applications' });
    }
});

router.put('/update', authMiddleware, roleMiddleware(['company']), async (req, res) => {
    const { applicationId, stage, notes } = req.body;
    const client = await pool.connect();
    try {
        await client.query('BEGIN');
        const verify = await client.query(`
            SELECT a.id FROM applications a
            JOIN jobs j ON a.job_id = j.id
            WHERE a.id = $1 AND j.company_id = $2
        `, [applicationId, req.userId]);
        if (verify.rows.length === 0) { await client.query('ROLLBACK'); return res.status(403).json({ error: 'Access denied' }); }

        await client.query(`UPDATE applications SET status = $1 WHERE id = $2`, [stage, applicationId]);
        await client.query(
            `INSERT INTO pipeline_stages (application_id, stage, notes, updated_at) VALUES ($1, $2, $3, CURRENT_TIMESTAMP)`,
            [applicationId, stage, notes || null]
        );
        await client.query('COMMIT');
        res.json({ message: 'Pipeline updated successfully', stage });
    } catch (error) {
        await client.query('ROLLBACK');
        console.error('Error updating pipeline:', error);
        res.status(500).json({ error: 'Failed to update pipeline' });
    } finally {
        client.release();
    }
});

router.get('/stats', authMiddleware, roleMiddleware(['company']), async (req, res) => {
    try {
        const result = await pool.query(`
            SELECT
                COUNT(DISTINCT j.id) as total_jobs,
                COUNT(DISTINCT a.id) as total_applicants,
                COUNT(DISTINCT CASE WHEN a.status = 'shortlisted' THEN a.id END) as shortlisted,
                COUNT(DISTINCT CASE WHEN a.status = 'selected' THEN a.id END) as hired_this_month
            FROM jobs j
            LEFT JOIN applications a ON j.id = a.job_id
            WHERE j.company_id = $1
        `, [req.userId]);
        res.json(result.rows[0] || { total_jobs: 0, total_applicants: 0, shortlisted: 0, hired_this_month: 0 });
    } catch (error) {
        console.error('Error fetching stats:', error);
        res.status(500).json({ error: 'Failed to fetch stats' });
    }
});

module.exports = router;