const express = require('express');
const pool = require('../config/database');
const authMiddleware = require('../middleware/auth');
const router = express.Router();

// Get all active jobs for students
router.get('/', authMiddleware, async (req, res) => {
    try {
        const result = await pool.query(`
            SELECT j.*, u.name as company_name
            FROM jobs j
            JOIN users u ON j.company_id = u.id
            WHERE j.status = 'active'
            ORDER BY j.created_at DESC
        `);
        res.json(result.rows);
    } catch (error) {
        console.error('Error:', error);
        res.status(500).json({ error: error.message });
    }
});

// Get job details by ID
router.get('/details/:jobId', authMiddleware, async (req, res) => {
    try {
        const result = await pool.query(`
            SELECT j.*, u.name as company_name, u.email as company_email
            FROM jobs j
            JOIN users u ON j.company_id = u.id
            WHERE j.id = $1
        `, [req.params.jobId]);
        
        if (result.rows.length === 0) {
            return res.status(404).json({ error: 'Job not found' });
        }
        
        res.json(result.rows[0]);
    } catch (error) {
        console.error('Error:', error);
        res.status(500).json({ error: error.message });
    }
});

// Get company's jobs
router.get('/company', authMiddleware, async (req, res) => {
    try {
        const result = await pool.query(`
            SELECT j.*, COUNT(a.id) as application_count
            FROM jobs j
            LEFT JOIN applications a ON j.id = a.job_id
            WHERE j.company_id = $1
            GROUP BY j.id
            ORDER BY j.created_at DESC
        `, [req.userId]);
        
        res.json(result.rows);
    } catch (error) {
        console.error('Error:', error);
        res.status(500).json({ error: error.message });
    }
});

// Post a new job (Company)
router.post('/', authMiddleware, async (req, res) => {
    const { title, description, requiredSkills } = req.body;
    
    try {
        const result = await pool.query(`
            INSERT INTO jobs (company_id, title, description, required_skills, status) 
            VALUES ($1, $2, $3, $4, 'active') 
            RETURNING id
        `, [req.userId, title, description, JSON.stringify(requiredSkills || [])]);
        
        res.status(201).json({ id: result.rows[0].id, message: 'Job posted successfully' });
    } catch (error) {
        console.error('Error:', error);
        res.status(500).json({ error: error.message });
    }
});

// Apply to job (Student)
router.post('/apply', authMiddleware, async (req, res) => {
    const { jobId } = req.body;
    
    const client = await pool.connect();
    
    try {
        await client.query('BEGIN');
        
        const candidateResult = await client.query('SELECT id FROM candidates WHERE user_id = $1', [req.userId]);
        if (candidateResult.rows.length === 0) {
            return res.status(400).json({ error: 'Complete your profile first' });
        }
        
        await client.query(`
            INSERT INTO applications (candidate_id, job_id) 
            VALUES ($1, $2) 
            ON CONFLICT (candidate_id, job_id) DO NOTHING
        `, [candidateResult.rows[0].id, jobId]);
        
        // Get application ID
        const appResult = await client.query(`
            SELECT id FROM applications WHERE candidate_id = $1 AND job_id = $2
        `, [candidateResult.rows[0].id, jobId]);
        
        if (appResult.rows.length > 0) {
            await client.query(`
                INSERT INTO pipeline_stages (application_id, stage) 
                VALUES ($1, 'applied')
                ON CONFLICT DO NOTHING
            `, [appResult.rows[0].id]);
        }
        
        await client.query('COMMIT');
        res.json({ message: 'Application submitted successfully' });
    } catch (error) {
        await client.query('ROLLBACK');
        console.error('Error:', error);
        res.status(500).json({ error: error.message });
    } finally {
        client.release();
    }
});

// Get student's applications with status
router.get('/my/applications', authMiddleware, async (req, res) => {
    try {
        const candidateResult = await pool.query('SELECT id FROM candidates WHERE user_id = $1', [req.userId]);
        if (candidateResult.rows.length === 0) {
            return res.json([]);
        }
        
        const result = await pool.query(`
            SELECT a.id, a.job_id, a.applied_at, 
                   j.title, j.description, u.name as company_name,
                   ps.stage, ps.updated_at as stage_updated_at
            FROM applications a
            JOIN jobs j ON a.job_id = j.id
            JOIN users u ON j.company_id = u.id
            LEFT JOIN pipeline_stages ps ON a.id = ps.application_id
            WHERE a.candidate_id = $1
            ORDER BY a.applied_at DESC
        `, [candidateResult.rows[0].id]);
        
        res.json(result.rows);
    } catch (error) {
        console.error('Error:', error);
        res.status(500).json({ error: error.message });
    }
});

// Search candidates by skills (Company)
router.get('/candidates/search', authMiddleware, async (req, res) => {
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
            const skillArray = skills.split(',');
            query += ` AND c.skills @> $1`;
            params.push(JSON.stringify(skillArray.map(s => ({ name: s.trim() }))));
        }
        
        const result = await pool.query(query, params);
        res.json(result.rows);
    } catch (error) {
        console.error('Error:', error);
        res.status(500).json({ error: error.message });
    }
});

module.exports = router;