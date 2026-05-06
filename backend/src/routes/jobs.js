const express = require('express');
const pool = require('../config/database');
const authMiddleware = require('../middleware/auth');
const roleMiddleware = require('../middleware/roles');
const router = express.Router();

// Post a job (Company)
router.post('/', authMiddleware, roleMiddleware(['company']), async (req, res) => {
    const { title, description, requiredSkills, expiresAt } = req.body;
    try {
        const result = await pool.query(
            `INSERT INTO jobs (company_id, title, description, required_skills, status, expires_at)
             VALUES ($1, $2, $3, $4, 'active', $5) RETURNING id`,
            [req.userId, title, description, JSON.stringify(requiredSkills || []), expiresAt || null]
        );
        res.status(201).json({ id: result.rows[0].id, message: 'Job posted successfully' });
    } catch (error) {
        console.error('Error posting job:', error);
        res.status(500).json({ error: 'Failed to post job' });
    }
});

// Auto-expire jobs whose expires_at has passed (called internally)
const autoExpireJobs = async () => {
    try {
        await pool.query(
            `UPDATE jobs SET status = 'expired' WHERE expires_at IS NOT NULL AND expires_at < NOW() AND status = 'active'`
        );
    } catch (err) {
        console.error('Auto-expire error:', err);
    }
};

// Get all active jobs for students
router.get('/', authMiddleware, async (req, res) => {
    await autoExpireJobs();
    try {
        const result = await pool.query(`
            SELECT j.*, u.name as company_name,
                   CASE WHEN a.id IS NOT NULL THEN true ELSE false END as has_applied
            FROM jobs j
            JOIN users u ON j.company_id = u.id
            LEFT JOIN applications a ON a.job_id = j.id AND a.student_id = $1
            WHERE j.status = 'active'
            ORDER BY j.created_at DESC
        `, [req.userId]);
        res.json(result.rows);
    } catch (error) {
        console.error('Error fetching jobs:', error);
        res.status(500).json({ error: 'Failed to fetch jobs' });
    }
});

// Get job details by ID
router.get('/details/:jobId', authMiddleware, async (req, res) => {
    try {
        const result = await pool.query(
            `SELECT j.*, u.name as company_name
             FROM jobs j
             JOIN users u ON j.company_id = u.id
             WHERE j.id = $1`,
            [req.params.jobId]
        );
        if (result.rows.length === 0) return res.status(404).json({ error: 'Job not found' });
        res.json(result.rows[0]);
    } catch (error) {
        console.error('Error fetching job details:', error);
        res.status(500).json({ error: 'Failed to fetch job details' });
    }
});

// Get company's jobs
router.get('/company', authMiddleware, roleMiddleware(['company']), async (req, res) => {
    await autoExpireJobs();
    try {
        const result = await pool.query(
            `SELECT j.*, COUNT(DISTINCT a.id) as application_count
             FROM jobs j
             LEFT JOIN applications a ON j.id = a.job_id
             WHERE j.company_id = $1
             GROUP BY j.id
             ORDER BY j.created_at DESC`,
            [req.userId]
        );
        res.json(result.rows);
    } catch (error) {
        console.error('Error fetching company jobs:', error);
        res.status(500).json({ error: 'Failed to fetch jobs' });
    }
});

// Apply to job (Student)
router.post('/apply', authMiddleware, roleMiddleware(['student']), async (req, res) => {
    const { jobId } = req.body;
    const client = await pool.connect();
    try {
        await client.query('BEGIN');

        // Check job is still active
        const jobCheck = await client.query('SELECT status FROM jobs WHERE id = $1', [jobId]);
        if (jobCheck.rows.length === 0) { await client.query('ROLLBACK'); return res.status(404).json({ error: 'Job not found' }); }
        if (jobCheck.rows[0].status !== 'active') { await client.query('ROLLBACK'); return res.status(400).json({ error: 'This job is no longer accepting applications' }); }

        const existing = await client.query(
            'SELECT id FROM applications WHERE student_id = $1 AND job_id = $2',
            [req.userId, jobId]
        );
        if (existing.rows.length > 0) { await client.query('ROLLBACK'); return res.status(400).json({ error: 'You have already applied for this job' }); }

        const applicationResult = await client.query(
            `INSERT INTO applications (student_id, job_id, status, applied_at) VALUES ($1, $2, 'applied', CURRENT_TIMESTAMP) RETURNING id`,
            [req.userId, jobId]
        );
        await client.query(
            `INSERT INTO pipeline_stages (application_id, stage, notes) VALUES ($1, $2, $3)`,
            [applicationResult.rows[0].id, 'applied', 'Student applied for the position']
        );
        await client.query('COMMIT');
        res.json({ message: 'Application submitted successfully' });
    } catch (error) {
        await client.query('ROLLBACK');
        console.error('Error applying to job:', error);
        res.status(500).json({ error: 'Failed to submit application' });
    } finally {
        client.release();
    }
});

// Get student's applications
router.get('/my/applications', authMiddleware, roleMiddleware(['student']), async (req, res) => {
    try {
        const result = await pool.query(`
            SELECT DISTINCT ON (a.id)
                a.id, a.applied_at, a.status,
                j.id as job_id, j.title, j.description,
                u.name as company_name,
                ps.stage, ps.updated_at as stage_updated_at,
                i.scheduled_at, i.meeting_link, i.id as interview_id,
                ir.student_response as interview_response
            FROM applications a
            JOIN jobs j ON a.job_id = j.id
            JOIN users u ON j.company_id = u.id
            LEFT JOIN pipeline_stages ps ON a.id = ps.application_id
            LEFT JOIN interviews i ON a.id = i.application_id
            LEFT JOIN interview_responses ir ON i.id = ir.interview_id
            WHERE a.student_id = $1
            ORDER BY a.id, ps.updated_at DESC
        `, [req.userId]);
        res.json(result.rows);
    } catch (error) {
        console.error('Error fetching student applications:', error);
        res.status(500).json({ error: 'Failed to fetch applications' });
    }
});

// Get applications for company (grouped by job)
router.get('/company/applications', authMiddleware, roleMiddleware(['company']), async (req, res) => {
    try {
        const result = await pool.query(`
            SELECT DISTINCT ON (a.id)
                a.id as application_id, a.applied_at, a.status,
                j.id as job_id, j.title as job_title,
                u.id as student_id, u.name as student_name, u.email as student_email,
                c.skills,
                ps.stage, ps.updated_at as stage_updated_at,
                i.scheduled_at, i.meeting_link,
                ir.student_response as interview_response
            FROM applications a
            JOIN jobs j ON a.job_id = j.id
            JOIN users u ON a.student_id = u.id
            LEFT JOIN candidates c ON u.id = c.user_id
            LEFT JOIN pipeline_stages ps ON a.id = ps.application_id
            LEFT JOIN interviews i ON a.id = i.application_id
            LEFT JOIN interview_responses ir ON i.id = ir.interview_id
            WHERE j.company_id = $1
            ORDER BY a.id, ps.updated_at DESC
        `, [req.userId]);

        const applicationsByJob = {};
        result.rows.forEach(row => {
            if (!applicationsByJob[row.job_id]) {
                applicationsByJob[row.job_id] = { job_title: row.job_title, applications: [] };
            }
            applicationsByJob[row.job_id].applications.push(row);
        });
        res.json(applicationsByJob);
    } catch (error) {
        console.error('Error fetching company applications:', error);
        res.status(500).json({ error: 'Failed to fetch applications' });
    }
});

// Get applications for a specific job (Company)
router.get('/:jobId/applications', authMiddleware, roleMiddleware(['company']), async (req, res) => {
    try {
        const jobCheck = await pool.query('SELECT id FROM jobs WHERE id = $1 AND company_id = $2', [req.params.jobId, req.userId]);
        if (jobCheck.rows.length === 0) return res.status(403).json({ error: 'Access denied' });

        const result = await pool.query(`
            SELECT DISTINCT ON (a.id)
                a.id as application_id, a.applied_at, a.status,
                u.id as student_id, u.name as student_name, u.email as student_email,
                c.skills,
                ps.stage, ps.updated_at as stage_updated_at,
                i.scheduled_at, i.meeting_link,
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

        const grouped = { applied: [], shortlisted: [], interview: [], selected: [] };
        result.rows.forEach(row => {
            const stage = row.stage || 'applied';
            if (grouped[stage]) grouped[stage].push(row);
        });
        res.json(grouped);
    } catch (error) {
        console.error('Error fetching job applications:', error);
        res.status(500).json({ error: 'Failed to fetch applications' });
    }
});

// Search candidates by skills (Company)
router.get('/candidates/search', authMiddleware, roleMiddleware(['company']), async (req, res) => {
    const { skills } = req.query;
    try {
        let query = `
            SELECT u.id, u.name, u.email, c.skills, c.experience, c.education
            FROM users u
            JOIN candidates c ON u.id = c.user_id
            WHERE u.role_id = (SELECT id FROM roles WHERE name = 'student')
        `;
        const params = [];
        if (skills) {
            const skillArray = skills.split(',').map(s => s.trim());
            query += ` AND c.skills @> $1`;
            params.push(JSON.stringify(skillArray.map(s => ({ name: s }))));
        }
        const result = await pool.query(query, params);
        res.json(result.rows);
    } catch (error) {
        console.error('Error searching candidates:', error);
        res.status(500).json({ error: 'Failed to search candidates' });
    }
});

module.exports = router;