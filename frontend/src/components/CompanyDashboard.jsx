import React, { useState, useEffect } from 'react';
import Layout from '../components/Layout';
import api from '../api';

const CompanyDashboard = () => {
    const [jobs, setJobs] = useState([]);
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
        } catch (error) {
            console.error('Error fetching jobs:', error);
        }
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
            alert('Job posted successfully!');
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

    return (
        <Layout user={user}>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* My Jobs List */}
                <div className="bg-white rounded-lg shadow p-6">
                    <h2 className="text-xl font-bold mb-4">My Jobs</h2>
                    {jobs.length === 0 ? (
                        <p className="text-gray-500">No jobs posted yet</p>
                    ) : (
                        <div className="space-y-3">
                            {jobs.map((job) => (
                                <div key={job.id} className="border rounded p-3">
                                    <h3 className="font-semibold">{job.title}</h3>
                                    <p className="text-sm text-gray-600">{job.description}</p>
                                    <span className="text-xs text-gray-500">Status: {job.status}</span>
                                </div>
                            ))}
                        </div>
                    )}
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
        </Layout>
    );
};

export default CompanyDashboard;
