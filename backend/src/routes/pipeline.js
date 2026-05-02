const express = require('express');
const router = express.Router();

router.get('/applications/:jobId', (req, res) => {
    res.json({});
});

router.put('/update', (req, res) => {
    res.json({ message: 'Pipeline updated' });
});

module.exports = router;
