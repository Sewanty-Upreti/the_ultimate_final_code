import React, { useState, useEffect, useCallback } from 'react';
import Layout from '../components/Layout';
import api from '../api';
import {
    FaBriefcase, FaUsers, FaUserCheck, FaChartLine, FaEdit, FaSave, FaTimes,
    FaBuilding, FaMapMarkerAlt, FaCheckCircle, FaUserPlus, FaVideo, FaUser, FaCalendarAlt
} from 'react-icons/fa';

const CompanyDashboard = () => {
    const [activeTab, setActiveTab] = useState('jobs');
    const [jobs, setJobs] = useState([]);
    const [selectedJob, setSelectedJob] = useState(null);
    const [applications, setApplications] = useState({});
    const [candidates, setCandidates] = useState([]);
    const [filteredCandidates, setFilteredCandidates] = useState([]);
    const [searchSkills, setSearchSkills] = useState('');
    const [stats, setStats] = useState({});
    const [analytics, setAnalytics] = useState([]);
    const [profile, setProfile] = useState(null);
    const [isEditing, setIsEditing] = useState(false);
    const [editForm, setEditForm] = useState({ name: '', industry: '', location: '', website: '', bio: '' });
    const [newJob, setNewJob] = useState({ title: '', description: '', requiredSkills: [], expiresAt: '' });
    const [skillInput, setSkillInput] = useState('');
    const [loading, setLoading] = useState(true);
    const [interviewDate, setInterviewDate] = useState('');
    const [interviewLink, setInterviewLink] = useState('');
    const [showInterviewModal, setShowInterviewModal] = useState(false);
    const [selectedApplicationId, setSelectedApplicationId] = useState(null);
    const [candidateModal, setCandidateModal] = useState(null);
    const user = JSON.parse(localStorage.getItem('user') || '{}');

    const fetchApplications = useCallback(async (jobId) => {
        try {
            const response = await api.get(`/pipeline/applications/${jobId}`);
            setApplications(response.data);
        } catch (error) {
            console.error('Error fetching applications:', error);
        }
    }, []);

    const fetchAllData = useCallback(async () => {
        setLoading(true);
        try {
            const [jobsRes, statsRes, profileRes, candidatesRes, analyticsRes] = await Promise.all([
                api.get('/jobs/company'),
                api.get('/pipeline/stats'),
                api.get('/company/profile'),
                api.get('/company/candidates'),
                api.get('/company/analytics')
            ]);
            setJobs(jobsRes.data || []);
            setStats(statsRes.data || { total_jobs: 0, total_applicants: 0, shortlisted: 0, hired_this_month: 0 });
            setProfile(profileRes.data);
            setCandidates(candidatesRes.data || []);
            setFilteredCandidates(candidatesRes.data || []);
            setAnalytics(analyticsRes.data || []);
            if (profileRes.data) {
                setEditForm({
                    name: profileRes.data.name || '',
                    industry: profileRes.data.industry || '',
                    location: profileRes.data.location || '',
                    website: profileRes.data.website || '',
                    bio: profileRes.data.bio || ''
                });
            }
            if (jobsRes.data.length > 0) {
                setSelectedJob(prev => {
                    if (!prev) { fetchApplications(jobsRes.data[0].id); return jobsRes.data[0]; }
                    return prev;
                });
            }
        } catch (error) {
            console.error('Error fetching data:', error);
        } finally {
            setLoading(false);
        }
    }, [fetchApplications]);

    useEffect(() => { fetchAllData(); }, [fetchAllData]);

    const handleJobSelect = async (job) => {
        setSelectedJob(job);
        await fetchApplications(job.id);
    };

    const handlePostJob = async () => {
        if (!newJob.title || !newJob.description) { alert('Please fill title and description'); return; }
        try {
            await api.post('/jobs', {
                title: newJob.title,
                description: newJob.description,
                requiredSkills: newJob.requiredSkills,
                expiresAt: newJob.expiresAt || null
            });
            setNewJob({ title: '', description: '', requiredSkills: [], expiresAt: '' });
            fetchAllData();
            alert('Job posted successfully!');
        } catch (error) { alert('Failed to post job'); }
    };

    const handleAddSkill = () => {
        if (skillInput.trim()) {
            setNewJob({ ...newJob, requiredSkills: [...newJob.requiredSkills, { name: skillInput.trim() }] });
            setSkillInput('');
        }
    };

    const handleRemoveSkill = (index) => {
        setNewJob({ ...newJob, requiredSkills: newJob.requiredSkills.filter((_, i) => i !== index) });
    };

    const handleUpdatePipeline = async (applicationId, stage) => {
        try {
            await api.put('/pipeline/update', { applicationId, stage });
            if (selectedJob) await fetchApplications(selectedJob.id);
            await fetchAllData();
            alert(`Candidate moved to ${stage} stage.`);
        } catch (error) { alert(error.response?.data?.error || 'Failed to update pipeline'); }
    };

    const openInterviewModal = (applicationId) => {
        setSelectedApplicationId(applicationId);
        setShowInterviewModal(true);
        setInterviewDate('');
        setInterviewLink('');
    };

    const handleScheduleInterview = async () => {
        if (!interviewDate) { alert('Please enter interview date and time'); return; }
        try {
            await api.post('/interviews/schedule', {
                applicationId: selectedApplicationId,
                scheduledAt: interviewDate,
                meetingLink: interviewLink || null
            });
            setShowInterviewModal(false);
            if (selectedJob) await fetchApplications(selectedJob.id);
            alert('Interview scheduled! The candidate has been notified.');
        } catch (error) { alert('Failed to schedule interview'); }
    };

    const handleSelectCandidate = async (applicationId) => {
        if (window.confirm('Select this candidate? They will be notified.')) {
            try {
                await api.post('/interviews/select-candidate', { applicationId });
                if (selectedJob) await fetchApplications(selectedJob.id);
                alert('Candidate selected and notified!');
            } catch (error) { alert('Failed to select candidate'); }
        }
    };

    const searchCandidates = () => {
        if (!searchSkills.trim()) { setFilteredCandidates(candidates); return; }
        const skills = searchSkills.split(',').map(s => s.trim().toLowerCase());
        setFilteredCandidates(candidates.filter(candidate => {
            const candidateSkills = (candidate.skills || []).map(s => s.name.toLowerCase());
            return skills.some(skill => candidateSkills.includes(skill));
        }));
    };

    const handleUpdateProfile = async () => {
        try {
            await api.put('/company/profile', editForm);
            setProfile({ ...profile, ...editForm });
            setIsEditing(false);
            alert('Profile updated!');
        } catch (error) { alert('Failed to update profile'); }
    };

    const getStageCount = (stage) => applications[stage]?.length || 0;

    // Pipeline stages — no rejected
    const stages = [
        { key: 'applied', label: 'Applied', color: 'blue', icon: <FaUserPlus /> },
        { key: 'shortlisted', label: 'Shortlisted', color: 'yellow', icon: <FaUserCheck /> },
        { key: 'interview', label: 'Interview', color: 'purple', icon: <FaVideo /> },
        { key: 'selected', label: 'Selected', color: 'green', icon: <FaCheckCircle /> },
    ];

    const stageColorMap = {
        blue:   { bg: 'bg-blue-50',   border: 'border-blue-200',   text: 'text-blue-700',   badge: 'bg-blue-500' },
        yellow: { bg: 'bg-yellow-50', border: 'border-yellow-200', text: 'text-yellow-700', badge: 'bg-yellow-500' },
        purple: { bg: 'bg-purple-50', border: 'border-purple-200', text: 'text-purple-700', badge: 'bg-purple-500' },
        green:  { bg: 'bg-green-50',  border: 'border-green-200',  text: 'text-green-700',  badge: 'bg-green-500' },
    };

    // Analytics: aggregate by stage
    const analyticsStages = ['applied', 'shortlisted', 'interview', 'selected'];
    const stageTotals = analyticsStages.reduce((acc, s) => {
        acc[s] = analytics.filter(a => a.stage === s).reduce((sum, a) => sum + parseInt(a.count || 0), 0);
        return acc;
    }, {});
    const analyticsBarColors = { applied: 'bg-blue-400', shortlisted: 'bg-yellow-400', interview: 'bg-purple-400', selected: 'bg-green-500' };
    const maxCount = Math.max(...Object.values(stageTotals), 1);

    if (loading) {
        return (
            <Layout user={user}>
                <div className="flex justify-center items-center h-64 text-gray-400">Loading company dashboard...</div>
            </Layout>
        );
    }

    return (
        <Layout user={user}>
            <div className="space-y-6">
                {/* Company Profile Header */}
                <div className="bg-gradient-to-r from-blue-600 to-cyan-600 rounded-2xl p-6 text-white">
                    <div className="flex justify-between items-start">
                        <div className="flex items-center gap-4">
                            <div className="w-14 h-14 rounded-xl bg-white/20 flex items-center justify-center text-2xl font-bold">
                                {profile?.name?.charAt(0) || 'C'}
                            </div>
                            <div>
                                <h1 className="text-2xl font-bold">{profile?.name || 'Company'}</h1>
                                <p className="text-blue-100 text-sm">{user?.email}</p>
                                <div className="flex gap-3 mt-1.5 text-xs text-blue-100">
                                    {profile?.industry && <span className="flex items-center gap-1"><FaBuilding className="text-xs" /> {profile.industry}</span>}
                                    {profile?.location && <span className="flex items-center gap-1"><FaMapMarkerAlt className="text-xs" /> {profile.location}</span>}
                                    {profile?.website && <a href={profile.website} target="_blank" rel="noopener noreferrer" className="hover:underline">{profile.website}</a>}
                                </div>
                            </div>
                        </div>
                        <button
                            onClick={() => { setIsEditing(true); setEditForm({ name: profile?.name || '', industry: profile?.industry || '', location: profile?.location || '', website: profile?.website || '', bio: profile?.bio || '' }); }}
                            className="bg-white/20 hover:bg-white/30 px-4 py-2 rounded-xl flex items-center gap-2 text-sm transition"
                        >
                            <FaEdit /> Edit Profile
                        </button>
                    </div>
                    {profile?.bio && <p className="mt-3 text-blue-100 text-sm">{profile.bio}</p>}
                </div>

                {/* Stats Row */}
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    {[
                        { label: 'Active Jobs', value: stats.total_jobs || 0, icon: <FaBriefcase />, color: 'text-blue-500' },
                        { label: 'Total Applicants', value: stats.total_applicants || 0, icon: <FaUsers />, color: 'text-green-500' },
                        { label: 'Shortlisted', value: stats.shortlisted || 0, icon: <FaUserCheck />, color: 'text-yellow-500' },
                        { label: 'Total Hired', value: stats.hired_this_month || 0, icon: <FaCheckCircle />, color: 'text-purple-500' },
                    ].map((s, i) => (
                        <div key={i} className="bg-white rounded-xl shadow-sm border border-gray-100 p-4 text-center">
                            <div className={`${s.color} text-2xl mx-auto mb-2 flex justify-center`}>{s.icon}</div>
                            <div className="text-2xl font-bold text-gray-800">{s.value}</div>
                            <div className="text-xs text-gray-500 mt-0.5">{s.label}</div>
                        </div>
                    ))}
                </div>

                {/* Tabs */}
                <div className="border-b border-gray-200">
                    <nav className="flex space-x-1">
                        {[
                            ['jobs', <FaBriefcase />, 'Jobs & Pipeline'],
                            ['talent', <FaUsers />, 'Talent Pool'],
                            ['analytics', <FaChartLine />, 'Analytics'],
                        ].map(([key, icon, label]) => (
                            <button key={key} onClick={() => setActiveTab(key)}
                                className={`flex items-center gap-2 px-4 py-2.5 text-sm font-medium border-b-2 transition ${activeTab === key ? 'text-blue-600 border-blue-600' : 'text-gray-500 border-transparent hover:text-gray-700'}`}>
                                {icon} {label}
                            </button>
                        ))}
                    </nav>
                </div>

                {/* Jobs & Pipeline Tab */}
                {activeTab === 'jobs' && (
                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                        {/* Left Panel */}
                        <div className="lg:col-span-1 space-y-5">
                            <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-4">
                                <h2 className="text-base font-bold text-gray-800 mb-3">My Jobs</h2>
                                {jobs.length === 0 ? (
                                    <div className="text-center text-gray-400 text-sm py-6">No jobs posted yet</div>
                                ) : (
                                    <div className="space-y-2">
                                        {jobs.map(job => (
                                            <button key={job.id} onClick={() => handleJobSelect(job)}
                                                className={`w-full text-left p-3 rounded-lg transition-all ${selectedJob?.id === job.id ? 'bg-blue-50 border-2 border-blue-400' : 'bg-gray-50 hover:bg-gray-100 border border-transparent'}`}>
                                                <div className="font-semibold text-sm text-gray-800">{job.title}</div>
                                                <div className="text-xs text-gray-500 mt-0.5 flex items-center gap-2">
                                                    <span>{job.application_count || 0} applicants</span>
                                                    <span className={`px-1.5 py-0.5 rounded text-xs font-medium ${job.status === 'active' ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-500'}`}>
                                                        {job.status}
                                                    </span>
                                                </div>
                                                {job.expires_at && (
                                                    <div className="text-xs text-orange-500 mt-0.5 flex items-center gap-1">
                                                        <FaCalendarAlt className="text-xs" />
                                                        Expires: {new Date(job.expires_at).toLocaleDateString()}
                                                    </div>
                                                )}
                                            </button>
                                        ))}
                                    </div>
                                )}
                            </div>

                            {/* Post New Job */}
                            <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-4">
                                <h2 className="text-base font-bold text-gray-800 mb-3">Post New Job</h2>
                                <div className="space-y-3">
                                    <input type="text" placeholder="Job Title" value={newJob.title}
                                        onChange={(e) => setNewJob({ ...newJob, title: e.target.value })}
                                        className="w-full px-3 py-2 border border-gray-200 rounded-xl text-sm focus:ring-2 focus:ring-blue-400 focus:outline-none" />
                                    <textarea placeholder="Job Description" value={newJob.description}
                                        onChange={(e) => setNewJob({ ...newJob, description: e.target.value })}
                                        className="w-full px-3 py-2 border border-gray-200 rounded-xl text-sm focus:ring-2 focus:ring-blue-400 focus:outline-none" rows="3" />
                                    <div>
                                        <div className="flex gap-2 mb-2">
                                            <input type="text" placeholder="Required Skill" value={skillInput}
                                                onChange={(e) => setSkillInput(e.target.value)}
                                                onKeyPress={(e) => e.key === 'Enter' && handleAddSkill()}
                                                className="flex-1 px-3 py-2 border border-gray-200 rounded-xl text-sm focus:outline-none" />
                                            <button onClick={handleAddSkill} className="px-3 py-2 bg-gray-600 text-white rounded-xl text-sm hover:bg-gray-700">Add</button>
                                        </div>
                                        <div className="flex flex-wrap gap-1.5">
                                            {newJob.requiredSkills.map((skill, idx) => (
                                                <span key={idx} className="flex items-center gap-1 px-2 py-1 bg-blue-50 text-blue-700 rounded-full text-xs">
                                                    {skill.name}
                                                    <button onClick={() => handleRemoveSkill(idx)} className="text-red-400 hover:text-red-600">×</button>
                                                </span>
                                            ))}
                                        </div>
                                    </div>
                                    <div>
                                        <label className="block text-xs text-gray-500 mb-1 flex items-center gap-1">
                                            <FaCalendarAlt className="text-orange-400" /> Vacancy Expires On (optional)
                                        </label>
                                        <input type="date" value={newJob.expiresAt}
                                            onChange={(e) => setNewJob({ ...newJob, expiresAt: e.target.value })}
                                            min={new Date().toISOString().split('T')[0]}
                                            className="w-full px-3 py-2 border border-gray-200 rounded-xl text-sm focus:ring-2 focus:ring-orange-300 focus:outline-none" />
                                        <p className="text-xs text-gray-400 mt-1">Job will auto-close on this date.</p>
                                    </div>
                                    <button onClick={handlePostJob} className="w-full bg-blue-600 text-white py-2 rounded-xl text-sm hover:bg-blue-700 font-medium transition">Post Job</button>
                                </div>
                            </div>
                        </div>

                        {/* Right Panel - Hiring Pipeline */}
                        <div className="lg:col-span-2">
                            {selectedJob ? (
                                <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-5">
                                    <div className="flex justify-between items-center mb-5">
                                        <h2 className="text-lg font-bold text-gray-800">Hiring Pipeline</h2>
                                        <span className="text-sm text-gray-400 font-medium">{selectedJob.title}</span>
                                    </div>
                                    <div className="space-y-4">
                                        {stages.map(stage => {
                                            const c = stageColorMap[stage.color];
                                            const apps = applications[stage.key] || [];
                                            return (
                                                <div key={stage.key} className={`rounded-xl border ${c.border} ${c.bg} p-4`}>
                                                    <div className="flex items-center justify-between mb-3">
                                                        <div className={`flex items-center gap-2 font-semibold text-sm ${c.text}`}>
                                                            {stage.icon} {stage.label}
                                                        </div>
                                                        <span className={`${c.badge} text-white text-xs px-2 py-0.5 rounded-full font-medium`}>
                                                            {getStageCount(stage.key)}
                                                        </span>
                                                    </div>
                                                    {apps.length === 0 ? (
                                                        <p className="text-xs text-gray-400 text-center py-1">No candidates</p>
                                                    ) : (
                                                        <div className="space-y-2">
                                                            {apps.map(app => (
                                                                <div key={app.application_id} className="bg-white rounded-lg p-3 flex justify-between items-start shadow-sm border border-gray-100">
                                                                    <div className="flex-1 min-w-0">
                                                                        <div className="font-semibold text-sm text-gray-800 truncate">{app.student_name}</div>
                                                                        <div className="text-xs text-gray-400 mt-0.5 truncate">
                                                                            {(app.skills || []).slice(0, 3).map(s => s.name).join(', ') || 'No skills listed'}
                                                                        </div>
                                                                    </div>
                                                                    <div className="flex flex-col gap-1.5 ml-3 items-end">
                                                                        <button onClick={() => setCandidateModal(app)}
                                                                            className="text-xs text-indigo-600 hover:underline whitespace-nowrap flex items-center gap-1">
                                                                            <FaUser className="text-xs" /> Profile
                                                                        </button>
                                                                        {stage.key === 'applied' && (
                                                                            <button onClick={() => handleUpdatePipeline(app.application_id, 'shortlisted')}
                                                                                className="text-xs bg-blue-500 text-white px-2.5 py-1 rounded-lg hover:bg-blue-600 transition whitespace-nowrap">
                                                                                Shortlist
                                                                            </button>
                                                                        )}
                                                                        {stage.key === 'shortlisted' && (
                                                                            <button onClick={() => openInterviewModal(app.application_id)}
                                                                                className="text-xs bg-purple-500 text-white px-2.5 py-1 rounded-lg hover:bg-purple-600 transition whitespace-nowrap">
                                                                                Schedule Interview
                                                                            </button>
                                                                        )}
                                                                        {stage.key === 'interview' && (
                                                                            <>
                                                                                {app.interview_response === 'accepted' && (
                                                                                    <button onClick={() => handleSelectCandidate(app.application_id)}
                                                                                        className="text-xs bg-green-500 text-white px-2.5 py-1 rounded-lg hover:bg-green-600 transition">
                                                                                        ✅ Select
                                                                                    </button>
                                                                                )}
                                                                                {app.interview_response === 'rejected' && (
                                                                                    <span className="text-xs text-red-500">Declined interview</span>
                                                                                )}
                                                                                {!app.interview_response && (
                                                                                    <span className="text-xs text-yellow-500">Awaiting response</span>
                                                                                )}
                                                                                {app.meeting_link && (
                                                                                    <a href={app.meeting_link} target="_blank" rel="noopener noreferrer"
                                                                                        className="text-xs text-blue-500 hover:underline">Join →</a>
                                                                                )}
                                                                            </>
                                                                        )}
                                                                        {stage.key === 'selected' && (
                                                                            <span className="text-xs text-green-600 font-medium">✓ Hired</span>
                                                                        )}
                                                                    </div>
                                                                </div>
                                                            ))}
                                                        </div>
                                                    )}
                                                </div>
                                            );
                                        })}
                                    </div>
                                </div>
                            ) : (
                                <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-12 text-center text-gray-400">
                                    <FaBriefcase className="text-5xl text-gray-200 mx-auto mb-3" />
                                    <p className="text-sm">Select a job to view the hiring pipeline</p>
                                </div>
                            )}
                        </div>
                    </div>
                )}

                {/* Talent Pool Tab */}
                {activeTab === 'talent' && (
                    <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
                        <h2 className="text-lg font-bold text-gray-800 mb-4">Talent Pool</h2>
                        <div className="flex gap-2 mb-4">
                            <input type="text" placeholder="Search by skills (e.g., JavaScript, React)" value={searchSkills}
                                onChange={(e) => setSearchSkills(e.target.value)}
                                onKeyPress={(e) => e.key === 'Enter' && searchCandidates()}
                                className="flex-1 px-4 py-2 border border-gray-200 rounded-xl text-sm focus:ring-2 focus:ring-blue-400 focus:outline-none" />
                            <button onClick={searchCandidates} className="px-4 py-2 bg-blue-600 text-white rounded-xl text-sm hover:bg-blue-700 transition">Search</button>
                            {searchSkills && <button onClick={() => { setSearchSkills(''); setFilteredCandidates(candidates); }} className="px-3 py-2 bg-gray-100 text-gray-600 rounded-xl text-sm hover:bg-gray-200">Clear</button>}
                        </div>
                        <div className="space-y-3">
                            {filteredCandidates.map(candidate => (
                                <div key={candidate.id} className="border border-gray-100 rounded-xl p-4 hover:shadow-sm transition">
                                    <div className="flex items-center gap-3 mb-2">
                                        <div className="w-9 h-9 rounded-full bg-indigo-100 flex items-center justify-center text-indigo-600 font-bold text-sm">
                                            {candidate.name?.charAt(0)}
                                        </div>
                                        <div>
                                            <div className="font-bold text-gray-800 text-sm">{candidate.name}</div>
                                            <div className="text-xs text-gray-500">{candidate.email}</div>
                                        </div>
                                    </div>
                                    <div className="flex flex-wrap gap-1.5">
                                        {(candidate.skills || []).map((skill, idx) => (
                                            <span key={idx} className="px-2 py-0.5 bg-gray-100 text-gray-600 rounded-full text-xs">{skill.name}</span>
                                        ))}
                                        {(!candidate.skills || candidate.skills.length === 0) && <span className="text-xs text-gray-400">No skills listed</span>}
                                    </div>
                                </div>
                            ))}
                            {filteredCandidates.length === 0 && <div className="text-center text-gray-400 text-sm py-8">No candidates found</div>}
                        </div>
                        <p className="text-xs text-gray-400 mt-3">{filteredCandidates.length} candidate{filteredCandidates.length !== 1 ? 's' : ''} shown</p>
                    </div>
                )}

                {/* Analytics Tab */}
                {activeTab === 'analytics' && (
                    <div className="space-y-5">
                        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
                            <h2 className="text-lg font-bold text-gray-800 mb-5">Hiring Funnel</h2>
                            {analytics.length === 0 ? (
                                <div className="text-center text-gray-400 text-sm py-8">No data available yet. Post jobs and receive applications to see analytics.</div>
                            ) : (
                                <div className="space-y-4">
                                    {analyticsStages.map(stage => {
                                        const count = stageTotals[stage];
                                        const pct = Math.round((count / maxCount) * 100);
                                        const colors = {
                                            applied: { bar: 'bg-blue-400', text: 'text-blue-600', label: 'Applied' },
                                            shortlisted: { bar: 'bg-yellow-400', text: 'text-yellow-600', label: 'Shortlisted' },
                                            interview: { bar: 'bg-purple-400', text: 'text-purple-600', label: 'Interview' },
                                            selected: { bar: 'bg-green-500', text: 'text-green-600', label: 'Selected / Hired' },
                                        };
                                        const c = colors[stage];
                                        return (
                                            <div key={stage}>
                                                <div className="flex justify-between items-center mb-1">
                                                    <span className={`text-sm font-medium ${c.text}`}>{c.label}</span>
                                                    <span className={`text-sm font-bold ${c.text}`}>{count}</span>
                                                </div>
                                                <div className="w-full bg-gray-100 rounded-full h-3">
                                                    <div className={`${c.bar} rounded-full h-3 transition-all`} style={{ width: `${pct}%` }} />
                                                </div>
                                            </div>
                                        );
                                    })}
                                    <div className="mt-4 pt-4 border-t border-gray-100 grid grid-cols-2 gap-4">
                                        <div className="bg-gray-50 rounded-xl p-4 text-center">
                                            <div className="text-2xl font-bold text-gray-800">{stageTotals.applied}</div>
                                            <div className="text-xs text-gray-500 mt-1">Total Applications</div>
                                        </div>
                                        <div className="bg-green-50 rounded-xl p-4 text-center">
                                            <div className="text-2xl font-bold text-green-700">
                                                {stageTotals.applied > 0 ? Math.round((stageTotals.selected / stageTotals.applied) * 100) : 0}%
                                            </div>
                                            <div className="text-xs text-gray-500 mt-1">Hire Rate</div>
                                        </div>
                                    </div>
                                </div>
                            )}
                        </div>

                        {/* Jobs summary */}
                        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
                            <h2 className="text-lg font-bold text-gray-800 mb-4">Jobs Overview</h2>
                            {jobs.length === 0 ? (
                                <div className="text-center text-gray-400 text-sm py-4">No jobs posted yet</div>
                            ) : (
                                <div className="space-y-2">
                                    {jobs.map(job => (
                                        <div key={job.id} className="flex justify-between items-center p-3 bg-gray-50 rounded-xl">
                                            <div>
                                                <div className="text-sm font-semibold text-gray-800">{job.title}</div>
                                                <div className="text-xs text-gray-400 mt-0.5">
                                                    {job.application_count || 0} applicants
                                                    {job.expires_at && ` · expires ${new Date(job.expires_at).toLocaleDateString()}`}
                                                </div>
                                            </div>
                                            <span className={`text-xs px-2 py-1 rounded-full font-medium ${job.status === 'active' ? 'bg-green-100 text-green-700' : 'bg-gray-200 text-gray-500'}`}>
                                                {job.status}
                                            </span>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>
                    </div>
                )}

                {/* Candidate Profile Modal */}
                {candidateModal && (
                    <div className="fixed inset-0 bg-black bg-opacity-40 flex items-center justify-center z-50 p-4">
                        <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full p-6">
                            <div className="flex justify-between items-center mb-4">
                                <h2 className="text-lg font-bold text-gray-800">Candidate Profile</h2>
                                <button onClick={() => setCandidateModal(null)} className="text-gray-400 hover:text-gray-600 text-xl">×</button>
                            </div>
                            <div className="flex items-center gap-3 mb-4">
                                <div className="w-12 h-12 rounded-full bg-indigo-100 flex items-center justify-center text-indigo-600 font-bold text-lg">
                                    {candidateModal.student_name?.charAt(0)}
                                </div>
                                <div>
                                    <div className="font-bold text-gray-800">{candidateModal.student_name}</div>
                                    <div className="text-sm text-gray-500">{candidateModal.student_email || ''}</div>
                                </div>
                            </div>
                            <div>
                                <div className="text-sm font-semibold text-gray-700 mb-2">Skills</div>
                                {(candidateModal.skills || []).length === 0 ? (
                                    <p className="text-sm text-gray-400">No skills listed</p>
                                ) : (
                                    <div className="flex flex-wrap gap-2">
                                        {(candidateModal.skills || []).map((skill, idx) => (
                                            <span key={idx} className="px-3 py-1 bg-indigo-50 text-indigo-700 border border-indigo-100 rounded-full text-sm">
                                                {skill.name}
                                            </span>
                                        ))}
                                    </div>
                                )}
                            </div>
                            <button onClick={() => setCandidateModal(null)}
                                className="mt-5 w-full py-2 bg-gray-100 text-gray-700 rounded-xl text-sm hover:bg-gray-200 transition">
                                Close
                            </button>
                        </div>
                    </div>
                )}

                {/* Interview Modal */}
                {showInterviewModal && (
                    <div className="fixed inset-0 bg-black bg-opacity-40 flex items-center justify-center z-50 p-4">
                        <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full p-6">
                            <h2 className="text-lg font-bold mb-4">Schedule Interview</h2>
                            <div className="space-y-4">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Date & Time</label>
                                    <input type="datetime-local" value={interviewDate} onChange={(e) => setInterviewDate(e.target.value)}
                                        className="w-full px-3 py-2 border border-gray-200 rounded-xl text-sm focus:ring-2 focus:ring-purple-400 focus:outline-none" />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Meeting Link (optional)</label>
                                    <input type="text" placeholder="https://meet.google.com/..." value={interviewLink}
                                        onChange={(e) => setInterviewLink(e.target.value)}
                                        className="w-full px-3 py-2 border border-gray-200 rounded-xl text-sm focus:ring-2 focus:ring-purple-400 focus:outline-none" />
                                </div>
                                <div className="flex gap-3 pt-2">
                                    <button onClick={() => setShowInterviewModal(false)} className="flex-1 py-2 bg-gray-100 text-gray-700 rounded-xl text-sm hover:bg-gray-200">Cancel</button>
                                    <button onClick={handleScheduleInterview} className="flex-1 py-2 bg-purple-600 text-white rounded-xl text-sm hover:bg-purple-700 transition">Schedule</button>
                                </div>
                            </div>
                        </div>
                    </div>
                )}

                {/* Edit Profile Modal */}
                {isEditing && (
                    <div className="fixed inset-0 bg-black bg-opacity-40 flex items-center justify-center z-50 p-4">
                        <div className="bg-white rounded-2xl shadow-2xl max-w-lg w-full max-h-[85vh] overflow-y-auto">
                            <div className="sticky top-0 bg-blue-600 text-white p-4 rounded-t-2xl flex justify-between items-center">
                                <h2 className="text-lg font-bold">Edit Company Profile</h2>
                                <button onClick={() => setIsEditing(false)} className="text-white text-2xl hover:text-gray-200">×</button>
                            </div>
                            <div className="p-6 space-y-4">
                                <div className="grid grid-cols-2 gap-4">
                                    <div className="col-span-2">
                                        <label className="block text-sm font-medium mb-1">Company Name</label>
                                        <input type="text" value={editForm.name} onChange={(e) => setEditForm({ ...editForm, name: e.target.value })}
                                            className="w-full px-3 py-2 border border-gray-200 rounded-xl text-sm" />
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium mb-1">Industry</label>
                                        <input type="text" value={editForm.industry} onChange={(e) => setEditForm({ ...editForm, industry: e.target.value })}
                                            className="w-full px-3 py-2 border border-gray-200 rounded-xl text-sm" placeholder="e.g., Technology" />
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium mb-1">Location</label>
                                        <input type="text" value={editForm.location} onChange={(e) => setEditForm({ ...editForm, location: e.target.value })}
                                            className="w-full px-3 py-2 border border-gray-200 rounded-xl text-sm" />
                                    </div>
                                    <div className="col-span-2">
                                        <label className="block text-sm font-medium mb-1">Website</label>
                                        <input type="url" value={editForm.website} onChange={(e) => setEditForm({ ...editForm, website: e.target.value })}
                                            className="w-full px-3 py-2 border border-gray-200 rounded-xl text-sm" placeholder="https://..." />
                                    </div>
                                </div>
                                <div>
                                    <label className="block text-sm font-medium mb-1">Company Bio</label>
                                    <textarea rows="3" value={editForm.bio} onChange={(e) => setEditForm({ ...editForm, bio: e.target.value })}
                                        className="w-full px-3 py-2 border border-gray-200 rounded-xl text-sm"
                                        placeholder="Tell candidates about your company..." />
                                </div>
                                <div className="flex justify-end gap-3 pt-2">
                                    <button onClick={() => setIsEditing(false)} className="px-4 py-2 bg-gray-100 text-gray-700 rounded-xl text-sm">Cancel</button>
                                    <button onClick={handleUpdateProfile} className="px-4 py-2 bg-blue-600 text-white rounded-xl text-sm hover:bg-blue-700 flex items-center gap-2">
                                        <FaSave /> Save Changes
                                    </button>
                                </div>
                            </div>
                        </div>
                    </div>
                )}
            </div>
        </Layout>
    );
};

export default CompanyDashboard;