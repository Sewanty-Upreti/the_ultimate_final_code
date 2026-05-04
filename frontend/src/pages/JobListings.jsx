import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Layout from '../components/Layout';
import api from '../api';
import { FaBriefcase, FaSpinner, FaEye } from 'react-icons/fa';

const JobListings = () => {
    const [jobs, setJobs] = useState([]);
    const [applications, setApplications] = useState([]);
    const [loading, setLoading] = useState(true);
    const navigate = useNavigate();
    const user = JSON.parse(localStorage.getItem('user') || '{}');

    useEffect(() => {
        fetchData();
    }, []);

    const fetchData = async () => {
        setLoading(true);
        try {
            const [jobsRes, appsRes] = await Promise.all([
                api.get('/jobs'),
                api.get('/jobs/my/applications')
            ]);
            setJobs(jobsRes.data || []);
            setApplications(appsRes.data || []);
        } catch (error) {
            console.error('Error fetching data:', error);
        } finally {
            setLoading(false);
        }
    };

    const hasApplied = (jobId) => {
        return applications.some(app => app.job_id === jobId);
    };

    if (loading) {
        return (
            <Layout user={user}>
                <div className="flex justify-center items-center h-64">
                    <FaSpinner className="animate-spin text-4xl text-indigo-600" />
                    <span className="ml-3 text-gray-600">Loading jobs...</span>
                </div>
            </Layout>
        );
    }

    return (
        <Layout user={user}>
            <div className="max-w-7xl mx-auto">
                {/* Header */}
                <div className="bg-gradient-to-r from-indigo-500 to-purple-600 rounded-2xl p-8 text-white mb-8">
                    <h1 className="text-3xl font-bold mb-2">Find Your Dream Job</h1>
                    <p className="text-indigo-100">Browse opportunities that match your skills</p>
                </div>

                {jobs.length === 0 ? (
                    <div className="bg-white rounded-xl p-12 text-center shadow">
                        <FaBriefcase className="text-5xl text-gray-300 mx-auto mb-4" />
                        <p className="text-gray-500 text-lg">No job listings available at the moment.</p>
                    </div>
                ) : (
                    <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {jobs.map(job => {
                            const applied = hasApplied(job.id);
                            
                            return (
                                <div 
                                    key={job.id} 
                                    className="bg-white rounded-xl shadow-lg overflow-hidden hover:shadow-xl transition cursor-pointer"
                                    onClick={() => navigate(`/job/${job.id}`)}
                                >
                                    <div className="p-6">
                                        <h3 className="text-xl font-semibold text-gray-800 mb-2">{job.title}</h3>
                                        <p className="text-gray-600 mb-3">{job.company_name || 'Company'}</p>
                                        <p className="text-gray-500 text-sm line-clamp-2 mb-4">
                                            {job.description?.substring(0, 100)}...
                                        </p>
                                        
                                        {/* Required Skills Preview */}
                                        {job.required_skills && job.required_skills.length > 0 && (
                                            <div className="flex flex-wrap gap-1 mb-4">
                                                {job.required_skills.slice(0, 3).map((skill, idx) => (
                                                    <span key={idx} className="px-2 py-1 bg-indigo-100 text-indigo-800 rounded-full text-xs">
                                                        {skill.name}
                                                    </span>
                                                ))}
                                                {job.required_skills.length > 3 && (
                                                    <span className="px-2 py-1 bg-gray-100 text-gray-600 rounded-full text-xs">
                                                        +{job.required_skills.length - 3}
                                                    </span>
                                                )}
                                            </div>
                                        )}
                                        
                                        <div className="flex justify-between items-center mt-4 pt-3 border-t">
                                            {applied ? (
                                                <span className="text-green-600 text-sm font-medium flex items-center gap-1">
                                                    ✓ Applied
                                                </span>
                                            ) : (
                                                <span className="text-gray-400 text-sm">New</span>
                                            )}
                                            <button 
                                                className="text-indigo-600 hover:text-indigo-800 font-medium flex items-center gap-1"
                                                onClick={(e) => {
                                                    e.stopPropagation();
                                                    navigate(`/job/${job.id}`);
                                                }}
                                            >
                                                View Details <FaEye size={14} />
                                            </button>
                                        </div>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                )}
            </div>
        </Layout>
    );
};

export default JobListings;