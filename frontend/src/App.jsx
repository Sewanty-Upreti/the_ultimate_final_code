import React, { useState, useEffect, useCallback } from 'react';
import { BrowserRouter, Routes, Route, Navigate, useParams, useNavigate } from 'react-router-dom';
import Login from './pages/Login';
import Register from './pages/Register';
import LandingPage from './pages/LandingPage';
import StudentDashboard from './pages/StudentDashboard';
import StudentProfile from './pages/StudentProfile';
import CompanyDashboard from './pages/CompanyDashboard';
import AdminDashboard from './pages/AdminDashboard';
import JobListings from './pages/JobListings';
import FavouritesPage from './pages/FavouritesPage';
import CoursePlayer from './components/CoursePlayer';
import CertificateViewer from './pages/CertificateViewer';
import api from './api';

// JobDetails Component
const JobDetails = () => {
    const { jobId } = useParams();
    const navigate = useNavigate();
    const [job, setJob] = useState(null);
    const [application, setApplication] = useState(null);
    const [loading, setLoading] = useState(true);
    const [applying, setApplying] = useState(false);

    const fetchJobDetails = useCallback(async () => {
        try {
            const response = await api.get(`/jobs/details/${jobId}`);
            setJob(response.data);
        } catch (error) {
            console.error('Error:', error);
        } finally {
            setLoading(false);
        }
    }, [jobId]);

    const fetchApplicationStatus = useCallback(async () => {
        try {
            const response = await api.get('/jobs/my/applications');
            const found = response.data.find(app => app.job_id === parseInt(jobId));
            setApplication(found);
        } catch (error) {
            console.error('Error:', error);
        }
    }, [jobId]);

    useEffect(() => {
        if (jobId) {
            fetchJobDetails();
            fetchApplicationStatus();
        }
    }, [jobId, fetchJobDetails, fetchApplicationStatus]);

    const handleApply = async () => {
        setApplying(true);
        try {
            await api.post('/jobs/apply', { jobId: parseInt(jobId) });
            alert('Application submitted successfully!');
            await fetchApplicationStatus();
        } catch (error) {
            alert(error.response?.data?.error || 'Failed to apply');
        } finally {
            setApplying(false);
        }
    };

    if (loading) {
        return (
            <div className="min-h-screen bg-gray-50 flex justify-center items-center">
                <div className="text-gray-400">Loading job details...</div>
            </div>
        );
    }

    if (!job) {
        return (
            <div className="min-h-screen bg-gray-50 text-center py-12">
                <h2 className="text-2xl font-bold text-gray-700">Job not found</h2>
                <button onClick={() => navigate('/jobs')} className="mt-4 text-indigo-600 hover:underline">Back to Jobs</button>
            </div>
        );
    }

    const requiredSkills = (() => {
        try {
            const raw = job.required_skills;
            if (!raw) return [];
            if (Array.isArray(raw)) return raw;
            const parsed = JSON.parse(raw);
            return Array.isArray(parsed) ? parsed : [];
        } catch {
            return [];
        }
    })();

    return (
        <div className="min-h-screen bg-gray-50">
            <nav className="bg-indigo-600 text-white p-4">
                <div className="max-w-7xl mx-auto">
                    <span className="text-xl font-bold">Leapfrog Connect</span>
                </div>
            </nav>
            <div className="max-w-4xl mx-auto p-6 space-y-5">
                <button onClick={() => navigate('/jobs')} className="text-indigo-600 hover:text-indigo-800 flex items-center gap-2 text-sm font-medium">
                    ← Back to Jobs
                </button>

                <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
                    <div className="flex justify-between items-start flex-wrap gap-4">
                        <div>
                            <h1 className="text-2xl font-bold text-gray-800 mb-1">{job.title}</h1>
                            <p className="text-gray-500">{job.company_name}</p>
                        </div>
                        {!application ? (
                            <button onClick={handleApply} disabled={applying}
                                className="px-6 py-2.5 bg-green-600 text-white rounded-xl hover:bg-green-700 font-medium text-sm transition disabled:opacity-60">
                                {applying ? 'Applying...' : 'Apply Now'}
                            </button>
                        ) : (
                            <div className="px-5 py-2.5 bg-yellow-50 text-yellow-700 border border-yellow-200 rounded-xl text-sm font-medium">✓ Applied</div>
                        )}
                    </div>
                </div>

                {/* Required Skills */}
                {requiredSkills.length > 0 && (
                    <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
                        <h2 className="text-lg font-bold text-gray-800 mb-3">🛠 Required Skills</h2>
                        <div className="flex flex-wrap gap-2">
                            {requiredSkills.map((skill, idx) => (
                                <span key={idx} className="px-3 py-1 bg-indigo-50 text-indigo-700 border border-indigo-100 rounded-full text-sm font-medium">
                                    {skill.name || skill}
                                </span>
                            ))}
                        </div>
                    </div>
                )}

                <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
                    <h2 className="text-lg font-bold text-gray-800 mb-3">📋 Job Description</h2>
                    <div className="text-gray-600 whitespace-pre-wrap leading-relaxed text-sm">
                        {job.description || 'No description available.'}
                    </div>
                </div>
            </div>
        </div>
    );
};

const PrivateRoute = ({ children, allowedRoles }) => {
    const token = localStorage.getItem('token');
    const user = JSON.parse(localStorage.getItem('user') || '{}');
    if (!token) return <Navigate to="/" />;
    if (allowedRoles && !allowedRoles.includes(user.role)) return <Navigate to="/" />;
    return children;
};

function App() {
    return (
        <BrowserRouter>
            <Routes>
                <Route path="/" element={<LandingPage />} />
                <Route path="/login" element={<Login />} />
                <Route path="/register" element={<Register />} />

                <Route path="/student/dashboard" element={
                    <PrivateRoute allowedRoles={['student']}>
                        <StudentDashboard />
                    </PrivateRoute>
                } />

                <Route path="/profile" element={
                    <PrivateRoute allowedRoles={['student']}>
                        <StudentProfile />
                    </PrivateRoute>
                } />

                <Route path="/jobs" element={
                    <PrivateRoute allowedRoles={['student']}>
                        <JobListings />
                    </PrivateRoute>
                } />

                <Route path="/job/:jobId" element={
                    <PrivateRoute allowedRoles={['student']}>
                        <JobDetails />
                    </PrivateRoute>
                } />

                <Route path="/favourites" element={
                    <PrivateRoute allowedRoles={['student']}>
                        <FavouritesPage />
                    </PrivateRoute>
                } />

                <Route path="/course/:courseId" element={
                    <PrivateRoute allowedRoles={['student']}>
                        <CoursePlayer />
                    </PrivateRoute>
                } />

                <Route path="/certificate" element={
                    <PrivateRoute allowedRoles={['student']}>
                        <CertificateViewer />
                    </PrivateRoute>
                } />

                <Route path="/company/dashboard" element={
                    <PrivateRoute allowedRoles={['company']}>
                        <CompanyDashboard />
                    </PrivateRoute>
                } />

                <Route path="/admin/dashboard" element={
                    <PrivateRoute allowedRoles={['admin']}>
                        <AdminDashboard />
                    </PrivateRoute>
                } />

                {/* Fallback redirect */}
                <Route path="*" element={<Navigate to="/" />} />
            </Routes>
        </BrowserRouter>
    );
}

export default App;