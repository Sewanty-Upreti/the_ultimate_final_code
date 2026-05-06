const express = require('express');
const pool = require('../config/database');
const authMiddleware = require('../middleware/auth');
const roleMiddleware = require('../middleware/roles');
const router = express.Router();

router.post('/schedule', authMiddleware, roleMiddleware(['company']), async (req, res) => {
    const { applicationId, scheduledAt, meetingLink } = req.body;
    const client = await pool.connect();
    try {
        await client.query('BEGIN');
        const verify = await client.query(`
            SELECT a.id, a.student_id, j.title as job_title, u.name as company_name
            FROM applications a
            JOIN jobs j ON a.job_id = j.id
            JOIN users u ON j.company_id = u.id
            WHERE a.id = $1 AND j.company_id = $2
        `, [applicationId, req.userId]);
        if (verify.rows.length === 0) { await client.query('ROLLBACK'); return res.status(403).json({ error: 'Access denied' }); }

        const existingInterview = await client.query('SELECT id FROM interviews WHERE application_id = $1', [applicationId]);
        let interviewId;
        if (existingInterview.rows.length > 0) {
            await client.query(
                `UPDATE interviews SET scheduled_at = $1, meeting_link = $2, status = 'scheduled' WHERE application_id = $3`,
                [scheduledAt, meetingLink || null, applicationId]
            );
            interviewId = existingInterview.rows[0].id;
        } else {
            const interviewResult = await client.query(
                `INSERT INTO interviews (application_id, scheduled_at, meeting_link) VALUES ($1, $2, $3) RETURNING id`,
                [applicationId, scheduledAt, meetingLink || null]
            );
            interviewId = interviewResult.rows[0].id;
        }

        await client.query(
            `INSERT INTO pipeline_stages (application_id, stage, notes) VALUES ($1, $2, $3)`,
            [applicationId, 'interview', `Interview scheduled for ${new Date(scheduledAt).toLocaleString()}`]
        );

        // Notify student about interview
        const { student_id, job_title, company_name } = verify.rows[0];
        await client.query(
            `INSERT INTO notifications (user_id, type, message) VALUES ($1, $2, $3)`,
            [student_id, 'interview_scheduled', `You have an interview scheduled for "${job_title}" at ${company_name} on ${new Date(scheduledAt).toLocaleString()}.`]
        );

        await client.query('COMMIT');
        res.json({ id: interviewId, message: 'Interview scheduled successfully' });
    } catch (error) {
        await client.query('ROLLBACK');
        console.error(error);
        res.status(500).json({ error: 'Failed to schedule interview' });
    } finally {
        client.release();
    }
});

router.get('/my', authMiddleware, roleMiddleware(['student']), async (req, res) => {
    try {
        const result = await pool.query(`
            SELECT i.*, j.title as job_title, u.name as company_name,
                   ir.student_response as response_status
            FROM interviews i
            JOIN applications a ON i.application_id = a.id
            JOIN jobs j ON a.job_id = j.id
            JOIN users u ON j.company_id = u.id
            LEFT JOIN interview_responses ir ON i.id = ir.interview_id
            WHERE a.student_id = $1 AND i.status = 'scheduled'
            ORDER BY i.scheduled_at ASC
        `, [req.userId]);
        res.json(result.rows);
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Failed to fetch interviews' });
    }
});

router.post('/respond', authMiddleware, roleMiddleware(['student']), async (req, res) => {
    const { interviewId, response } = req.body;
    if (!['accepted', 'rejected'].includes(response)) return res.status(400).json({ error: 'Invalid response' });
    const client = await pool.connect();
    try {
        await client.query('BEGIN');
        const verify = await client.query(`
            SELECT i.id, a.id as application_id
            FROM interviews i
            JOIN applications a ON i.application_id = a.id
            WHERE i.id = $1 AND a.student_id = $2
        `, [interviewId, req.userId]);
        if (verify.rows.length === 0) { await client.query('ROLLBACK'); return res.status(403).json({ error: 'Access denied' }); }

        await client.query(`
            INSERT INTO interview_responses (interview_id, student_response)
            VALUES ($1, $2)
            ON CONFLICT (interview_id) DO UPDATE SET student_response = $2
        `, [interviewId, response]);

        if (response === 'rejected') {
            await client.query(
                `INSERT INTO pipeline_stages (application_id, stage, notes) VALUES ($1, $2, $3)`,
                [verify.rows[0].application_id, 'rejected', 'Student declined interview']
            );
        }
        await client.query('COMMIT');
        res.json({ message: `Interview ${response} successfully` });
    } catch (error) {
        await client.query('ROLLBACK');
        console.error(error);
        res.status(500).json({ error: 'Failed to respond to interview' });
    } finally {
        client.release();
    }
});

router.post('/select-candidate', authMiddleware, roleMiddleware(['company']), async (req, res) => {
    const { applicationId } = req.body;
    const client = await pool.connect();
    try {
        await client.query('BEGIN');
        const verify = await client.query(`
            SELECT a.id, a.student_id, j.title as job_title, u.name as company_name
            FROM applications a
            JOIN jobs j ON a.job_id = j.id
            JOIN users u ON j.company_id = u.id
            WHERE a.id = $1 AND j.company_id = $2
        `, [applicationId, req.userId]);
        if (verify.rows.length === 0) { await client.query('ROLLBACK'); return res.status(403).json({ error: 'Access denied' }); }

        await client.query(
            `INSERT INTO pipeline_stages (application_id, stage, notes) VALUES ($1, $2, $3)`,
            [applicationId, 'selected', 'Candidate selected after interview']
        );
        await client.query(`UPDATE applications SET status = 'selected' WHERE id = $1`, [applicationId]);

        // Notify student they were selected
        const { student_id, job_title, company_name } = verify.rows[0];
        await client.query(
            `INSERT INTO notifications (user_id, type, message) VALUES ($1, $2, $3)`,
            [student_id, 'selected', `🎉 Congratulations! You have been selected for the position "${job_title}" at ${company_name}. They will be in touch soon.`]
        );

        await client.query('COMMIT');
        res.json({ message: 'Candidate selected successfully' });
    } catch (error) {
        await client.query('ROLLBACK');
        console.error(error);
        res.status(500).json({ error: 'Failed to select candidate' });
    } finally {
        client.release();
    }
});

module.exports = router;