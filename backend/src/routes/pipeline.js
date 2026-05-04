const express = require('express');
const pool = require('../config/database');
const authMiddleware = require('../middleware/auth');
const roleMiddleware = require('../middleware/roles');
const router = express.Router();

// Update pipeline stage
router.put('/update', authMiddleware, roleMiddleware(['company']), async (req, res) => {
    const { applicationId, stage, notes } = req.body;
    
    const client = await pool.connect();
    
    try {
        await client.query('BEGIN');
        
        // Verify company owns this application
        const verifyQuery = `
            SELECT a.id 
            FROM applications a
            JOIN jobs j ON a.job_id = j.id
            WHERE a.id = $1 AND j.company_id = $2
        `;
        const verify = await client.query(verifyQuery, [applicationId, req.userId]);
        
        if (verify.rows.length === 0) {
            return res.status(403).json({ error: 'Access denied' });
        }
        
        await client.query(
            `INSERT INTO pipeline_stages (application_id, stage, notes) 
             VALUES ($1, $2, $3)`,
            [applicationId, stage, notes || null]
        );
        
        await client.query('COMMIT');
        res.json({ message: 'Pipeline updated successfully' });
    } catch (error) {
        await client.query('ROLLBACK');
        res.status(500).json({ error: 'Failed to update pipeline' });
    } finally {
        client.release();
    }
});

// Get pipeline stats
router.get('/stats', authMiddleware, roleMiddleware(['company']), async (req, res) => {
    try {
        const result = await pool.query(
            `SELECT ps.stage, COUNT(DISTINCT ps.application_id) as count
             FROM pipeline_stages ps
             JOIN applications a ON ps.application_id = a.id
             JOIN jobs j ON a.job_id = j.id
             WHERE j.company_id = $1
             GROUP BY ps.stage`,
            [req.userId]
        );
        res.json(result.rows);
    } catch (error) {
        res.status(500).json({ error: 'Failed to fetch stats' });
    }
});

module.exports = router;