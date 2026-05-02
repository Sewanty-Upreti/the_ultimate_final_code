import React, { useState, useEffect } from 'react';
import Layout from '../components/Layout';
import api from '../api';

const JobListings = () => {
    const [jobs, setJobs] = useState([]);
    const [applications, setApplications] = useState([]);
    const [loading, setLoading] = useState(true);
    const user = JSON.parse(localStorage.getItem('user') || '{}');

    useEffect(() => {
        fetchJobs();
        fetchApplications();
    }, []);

    const fetchJobs = async () => {
        try {
            const response = await api.get('/jobs');
            setJobs(response.data);
        } catch (error) {
            console.error('Error fetching jobs:', error);
        } finally {
            setLoading(false);
        }
    };

    const fetchApplications = async () => {
        try {
            const response = await api.get('/jobs/my/applications');
            setApplications(response.data);
        } catch (error) {
            console.error('Error fetching applications:', error);
        }
    };

    const handleApply = async (jobId) => {
        try {
            await api.post('/jobs/apply', { jobId });
            alert('Application submitted successfully!');
            fetchApplications();
        } catch (error) {
            alert(error.response?.data?.error || 'Failed to apply');
        }
    };

    const hasApplied = (jobId) => {
        return applications.some(app => app.id === jobId);
    };

    if (loading) {
        return (
            <Layout user={user}>
                <div className="text-center py-12">Loading jobs...</div>
            </Layout>
        );
    }

    return (
        <Layout user={user}>
            <div>
                <h1 className="text-3xl font-bold mb-6">Job Opportunities</h1>
                <div className="space-y-4">
                    {jobs.map((job) => (
                        <div key={job.id} className="bg-white rounded-lg shadow p-6">
                            <div className="flex justify-between items-start">
                                <div>
                                    <h2 className="text-xl font-semibold mb-2">{job.title}</h2>
                                    <p className="text-gray-600 mb-2">{job.company_name}</p>
                                    <p className="text-gray-700 mb-4">{job.description}</p>
                                    <div className="flex flex-wrap gap-2">
                                        {job.required_skills.map((skill, idx) => (
                                            <span key={idx} className="px-2 py-1 bg-gray-100 rounded-full text-xs">
                                                {skill.name}
                                            </span>
                                        ))}
                                    </div>
                                </div>
                                <button
                                    onClick={() => handleApply(job.id)}
                                    disabled={hasApplied(job.id)}
                                    className={`px-4 py-2 rounded-md ${
                                        hasApplied(job.id)
                                            ? 'bg-gray-400 cursor-not-allowed'
                                            : 'bg-indigo-600 hover:bg-indigo-700 text-white'
                                    }`}
                                >
                                    {hasApplied(job.id) ? 'Applied' : 'Apply Now'}
                                </button>
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </Layout>
    );
};

export default JobListings;