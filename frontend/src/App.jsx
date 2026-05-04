import React, { useState, useEffect } from 'react';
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
import api from './api';

// Full JobDetails Component
const JobDetails = () => {
    const { jobId } = useParams();
    const navigate = useNavigate();
    const [job, setJob] = useState(null);
    const [application, setApplication] = useState(null);
    const [loading, setLoading] = useState(true);
    const [applying, setApplying] = useState(false);
    const user = JSON.parse(localStorage.getItem('user') || '{}');

    useEffect(() => {
        if (jobId) {
            fetchJobDetails();
            fetchApplicationStatus();
        }
    }, [jobId]);

    const fetchJobDetails = async () => {
        try {
            const response = await api.get(`/jobs/details/${jobId}`);
            setJob(response.data);
        } catch (error) {
            console.error('Error:', error);
        } finally {
            setLoading(false);
        }
    };

    const fetchApplicationStatus = async () => {
        try {
            const response = await api.get('/jobs/my/applications');
            const found = response.data.find(app => app.job_id === parseInt(jobId));
            setApplication(found);
        } catch (error) {
            console.error('Error:', error);
        }
    };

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
            <div className="min-h-screen bg-gray-50">
                <div className="flex justify-center items-center h-64">
                    <div className="text-gray-500">Loading job details...</div>
                </div>
            </div>
        );
    }

    if (!job) {
        return (
            <div className="min-h-screen bg-gray-50">
                <div className="text-center py-12">
                    <h2 className="text-2xl font-bold">Job not found</h2>
                    <button onClick={() => navigate('/jobs')} className="mt-4 text-indigo-600">Back to Jobs</button>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gray-50">
            <nav className="bg-indigo-600 text-white p-4">
                <div className="max-w-7xl mx-auto">
                    <h1 className="text-xl font-bold">Leapfrog Connect</h1>
                </div>
            </nav>
            <div className="max-w-4xl mx-auto p-6">
                <button 
                    onClick={() => navigate('/jobs')}
                    className="text-indigo-600 hover:text-indigo-800 mb-4 flex items-center gap-2"
                >
                    ← Back to Jobs
                </button>

                <div className="bg-white rounded-xl shadow-lg p-6 mb-6">
                    <div className="flex justify-between items-start flex-wrap gap-4">
                        <div>
                            <h1 className="text-3xl font-bold text-gray-800 mb-2">{job.title}</h1>
                            <p className="text-gray-600 text-lg">{job.company_name}</p>
                        </div>
                        {!application ? (
                            <button
                                onClick={handleApply}
                                disabled={applying}
                                className="px-8 py-3 bg-green-600 text-white rounded-lg hover:bg-green-700 font-semibold transition"
                            >
                                {applying ? 'Applying...' : 'Apply Now'}
                            </button>
                        ) : (
                            <div className="px-6 py-3 bg-yellow-100 text-yellow-800 rounded-lg font-semibold">
                                ✓ Applied
                            </div>
                        )}
                    </div>
                </div>

                <div className="bg-white rounded-xl shadow-lg p-6">
                    <h2 className="text-xl font-bold mb-4">Job Description</h2>
                    <div className="text-gray-700 whitespace-pre-wrap leading-relaxed">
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
                <Route path="/student/dashboard" element={<PrivateRoute allowedRoles={['student']}><StudentDashboard /></PrivateRoute>} />
                <Route path="/profile" element={<PrivateRoute allowedRoles={['student']}><StudentProfile /></PrivateRoute>} />
                <Route path="/jobs" element={<PrivateRoute allowedRoles={['student']}><JobListings /></PrivateRoute>} />
                <Route path="/job/:jobId" element={<PrivateRoute allowedRoles={['student']}><JobDetails /></PrivateRoute>} />
                <Route path="/favourites" element={<PrivateRoute allowedRoles={['student']}><FavouritesPage /></PrivateRoute>} />
                <Route path="/course/:courseId" element={<PrivateRoute allowedRoles={['student']}><CoursePlayer /></PrivateRoute>} />
                <Route path="/company/dashboard" element={<PrivateRoute allowedRoles={['company']}><CompanyDashboard /></PrivateRoute>} />
                <Route path="/admin/dashboard" element={<PrivateRoute allowedRoles={['admin']}><AdminDashboard /></PrivateRoute>} />
            </Routes>
        </BrowserRouter>
    );
}

export default App;