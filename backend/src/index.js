const express = require('express');
const cors = require('cors');
require('dotenv').config();

const authRoutes = require('./routes/auth');
const courseRoutes = require('./routes/courses');
const candidateRoutes = require('./routes/candidates');
const jobRoutes = require('./routes/jobs');
const pipelineRoutes = require('./routes/pipeline');
const interviewRoutes = require('./routes/interviews');

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

app.use('/api/auth', authRoutes);
app.use('/api/courses', courseRoutes);
app.use('/api/candidates', candidateRoutes);
app.use('/api/jobs', jobRoutes);
app.use('/api/pipeline', pipelineRoutes);
app.use('/api/interviews', interviewRoutes);

app.get('/api/health', (req, res) => {
    res.json({ status: 'ok', message: 'Leapfrog Connect API is running' });
});

app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});