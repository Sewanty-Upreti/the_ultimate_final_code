const express = require('express');
const pool = require('../config/database');
const authMiddleware = require('../middleware/auth');
const router = express.Router();

// Schedule interview (Company)
router.post('/schedule', authMiddleware, async (req, res) => {
    const { applicationId, scheduledAt, meetingLink, notes } = req.body;
    
    try {
        // Verify company owns this application
        const verify = await pool.query(`
            SELECT a.id FROM applications a
            JOIN jobs j ON a.job_id = j.id
            WHERE a.id = $1 AND j.company_id = $2
        `, [applicationId, req.userId]);
        
        if (verify.rows.length === 0) {
            return res.status(403).json({ error: 'Access denied' });
        }
        
        await pool.query(`
            INSERT INTO interviews (application_id, scheduled_at, meeting_link, notes, status) 
            VALUES ($1, $2, $3, $4, 'pending')
        `, [applicationId, scheduledAt, meetingLink, notes]);
        
        // Update pipeline stage
        await pool.query(`
            INSERT INTO pipeline_stages (application_id, stage, notes) 
            VALUES ($1, 'interview', 'Interview scheduled')
        `, [applicationId]);
        
        res.json({ message: 'Interview scheduled successfully' });
    } catch (error) {
        console.error('Error:', error);
        res.status(500).json({ error: error.message });
    }
});

// Get student's pending interviews
router.get('/my/pending', authMiddleware, async (req, res) => {
    try {
        const result = await pool.query(`
            SELECT i.*, j.title as job_title, u.name as company_name,
                   a.id as application_id
            FROM interviews i
            JOIN applications a ON i.application_id = a.id
            JOIN jobs j ON a.job_id = j.id
            JOIN users u ON j.company_id = u.id
            WHERE a.candidate_id = (SELECT id FROM candidates WHERE user_id = $1)
            AND i.status = 'pending'
            ORDER BY i.scheduled_at ASC
        `, [req.userId]);
        
        res.json(result.rows);
    } catch (error) {
        console.error('Error:', error);
        res.status(500).json({ error: error.message });
    }
});

// Get student's upcoming interviews (accepted)
router.get('/my/upcoming', authMiddleware, async (req, res) => {
    try {
        const result = await pool.query(`
            SELECT i.*, j.title as job_title, u.name as company_name,
                   ir.student_response
            FROM interviews i
            JOIN applications a ON i.application_id = a.id
            JOIN jobs j ON a.job_id = j.id
            JOIN users u ON j.company_id = u.id
            LEFT JOIN interview_responses ir ON i.id = ir.interview_id
            WHERE a.candidate_id = (SELECT id FROM candidates WHERE user_id = $1)
            AND i.status = 'accepted'
            AND i.scheduled_at > NOW()
            ORDER BY i.scheduled_at ASC
        `, [req.userId]);
        
        res.json(result.rows);
    } catch (error) {
        console.error('Error:', error);
        res.status(500).json({ error: error.message });
    }
});

// Respond to interview (Student)
router.post('/respond', authMiddleware, async (req, res) => {
    const { interviewId, response } = req.body;
    
    if (!['accepted', 'rejected'].includes(response)) {
        return res.status(400).json({ error: 'Invalid response' });
    }
    
    try {
        // Verify student owns this interview
        const verify = await pool.query(`
            SELECT i.id, a.candidate_id
            FROM interviews i
            JOIN applications a ON i.application_id = a.id
            WHERE i.id = $1 AND a.candidate_id = (SELECT id FROM candidates WHERE user_id = $2)
        `, [interviewId, req.userId]);
        
        if (verify.rows.length === 0) {
            return res.status(403).json({ error: 'Access denied' });
        }
        
        // Record response
        await pool.query(`
            INSERT INTO interview_responses (interview_id, student_response) 
            VALUES ($1, $2)
        `, [interviewId, response]);
        
        // Update interview status
        const newStatus = response === 'accepted' ? 'accepted' : 'rejected';
        await pool.query(`
            UPDATE interviews SET status = $1 WHERE id = $2
        `, [newStatus, interviewId]);
        
        // If rejected, update pipeline
        if (response === 'rejected') {
            const interviewResult = await pool.query(
                'SELECT application_id FROM interviews WHERE id = $1',
                [interviewId]
            );
            
            await pool.query(`
                INSERT INTO pipeline_stages (application_id, stage, notes) 
                VALUES ($1, 'rejected', 'Student declined interview')
            `, [interviewResult.rows[0].application_id]);
        }
        
        res.json({ message: `Interview ${response} successfully` });
    } catch (error) {
        console.error('Error:', error);
        res.status(500).json({ error: error.message });
    }
});

// Get interviews for company (to see responses)
router.get('/company/:jobId', authMiddleware, async (req, res) => {
    try {
        const result = await pool.query(`
            SELECT i.*, u.name as candidate_name, c.email as candidate_email,
                   ir.student_response as student_response
            FROM interviews i
            JOIN applications a ON i.application_id = a.id
            JOIN candidates c ON a.candidate_id = c.id
            JOIN users u ON c.user_id = u.id
            JOIN jobs j ON a.job_id = j.id
            WHERE j.id = $1 AND j.company_id = $2
            ORDER BY i.scheduled_at DESC
        `, [req.params.jobId, req.userId]);
        
        res.json(result.rows);
    } catch (error) {
        console.error('Error:', error);
        res.status(500).json({ error: error.message });
    }
});

module.exports = router;
