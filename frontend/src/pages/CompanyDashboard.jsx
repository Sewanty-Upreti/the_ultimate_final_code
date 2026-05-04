import React, { useState, useEffect, useCallback } from 'react';
import Layout from '../components/Layout';
import api from '../api';
import { FaBriefcase, FaUsers, FaCheck, FaTimes, FaVideo, FaSpinner, FaCalendarAlt } from 'react-icons/fa';

const CompanyDashboard = () => {
    const [jobs, setJobs] = useState([]);
    const [selectedJob, setSelectedJob] = useState(null);
    const [applications, setApplications] = useState({});
    const [interviews, setInterviews] = useState([]);
    const [newJob, setNewJob] = useState({ title: '', description: '', requiredSkills: [] });
    const [skillInput, setSkillInput] = useState('');
    const [searchSkills, setSearchSkills] = useState('');
    const [candidates, setCandidates] = useState([]);
    const [loading, setLoading] = useState(false);
    const [showInterviewModal, setShowInterviewModal] = useState(false);
    const [selectedApplication, setSelectedApplication] = useState(null);
    const [interviewData, setInterviewData] = useState({
        date: '',
        time: '',
        meetingLink: '',
        notes: ''
    });
    const user = JSON.parse(localStorage.getItem('user') || '{}');

    const fetchJobs = useCallback(async () => {
        try {
            const response = await api.get('/jobs/company');
            setJobs(response.data);
            if (response.data.length > 0 && !selectedJob) {
                setSelectedJob(response.data[0]);
                fetchApplications(response.data[0].id);
                fetchInterviews(response.data[0].id);
            }
        } catch (error) {
            console.error('Error fetching jobs:', error);
        }
    }, [selectedJob]);

    const fetchApplications = async (jobId) => {
        try {
            const response = await api.get(`/pipeline/applications/${jobId}`);
            setApplications(response.data);
        } catch (error) {
            console.error('Error fetching applications:', error);
        }
    };

    const fetchInterviews = async (jobId) => {
        try {
            const response = await api.get(`/interviews/company/${jobId}`);
            setInterviews(response.data);
        } catch (error) {
            console.error('Error fetching interviews:', error);
        }
    };

    const fetchCandidates = async () => {
        try {
            const response = await api.get('/jobs/candidates/search');
            setCandidates(response.data);
        } catch (error) {
            console.error('Error fetching candidates:', error);
        }
    };

    useEffect(() => {
        fetchJobs();
        fetchCandidates();
    }, [fetchJobs]);

    const searchCandidatesBySkill = async () => {
        if (!searchSkills) {
            fetchCandidates();
            return;
        }
        setLoading(true);
        try {
            const response = await api.get(`/jobs/candidates/search?skills=${searchSkills}`);
            setCandidates(response.data);
        } catch (error) {
            console.error('Error searching candidates:', error);
        } finally {
            setLoading(false);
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

    const handleUpdatePipeline = async (applicationId, stage) => {
        try {
            await api.put('/pipeline/update', { applicationId, stage });
            if (selectedJob) {
                fetchApplications(selectedJob.id);
            }
            alert(`Candidate moved to ${stage}`);
        } catch (error) {
            alert('Failed to update pipeline');
        }
    };

    const openInterviewModal = (application) => {
        setSelectedApplication(application);
        
        // Set default date and time (tomorrow at 10 AM)
        const tomorrow = new Date();
        tomorrow.setDate(tomorrow.getDate() + 1);
        tomorrow.setHours(10, 0, 0, 0);
        
        const dateStr = tomorrow.toISOString().split('T')[0];
        const timeStr = '10:00';
        
        setInterviewData({
            date: dateStr,
            time: timeStr,
            meetingLink: '',
            notes: ''
        });
        setShowInterviewModal(true);
    };

    const handleScheduleInterview = async () => {
        if (!interviewData.date || !interviewData.time) {
            alert('Please select date and time');
            return;
        }
        
        const scheduledAt = `${interviewData.date} ${interviewData.time}:00`;
        
        try {
            await api.post('/interviews/schedule', {
                applicationId: selectedApplication.application_id,
                scheduledAt: scheduledAt,
                meetingLink: interviewData.meetingLink || null,
                notes: interviewData.notes || null
            });
            
            if (selectedJob) {
                fetchApplications(selectedJob.id);
                fetchInterviews(selectedJob.id);
            }
            
            setShowInterviewModal(false);
            setSelectedApplication(null);
            alert('Interview scheduled successfully! The candidate will be notified.');
        } catch (error) {
            alert('Failed to schedule interview: ' + (error.response?.data?.error || error.message));
        }
    };

    const handleJobSelect = (job) => {
        setSelectedJob(job);
        fetchApplications(job.id);
        fetchInterviews(job.id);
    };

    const stages = [
        { key: 'applied', label: 'Applied', color: 'blue', icon: <FaUsers /> },
        { key: 'shortlisted', label: 'Shortlisted', color: 'yellow', icon: <FaCheck /> },
        { key: 'interview', label: 'Interview', color: 'purple', icon: <FaVideo /> },
        { key: 'selected', label: 'Selected', color: 'green', icon: <FaCheck /> },
        { key: 'rejected', label: 'Rejected', color: 'red', icon: <FaTimes /> }
    ];

    return (
        <Layout user={user}>
            <div className="space-y-8">
                {/* Welcome Header */}
                <div className="bg-gradient-to-r from-green-500 to-teal-600 rounded-2xl p-8 text-white">
                    <h1 className="text-3xl font-bold mb-2">Company Dashboard</h1>
                    <p className="text-green-100">Manage your jobs, find talent, and schedule interviews</p>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                    {/* Left Panel - Jobs & Post Job */}
                    <div className="lg:col-span-1 space-y-6">
                        {/* My Jobs List */}
                        <div className="bg-white rounded-xl shadow-lg p-6">
                            <h2 className="text-xl font-bold mb-4 flex items-center gap-2">
                                <FaBriefcase /> My Jobs
                            </h2>
                            <div className="space-y-2 max-h-96 overflow-y-auto">
                                {jobs.map((job) => (
                                    <button
                                        key={job.id}
                                        onClick={() => handleJobSelect(job)}
                                        className={`w-full text-left p-4 rounded-lg transition ${
                                            selectedJob?.id === job.id
                                                ? 'bg-indigo-100 border-2 border-indigo-500'
                                                : 'bg-gray-50 hover:bg-gray-100'
                                        }`}
                                    >
                                        <div className="font-semibold">{job.title}</div>
                                        <div className="text-sm text-gray-600 mt-1">
                                            {job.application_count || 0} applicants
                                        </div>
                                        <div className="text-xs text-gray-500 mt-1">
                                            Status: {job.status}
                                        </div>
                                    </button>
                                ))}
                                {jobs.length === 0 && (
                                    <div className="text-center text-gray-500 py-8">
                                        No jobs posted yet
                                    </div>
                                )}
                            </div>
                        </div>

                        {/* Post New Job */}
                        <div className="bg-white rounded-xl shadow-lg p-6">
                            <h2 className="text-xl font-bold mb-4">Post New Job</h2>
                            <div className="space-y-3">
                                <input
                                    type="text"
                                    placeholder="Job Title"
                                    value={newJob.title}
                                    onChange={(e) => setNewJob({ ...newJob, title: e.target.value })}
                                    className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-indigo-500"
                                />
                                <textarea
                                    placeholder="Job Description"
                                    value={newJob.description}
                                    onChange={(e) => setNewJob({ ...newJob, description: e.target.value })}
                                    className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-indigo-500"
                                    rows="3"
                                />
                                <div>
                                    <div className="flex gap-2 mb-2">
                                        <input
                                            type="text"
                                            placeholder="Required Skill (e.g., JavaScript)"
                                            value={skillInput}
                                            onChange={(e) => setSkillInput(e.target.value)}
                                            className="flex-1 px-3 py-2 border rounded-lg"
                                            onKeyPress={(e) => e.key === 'Enter' && handleAddSkill()}
                                        />
                                        <button
                                            onClick={handleAddSkill}
                                            className="px-4 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700"
                                        >
                                            Add
                                        </button>
                                    </div>
                                    <div className="flex flex-wrap gap-2">
                                        {newJob.requiredSkills.map((skill, idx) => (
                                            <span key={idx} className="px-2 py-1 bg-indigo-100 text-indigo-800 rounded-full text-sm flex items-center">
                                                {skill.name}
                                                <button onClick={() => handleRemoveSkill(idx)} className="ml-2 text-red-500 hover:text-red-700">×</button>
                                            </span>
                                        ))}
                                    </div>
                                </div>
                                <button
                                    onClick={handlePostJob}
                                    className="w-full bg-indigo-600 text-white py-2 rounded-lg hover:bg-indigo-700 font-semibold"
                                >
                                    Post Job
                                </button>
                            </div>
                        </div>

                        {/* Search Candidates by Skills */}
                        <div className="bg-white rounded-xl shadow-lg p-6">
                            <h2 className="text-xl font-bold mb-4">Find Candidates</h2>
                            <div className="space-y-3">
                                <input
                                    type="text"
                                    placeholder="Search by skills (comma separated)"
                                    value={searchSkills}
                                    onChange={(e) => setSearchSkills(e.target.value)}
                                    className="w-full px-3 py-2 border rounded-lg"
                                />
                                <button
                                    onClick={searchCandidatesBySkill}
                                    className="w-full bg-green-600 text-white py-2 rounded-lg hover:bg-green-700"
                                >
                                    Search Candidates
                                </button>
                            </div>
                            
                            <div className="mt-4 max-h-64 overflow-y-auto space-y-2">
                                {loading ? (
                                    <div className="flex justify-center py-4">
                                        <FaSpinner className="animate-spin text-indigo-600 text-2xl" />
                                    </div>
                                ) : candidates.length === 0 ? (
                                    <p className="text-gray-500 text-center py-4">No candidates found</p>
                                ) : (
                                    candidates.map((candidate) => (
                                        <div key={candidate.id} className="p-3 bg-gray-50 rounded-lg hover:bg-gray-100 transition">
                                            <div className="font-semibold">{candidate.name}</div>
                                            <div className="text-sm text-gray-600">
                                                Skills: {candidate.skills?.slice(0, 3).map(s => s.name).join(', ') || 'No skills listed'}
                                            </div>
                                        </div>
                                    ))
                                )}
                            </div>
                        </div>
                    </div>

                    {/* Right Panel - Hiring Pipeline */}
                    <div className="lg:col-span-2">
                        {selectedJob ? (
                            <div className="bg-white rounded-xl shadow-lg p-6">
                                <h2 className="text-2xl font-bold mb-4">
                                    Hiring Pipeline: {selectedJob.title}
                                </h2>
                                
                                <div className="grid grid-cols-5 gap-4 mb-8 overflow-x-auto">
                                    {stages.map((stage) => (
                                        <div key={stage.key} className="bg-gray-50 rounded-lg p-3 min-w-[150px]">
                                            <div className={`flex items-center justify-between mb-3 text-${stage.color}-600`}>
                                                <span className="font-semibold text-sm">{stage.label}</span>
                                                {stage.icon}
                                            </div>
                                            <div className="space-y-2 max-h-96 overflow-y-auto">
                                                {(applications[stage.key] || []).map((app) => (
                                                    <div key={app.application_id} className="bg-white rounded-lg p-3 shadow-sm border">
                                                        <div className="font-medium text-sm">{app.candidate_name}</div>
                                                        <div className="text-xs text-gray-500 mt-1">
                                                            Skills: {app.skills?.slice(0, 2).map(s => s.name).join(', ')}
                                                        </div>
                                                        
                                                        <div className="mt-2 space-y-1">
                                                            {stage.key === 'applied' && (
                                                                <button
                                                                    onClick={() => handleUpdatePipeline(app.application_id, 'shortlisted')}
                                                                    className="w-full text-xs bg-blue-500 text-white py-1 rounded hover:bg-blue-600"
                                                                >
                                                                    Shortlist
                                                                </button>
                                                            )}
                                                            {stage.key === 'shortlisted' && (
                                                                <button
                                                                    onClick={() => openInterviewModal(app)}
                                                                    className="w-full text-xs bg-purple-500 text-white py-1 rounded hover:bg-purple-600 flex items-center justify-center gap-1"
                                                                >
                                                                    <FaCalendarAlt size={10} /> Schedule Interview
                                                                </button>
                                                            )}
                                                            {stage.key === 'interview' && (
                                                                <div className="space-y-1">
                                                                    {app.scheduled_at && (
                                                                        <div className="text-xs text-gray-600">
                                                                            📅 {new Date(app.scheduled_at).toLocaleDateString()}
                                                                        </div>
                                                                    )}
                                                                    <div className="flex gap-1 mt-1">
                                                                        <button
                                                                            onClick={() => handleUpdatePipeline(app.application_id, 'selected')}
                                                                            className="flex-1 text-xs bg-green-500 text-white py-1 rounded hover:bg-green-600"
                                                                        >
                                                                            Select
                                                                        </button>
                                                                        <button
                                                                            onClick={() => handleUpdatePipeline(app.application_id, 'rejected')}
                                                                            className="flex-1 text-xs bg-red-500 text-white py-1 rounded hover:bg-red-600"
                                                                        >
                                                                            Reject
                                                                        </button>
                                                                    </div>
                                                                </div>
                                                            )}
                                                        </div>
                                                    </div>
                                                ))}
                                                {(!applications[stage.key] || applications[stage.key].length === 0) && (
                                                    <div className="text-center text-gray-400 text-xs py-4">
                                                        No candidates
                                                    </div>
                                                )}
                                            </div>
                                        </div>
                                    ))}
                                </div>

                                {/* Interviews Summary */}
                                {interviews.length > 0 && (
                                    <div className="mt-6 pt-6 border-t">
                                        <h3 className="font-bold text-lg mb-3">Interview History</h3>
                                        <div className="space-y-2">
                                            {interviews.map(interview => (
                                                <div key={interview.id} className="bg-gray-50 p-3 rounded-lg flex justify-between items-center">
                                                    <div>
                                                        <div className="font-medium">{interview.candidate_name}</div>
                                                        <div className="text-sm text-gray-600">
                                                            {new Date(interview.scheduled_at).toLocaleString()}
                                                        </div>
                                                        {interview.meeting_link && (
                                                            <a href={interview.meeting_link} target="_blank" rel="noopener noreferrer" className="text-xs text-indigo-600 hover:underline">
                                                                Meeting Link
                                                            </a>
                                                        )}
                                                    </div>
                                                    <div>
                                                        {interview.student_response === 'accepted' && (
                                                            <span className="bg-green-100 text-green-700 px-2 py-1 rounded-full text-xs">Accepted</span>
                                                        )}
                                                        {interview.student_response === 'rejected' && (
                                                            <span className="bg-red-100 text-red-700 px-2 py-1 rounded-full text-xs">Declined</span>
                                                        )}
                                                        {!interview.student_response && (
                                                            <span className="bg-yellow-100 text-yellow-700 px-2 py-1 rounded-full text-xs">Pending</span>
                                                        )}
                                                    </div>
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                )}
                            </div>
                        ) : (
                            <div className="bg-white rounded-xl shadow-lg p-12 text-center text-gray-500">
                                Select a job to view the hiring pipeline
                            </div>
                        )}
                    </div>
                </div>
            </div>

            {/* Interview Scheduling Modal with Calendar */}
            {showInterviewModal && (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
                    <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full p-6">
                        <h2 className="text-2xl font-bold mb-4 flex items-center gap-2">
                            <FaCalendarAlt className="text-purple-500" /> Schedule Interview
                        </h2>
                        <p className="text-gray-600 mb-4">
                            Scheduling for: <span className="font-semibold">{selectedApplication?.candidate_name}</span>
                        </p>
                        
                        <div className="space-y-4">
                            {/* Date Picker */}
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Select Date</label>
                                <input
                                    type="date"
                                    value={interviewData.date}
                                    onChange={(e) => setInterviewData({ ...interviewData, date: e.target.value })}
                                    min={new Date().toISOString().split('T')[0]}
                                    className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-purple-500"
                                />
                            </div>
                            
                            {/* Time Picker */}
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Select Time</label>
                                <input
                                    type="time"
                                    value={interviewData.time}
                                    onChange={(e) => setInterviewData({ ...interviewData, time: e.target.value })}
                                    className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-purple-500"
                                />
                            </div>
                            
                            {/* Meeting Link */}
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">
                                    Meeting Link (Google Meet/Zoom)
                                </label>
                                <input
                                    type="url"
                                    placeholder="https://meet.google.com/xxx-xxxx-xxx"
                                    value={interviewData.meetingLink}
                                    onChange={(e) => setInterviewData({ ...interviewData, meetingLink: e.target.value })}
                                    className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-purple-500"
                                />
                            </div>
                            
                            {/* Notes */}
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Additional Notes</label>
                                <textarea
                                    placeholder="Any instructions for the candidate..."
                                    value={interviewData.notes}
                                    onChange={(e) => setInterviewData({ ...interviewData, notes: e.target.value })}
                                    rows="3"
                                    className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-purple-500"
                                />
                            </div>
                        </div>
                        
                        <div className="flex gap-3 mt-6">
                            <button
                                onClick={handleScheduleInterview}
                                className="flex-1 bg-purple-600 text-white py-2 rounded-lg hover:bg-purple-700 font-semibold"
                            >
                                Schedule Interview
                            </button>
                            <button
                                onClick={() => setShowInterviewModal(false)}
                                className="flex-1 bg-gray-300 text-gray-700 py-2 rounded-lg hover:bg-gray-400 font-semibold"
                            >
                                Cancel
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </Layout>
    );
};

export default CompanyDashboard;