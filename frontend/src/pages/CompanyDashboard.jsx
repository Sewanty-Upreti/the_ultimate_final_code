import React, { useState, useEffect } from 'react';
import Layout from '../components/Layout';
import api from '../api';

const CompanyDashboard = () => {
    const [jobs, setJobs] = useState([]);
    const [candidatesByStage, setCandidatesByStage] = useState({});
    const [selectedJob, setSelectedJob] = useState(null);
    const [newJob, setNewJob] = useState({ title: '', description: '', requiredSkills: [] });
    const [skillInput, setSkillInput] = useState('');
    const user = JSON.parse(localStorage.getItem('user') || '{}');

    useEffect(() => {
        fetchJobs();
    }, []);

    const fetchJobs = async () => {
        try {
            const response = await api.get('/jobs/company');
            setJobs(response.data);
            if (response.data.length > 0 && !selectedJob) {
                setSelectedJob(response.data[0]);
                fetchCandidates(response.data[0].id);
            }
        } catch (error) {
            console.error('Error fetching jobs:', error);
        }
    };

    const fetchCandidates = async (jobId) => {
        try {
            const response = await api.get(`/pipeline/applications/${jobId}`);
            setCandidatesByStage(response.data);
        } catch (error) {
            console.error('Error fetching candidates:', error);
        }
    };

    const handleJobSelect = (job) => {
        setSelectedJob(job);
        fetchCandidates(job.id);
    };

    const handlePostJob = async () => {
        if (!newJob.title || !newJob.description) {
            alert('Please fill all fields');
            return;
        }
        try {
            await api.post('/jobs', newJob);
            setNewJob({ title: '', description: '', requiredSkills: [] });
            fetchJobs();
        } catch (error) {
            alert('Failed to post job');
        }
    };

    const handleAddSkill = () => {
        if (skillInput.trim()) {
            setNewJob({
                ...newJob,
                requiredSkills: [...newJob.requiredSkills, { name: skillInput.trim() }]
            });
            setSkillInput('');
        }
    };

    const handleRemoveSkill = (index) => {
        setNewJob({
            ...newJob,
            requiredSkills: newJob.requiredSkills.filter((_, i) => i !== index)
        });
    };

    const handleUpdatePipeline = async (applicationId, stage) => {
        try {
            await api.put('/pipeline/update', { applicationId, stage });
            if (selectedJob) {
                fetchCandidates(selectedJob.id);
            }
        } catch (error) {
            console.error('Error updating pipeline:', error);
        }
    };

    const handleScheduleInterview = async (applicationId) => {
        const datetime = prompt('Enter interview date and time (YYYY-MM-DD HH:MM:SS)');
        const meetingLink = prompt('Enter meeting link (optional)');
        if (datetime) {
            try {
                await api.post('/interviews/schedule', {
                    applicationId,
                    scheduledAt: datetime,
                    meetingLink: meetingLink || null
                });
                if (selectedJob) {
                    fetchCandidates(selectedJob.id);
                }
            } catch (error) {
                alert('Failed to schedule interview');
            }
        }
    };

    const stages = ['applied', 'shortlisted', 'interview', 'hired', 'rejected'];

    return (
        <Layout user={user}>
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Left Panel - Jobs */}
                <div className="lg:col-span-1 space-y-6">
                    <div className="bg-white rounded-lg shadow p-6">
                        <h2 className="text-xl font-bold mb-4">My Jobs</h2>
                        <div className="space-y-2">
                            {jobs.map((job) => (
                                <button
                                    key={job.id}
                                    onClick={() => handleJobSelect(job)}
                                    className={`w-full text-left p-3 rounded-md transition ${
                                        selectedJob?.id === job.id
                                            ? 'bg-indigo-100 border-indigo-500'
                                            : 'hover:bg-gray-100'
                                    }`}
                                >
                                    <div className="font-semibold">{job.title}</div>
                                    <div className="text-sm text-gray-600">Status: {job.status}</div>
                                </button>
                            ))}
                        </div>
                    </div>

                    {/* Post New Job */}
                    <div className="bg-white rounded-lg shadow p-6">
                        <h2 className="text-xl font-bold mb-4">Post New Job</h2>
                        <div className="space-y-3">
                            <input
                                type="text"
                                placeholder="Job Title"
                                value={newJob.title}
                                onChange={(e) => setNewJob({ ...newJob, title: e.target.value })}
                                className="w-full px-3 py-2 border rounded-md"
                            />
                            <textarea
                                placeholder="Job Description"
                                value={newJob.description}
                                onChange={(e) => setNewJob({ ...newJob, description: e.target.value })}
                                className="w-full px-3 py-2 border rounded-md"
                                rows="3"
                            />
                            <div>
                                <div className="flex gap-2">
                                    <input
                                        type="text"
                                        placeholder="Required Skill"
                                        value={skillInput}
                                        onChange={(e) => setSkillInput(e.target.value)}
                                        className="flex-1 px-3 py-2 border rounded-md"
                                    />
                                    <button
                                        onClick={handleAddSkill}
                                        className="px-3 py-2 bg-gray-600 text-white rounded-md"
                                    >
                                        Add
                                    </button>
                                </div>
                                <div className="flex flex-wrap gap-1 mt-2">
                                    {newJob.requiredSkills.map((skill, idx) => (
                                        <span key={idx} className="px-2 py-1 bg-gray-200 rounded-full text-sm flex items-center">
                                            {skill.name}
                                            <button onClick={() => handleRemoveSkill(idx)} className="ml-1 text-red-500">×</button>
                                        </span>
                                    ))}
                                </div>
                            </div>
                            <button
                                onClick={handlePostJob}
                                className="w-full bg-indigo-600 text-white py-2 rounded-md hover:bg-indigo-700"
                            >
                                Post Job
                            </button>
                        </div>
                    </div>
                </div>

                {/* Right Panel - Pipeline */}
                <div className="lg:col-span-2">
                    {selectedJob && (
                        <div>
                            <h2 className="text-xl font-bold mb-4">
                                Pipeline for: {selectedJob.title}
                            </h2>
                            <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
                                {stages.map((stage) => (
                                    <div key={stage} className="bg-gray-100 rounded-lg p-4 min-h-64">
                                        <h3 className="font-semibold text-center mb-3 capitalize">{stage}</h3>
                                        <div className="space-y-2">
                                            {(candidatesByStage[stage] || []).map((candidate) => (
                                                <div key={candidate.id} className="bg-white rounded p-3 shadow-sm">
                                                    <div className="font-medium">{candidate.candidate_name}</div>
                                                    <div className="text-xs text-gray-500 mt-1">
                                                        Skills: {candidate.skills?.slice(0, 2).map(s => s.name).join(', ')}
                                                    </div>
                                                    <div className="mt-2 space-y-1">
                                                        {stage === 'applied' && (
                                                            <button
                                                                onClick={() => handleUpdatePipeline(candidate.id, 'shortlisted')}
                                                                className="w-full text-xs bg-blue-500 text-white py-1 rounded"
                                                            >
                                                                Shortlist
                                                            </button>
                                                        )}
                                                        {stage === 'shortlisted' && (
                                                            <button
                                                                onClick={() => handleScheduleInterview(candidate.id)}
                                                                className="w-full text-xs bg-purple-500 text-white py-1 rounded"
                                                            >
                                                                Schedule Interview
                                                            </button>
                                                        )}
                                                        {stage === 'interview' && (
                                                            <>
                                                                <button
                                                                    onClick={() => handleUpdatePipeline(candidate.id, 'hired')}
                                                                    className="w-full text-xs bg-green-500 text-white py-1 rounded"
                                                                >
                                                                    Hire
                                                                </button>
                                                                <button
                                                                    onClick={() => handleUpdatePipeline(candidate.id, 'rejected')}
                                                                    className="w-full text-xs bg-red-500 text-white py-1 rounded"
                                                                >
                                                                    Reject
                                                                </button>
                                                            </>
                                                        )}
                                                    </div>
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </Layout>
    );
};

export default CompanyDashboard;