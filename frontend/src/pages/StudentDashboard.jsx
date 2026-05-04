import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Layout from '../components/Layout';
import api from '../api';
import { FaHeart, FaRegHeart, FaBookOpen, FaSpinner, FaCheckCircle, FaClock, FaSearch } from 'react-icons/fa';

const StudentDashboard = () => {
    const [courses, setCourses] = useState([]);
    const [enrolledCourses, setEnrolledCourses] = useState([]);
    const [favouriteIds, setFavouriteIds] = useState([]);
    const [pendingInterviews, setPendingInterviews] = useState([]);
    const [upcomingInterviews, setUpcomingInterviews] = useState([]);
    const [applications, setApplications] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [searchTerm, setSearchTerm] = useState('');
    const navigate = useNavigate();
    const user = JSON.parse(localStorage.getItem('user') || '{}');

    useEffect(() => {
        fetchAllData();
    }, []);

    const fetchAllData = async () => {
        setLoading(true);
        try {
            const [coursesRes, enrolledRes, favRes, appsRes] = await Promise.all([
                api.get('/courses'),
                api.get('/courses/my/enrolled'),
                api.get('/favourites'),
                api.get('/jobs/my/applications')
            ]);
            
            setCourses(coursesRes.data || []);
            setEnrolledCourses(enrolledRes.data || []);
            setFavouriteIds(favRes.data.map(f => f.id));
            setApplications(appsRes.data || []);
            
            try {
                const pendingRes = await api.get('/interviews/my/pending');
                setPendingInterviews(pendingRes.data || []);
            } catch (err) {}
            
            try {
                const upcomingRes = await api.get('/interviews/my/upcoming');
                setUpcomingInterviews(upcomingRes.data || []);
            } catch (err) {}
            
            setError(null);
        } catch (err) {
            setError(err.response?.data?.error || 'Failed to load data');
        } finally {
            setLoading(false);
        }
    };

    const handleEnroll = async (courseId) => {
        try {
            await api.post('/courses/enroll', { courseId });
            await fetchAllData();
            alert('Successfully enrolled!');
        } catch (err) {
            alert('Failed to enroll: ' + (err.response?.data?.error || err.message));
        }
    };

    const toggleFavourite = async (courseId) => {
        try {
            await api.post('/favourites/toggle', { courseId });
            await fetchAllData();
        } catch (err) {
            alert('Failed to update favourites');
        }
    };

    const handleInterviewResponse = async (interviewId, response) => {
        try {
            await api.post('/interviews/respond', { interviewId, response });
            alert(`Interview ${response} successfully!`);
            await fetchAllData();
        } catch (err) {
            alert('Failed to respond to interview');
        }
    };

    // Filter available courses based on search term
    const availableCourses = courses.filter(c => !enrolledCourses.some(e => e.id === c.id));
    const filteredCourses = availableCourses.filter(course =>
        course.title?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        course.description?.toLowerCase().includes(searchTerm.toLowerCase())
    );

    if (loading) {
        return (
            <Layout user={user}>
                <div className="flex flex-col items-center justify-center h-96">
                    <FaSpinner className="animate-spin text-5xl text-indigo-600 mb-4" />
                    <p className="text-gray-500">Loading your dashboard...</p>
                </div>
            </Layout>
        );
    }

    if (error) {
        return (
            <Layout user={user}>
                <div className="bg-red-50 border border-red-400 rounded-xl p-8 text-center">
                    <p className="text-red-600 text-lg mb-4">Error: {error}</p>
                    <button onClick={fetchAllData} className="px-4 py-2 bg-red-600 text-white rounded-lg">Try Again</button>
                </div>
            </Layout>
        );
    }

    return (
        <Layout user={user}>
            <div className="space-y-8">
                {/* Welcome Header */}
                <div className="bg-gradient-to-r from-indigo-600 to-purple-600 rounded-2xl p-8 text-white">
                    <h1 className="text-3xl font-bold mb-2">Welcome, {user.name}!</h1>
                    <p className="text-indigo-100">Continue your learning journey and build your career</p>
                    <div className="mt-4 flex gap-4">
                        <div className="bg-white/20 rounded-lg px-4 py-2">
                            <div className="text-2xl font-bold">{enrolledCourses.length}</div>
                            <div className="text-sm">Courses Enrolled</div>
                        </div>
                        <div className="bg-white/20 rounded-lg px-4 py-2">
                            <div className="text-2xl font-bold">{enrolledCourses.filter(c => c.completion_status === 'completed').length}</div>
                            <div className="text-sm">Completed</div>
                        </div>
                        <div className="bg-white/20 rounded-lg px-4 py-2">
                            <div className="text-2xl font-bold">{availableCourses.length}</div>
                            <div className="text-sm">Available</div>
                        </div>
                    </div>
                </div>

                {/* Pending Interviews */}
                {pendingInterviews.length > 0 && (
                    <div className="bg-white rounded-xl shadow-lg p-6 border-l-4 border-purple-500">
                        <h2 className="text-xl font-bold mb-4 text-purple-700">Interview Invitations</h2>
                        <div className="space-y-4">
                            {pendingInterviews.map(interview => (
                                <div key={interview.id} className="bg-purple-50 p-4 rounded-lg">
                                    <h3 className="font-semibold text-lg">{interview.job_title}</h3>
                                    <p className="text-gray-600">{interview.company_name}</p>
                                    <p className="text-sm text-gray-500 mt-1">
                                        Scheduled: {new Date(interview.scheduled_at).toLocaleString()}
                                    </p>
                                    {interview.meeting_link && (
                                        <p className="text-sm text-blue-600 mt-1">Meeting Link: {interview.meeting_link}</p>
                                    )}
                                    <div className="flex gap-3 mt-3">
                                        <button onClick={() => handleInterviewResponse(interview.id, 'accepted')} className="px-4 py-2 bg-green-600 text-white rounded-lg">Accept</button>
                                        <button onClick={() => handleInterviewResponse(interview.id, 'rejected')} className="px-4 py-2 bg-red-600 text-white rounded-lg">Decline</button>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                )}

                {/* Upcoming Interviews */}
                {upcomingInterviews.length > 0 && (
                    <div className="bg-white rounded-xl shadow-lg p-6 border-l-4 border-green-500">
                        <h2 className="text-xl font-bold mb-4 text-green-700">Upcoming Interviews</h2>
                        <div className="space-y-3">
                            {upcomingInterviews.map(interview => (
                                <div key={interview.id} className="bg-green-50 p-4 rounded-lg">
                                    <h3 className="font-semibold">{interview.job_title}</h3>
                                    <p className="text-gray-600">{interview.company_name}</p>
                                    <p className="text-sm text-gray-500">
                                        {new Date(interview.scheduled_at).toLocaleString()}
                                    </p>
                                    {interview.meeting_link && (
                                        <a href={interview.meeting_link} target="_blank" rel="noopener noreferrer" className="text-indigo-600 text-sm hover:underline">
                                            Join Meeting →
                                        </a>
                                    )}
                                </div>
                            ))}
                        </div>
                    </div>
                )}

                {/* Search Bar - Working */}
                <div className="relative">
                    <FaSearch className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400" />
                    <input
                        type="text"
                        placeholder="Search courses by name or description..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="w-full pl-12 pr-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    />
                    {searchTerm && (
                        <button 
                            onClick={() => setSearchTerm('')}
                            className="absolute right-4 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
                        >
                            Clear
                        </button>
                    )}
                </div>

                {/* Search Results Info */}
                {searchTerm && (
                    <div className="text-sm text-gray-500">
                        Found {filteredCourses.length} course(s) matching "{searchTerm}"
                    </div>
                )}

                {/* My Courses Section */}
                {enrolledCourses.length > 0 && (
                    <div>
                        <h2 className="text-2xl font-bold mb-4">My Learning Journey</h2>
                        <div className="grid md:grid-cols-2 gap-6">
                            {enrolledCourses.map(course => (
                                <div key={course.id} className="bg-white rounded-xl shadow-lg p-5">
                                    <div className="flex justify-between items-start mb-3">
                                        <h3 className="font-bold text-lg">{course.title}</h3>
                                        {course.completion_status === 'completed' ? (
                                            <span className="bg-green-100 text-green-700 px-2 py-1 rounded-full text-xs flex items-center gap-1">
                                                <FaCheckCircle /> Completed
                                            </span>
                                        ) : (
                                            <span className="bg-yellow-100 text-yellow-700 px-2 py-1 rounded-full text-xs flex items-center gap-1">
                                                <FaClock /> In Progress
                                            </span>
                                        )}
                                    </div>
                                    <div className="mb-4">
                                        <div className="flex justify-between text-sm mb-1">
                                            <span>Progress</span>
                                            <span className="text-indigo-600 font-semibold">{course.progress_percentage}%</span>
                                        </div>
                                        <div className="w-full bg-gray-200 rounded-full h-2">
                                            <div className="bg-indigo-600 rounded-full h-2" style={{ width: `${course.progress_percentage}%` }} />
                                        </div>
                                    </div>
                                    <button
                                        onClick={() => navigate(`/course/${course.id}`)}
                                        className="w-full bg-indigo-600 text-white py-2 rounded-lg hover:bg-indigo-700"
                                    >
                                        {course.progress_percentage > 0 ? 'Continue Learning' : 'Start Course'}
                                    </button>
                                </div>
                            ))}
                        </div>
                    </div>
                )}

                {/* Available Courses Section with Search Filtering */}
                <div>
                    <h2 className="text-2xl font-bold mb-4">Available Courses</h2>
                    
                    {availableCourses.length === 0 ? (
                        <div className="bg-gray-50 rounded-xl p-12 text-center">
                            <FaBookOpen className="text-5xl text-gray-400 mx-auto mb-3" />
                            <p className="text-gray-500">You are enrolled in all courses!</p>
                        </div>
                    ) : filteredCourses.length === 0 ? (
                        <div className="bg-yellow-50 rounded-xl p-8 text-center">
                            <p className="text-yellow-600">No courses match "{searchTerm}"</p>
                        </div>
                    ) : (
                        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                            {filteredCourses.map(course => (
                                <div key={course.id} className="bg-white rounded-xl shadow-lg p-5">
                                    <div className="flex justify-between items-start mb-3">
                                        <h3 className="font-bold text-lg">{course.title}</h3>
                                        <button onClick={() => toggleFavourite(course.id)}>
                                            {favouriteIds.includes(course.id) ? 
                                                <FaHeart className="text-red-500 text-xl" /> : 
                                                <FaRegHeart className="text-gray-400 text-xl" />
                                            }
                                        </button>
                                    </div>
                                    <p className="text-gray-600 text-sm mb-4">{course.description?.substring(0, 100)}...</p>
                                    <button
                                        onClick={() => handleEnroll(course.id)}
                                        className="w-full bg-green-600 text-white py-2 rounded-lg hover:bg-green-700"
                                    >
                                        Enroll Now
                                    </button>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </div>
        </Layout>
    );
};

export default StudentDashboard;