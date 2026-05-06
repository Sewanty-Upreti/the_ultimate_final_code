const express = require('express');
const pool = require('../config/database');
const authMiddleware = require('../middleware/auth');
const roleMiddleware = require('../middleware/roles');
const router = express.Router();

// Get company profile
router.get('/profile', authMiddleware, roleMiddleware(['company']), async (req, res) => {
    try {
        const result = await pool.query(
            'SELECT id, email, name, created_at FROM users WHERE id = $1',
            [req.userId]
        );
        
        // Get company additional info (from a company_profiles table if it exists)
        const companyResult = await pool.query(
            'SELECT industry, location, website, bio FROM company_profiles WHERE user_id = $1',
            [req.userId]
        );
        
        res.json({
            ...result.rows[0],
            industry: companyResult.rows[0]?.industry || '',
            location: companyResult.rows[0]?.location || '',
            website: companyResult.rows[0]?.website || '',
            bio: companyResult.rows[0]?.bio || ''
        });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Update company profile
router.put('/profile', authMiddleware, roleMiddleware(['company']), async (req, res) => {
    const { name, industry, location, website, bio } = req.body;
    
    try {
        await pool.query(
            'UPDATE users SET name = $1 WHERE id = $2',
            [name, req.userId]
        );
        
        await pool.query(`
            INSERT INTO company_profiles (user_id, industry, location, website, bio) 
            VALUES ($1, $2, $3, $4, $5)
            ON CONFLICT (user_id) 
            DO UPDATE SET industry = EXCLUDED.industry, location = EXCLUDED.location, 
                          website = EXCLUDED.website, bio = EXCLUDED.bio
        `, [req.userId, industry, location, website, bio]);
        
        res.json({ message: 'Profile updated successfully' });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Get company statistics
router.get('/stats', authMiddleware, roleMiddleware(['company']), async (req, res) => {
    try {
        const result = await pool.query(`
            SELECT 
                (SELECT COUNT(*) FROM jobs WHERE company_id = $1) as total_jobs,
                (SELECT COUNT(*) FROM applications a 
                 JOIN jobs j ON a.job_id = j.id 
                 WHERE j.company_id = $1) as total_applicants,
                (SELECT COUNT(*) FROM applications a 
                 JOIN jobs j ON a.job_id = j.id 
                 JOIN pipeline_stages p ON a.id = p.application_id 
                 WHERE j.company_id = $1 AND p.stage = 'shortlisted') as shortlisted,
                (SELECT COUNT(*) FROM applications a 
                 JOIN jobs j ON a.job_id = j.id 
                 JOIN pipeline_stages p ON a.id = p.application_id 
                 WHERE j.company_id = $1 AND p.stage = 'selected' 
                 AND p.updated_at >= date_trunc('month', CURRENT_DATE)) as hired_this_month
        `, [req.userId]);
        
        res.json(result.rows[0]);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Get all candidates with skill matching
router.get('/candidates', authMiddleware, roleMiddleware(['company']), async (req, res) => {
    try {
        const result = await pool.query(`
            SELECT u.id, u.name, u.email, c.skills, c.experience, c.education,
                   array_to_json(array_agg(DISTINCT cf.reaction)) as feedback_reactions
            FROM users u
            JOIN candidates c ON u.id = c.user_id
            LEFT JOIN course_feedback cf ON c.user_id = cf.user_id
            WHERE u.role_id = (SELECT id FROM roles WHERE name = 'student')
            GROUP BY u.id, c.id
            ORDER BY u.name
        `);
        
        res.json(result.rows);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Get candidates filtered by skills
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
        res.status(500).json({ error: error.message });
    }
});

// Shortlist a candidate
router.post('/candidates/shortlist', authMiddleware, roleMiddleware(['company']), async (req, res) => {
    const { candidateId, jobId, notes } = req.body;
    const client = await pool.connect();
    try {
        await client.query('BEGIN');
        const appResult = await client.query(
            'SELECT id FROM applications WHERE student_id = $1 AND job_id = $2',
            [candidateId, jobId]
        );
        if (appResult.rows.length === 0) {
            const newApp = await client.query(
                `INSERT INTO applications (student_id, job_id, status, applied_at) VALUES ($1, $2, 'shortlisted', CURRENT_TIMESTAMP) RETURNING id`,
                [candidateId, jobId]
            );
            await client.query(
                'INSERT INTO pipeline_stages (application_id, stage, notes) VALUES ($1, $2, $3)',
                [newApp.rows[0].id, 'shortlisted', notes || 'Shortlisted from talent pool']
            );
        } else {
            await client.query(
                'INSERT INTO pipeline_stages (application_id, stage, notes) VALUES ($1, $2, $3)',
                [appResult.rows[0].id, 'shortlisted', notes || 'Shortlisted']
            );
            await client.query('UPDATE applications SET status = $1 WHERE id = $2', ['shortlisted', appResult.rows[0].id]);
        }
        await client.query('COMMIT');
        res.json({ message: 'Candidate shortlisted successfully' });
    } catch (error) {
        await client.query('ROLLBACK');
        console.error(error);
        res.status(500).json({ error: error.message });
    } finally {
        client.release();
    }
});

// Get hiring analytics
router.get('/analytics', authMiddleware, roleMiddleware(['company']), async (req, res) => {
    try {
        const result = await pool.query(`
            SELECT 
                ps.stage, 
                COUNT(*) as count,
                EXTRACT(MONTH FROM ps.updated_at) as month
            FROM pipeline_stages ps
            JOIN applications a ON ps.application_id = a.id
            JOIN jobs j ON a.job_id = j.id
            WHERE j.company_id = $1
            GROUP BY ps.stage, EXTRACT(MONTH FROM ps.updated_at)
            ORDER BY month DESC
        `, [req.userId]);
        
        res.json(result.rows);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

module.exports = router;