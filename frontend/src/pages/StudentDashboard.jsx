import { FaBriefcase } from 'react-icons/fa';
import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Layout from '../components/Layout';
import api from '../api';
import {
    FaHeart, FaRegHeart, FaThumbsUp, FaThumbsDown, FaHeart as FaLove,
    FaUserGraduate, FaBookOpen, FaSpinner, FaCheckCircle, FaVideo,
    FaTimes, FaBell, FaClock, FaTrophy, FaChartLine
} from 'react-icons/fa';

const StudentDashboard = () => {
    const [courses, setCourses] = useState([]);
    const [searchTerm, setSearchTerm] = useState('');
    const [enrolledCourses, setEnrolledCourses] = useState([]);
    const [favourites, setFavourites] = useState([]);
    const [feedbackStats, setFeedbackStats] = useState({});
    const [profile, setProfile] = useState(null);
    const [interviews, setInterviews] = useState([]);
    const [notifications, setNotifications] = useState([]);
    const [applications, setApplications] = useState([]);
    const [loading, setLoading] = useState(true);
    const navigate = useNavigate();
    const user = JSON.parse(localStorage.getItem('user') || '{}');

    useEffect(() => {
        fetchAllData();
    }, []);

    const fetchAllData = async () => {
        setLoading(true);
        try {
            const [coursesRes, enrolledRes, favRes, profileRes, interviewsRes, notifRes, appsRes] = await Promise.all([
                api.get('/courses'),
                api.get('/courses/my/enrolled'),
                api.get('/courses/favourites'),
                api.get('/candidates/profile'),
                api.get('/interviews/my').catch(() => ({ data: [] })),
                api.get('/candidates/notifications').catch(() => ({ data: [] })),
                api.get('/jobs/my/applications').catch(() => ({ data: [] }))
            ]);

            setCourses(coursesRes.data || []);
            setEnrolledCourses(enrolledRes.data || []);
            setFavourites(favRes.data || []);
            setProfile(profileRes.data);
            setInterviews(interviewsRes.data || []);
            setNotifications(notifRes.data || []);
            setApplications(appsRes.data || []);

            for (const course of coursesRes.data || []) {
                try {
                    const statsRes = await api.get(`/courses/feedback/stats/${course.id}`);
                    setFeedbackStats(prev => ({ ...prev, [course.id]: statsRes.data || { dislike: 0, like: 0, love: 0 } }));
                } catch (err) {
                    // silently ignore
                }
            }
        } catch (error) {
            console.error('Error:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleEnroll = async (courseId) => {
        try {
            await api.post('/courses/enroll', { courseId });
            await fetchAllData();
            alert('✅ Successfully enrolled in course!');
        } catch (error) {
            alert('Failed to enroll: ' + (error.response?.data?.error || error.message));
        }
    };

    const toggleFavourite = async (courseId) => {
        try {
            await api.post('/courses/favourite/toggle', { courseId });
            await fetchAllData();
        } catch (error) {
            alert('Failed to update favourites');
        }
    };

    const addFeedback = async (courseId, reaction) => {
        try {
            await api.post('/courses/feedback', { courseId, reaction });
            const statsRes = await api.get(`/courses/feedback/stats/${courseId}`);
            setFeedbackStats(prev => ({ ...prev, [courseId]: statsRes.data }));
        } catch (error) {
            console.error('Failed to submit feedback:', error);
        }
    };

    const handleInterviewResponse = async (interviewId, response) => {
        try {
            await api.post('/interviews/respond', { interviewId, response });
            await fetchAllData();
            alert(`Interview ${response === 'accepted' ? 'accepted' : 'declined'} successfully.`);
        } catch (error) {
            alert('Failed to respond to interview');
        }
    };

    const isFavourite = (courseId) => favourites.some(f => f.id === courseId);

    const availableCourses = courses.filter(c => !enrolledCourses.some(e => e.id === c.id));
    const filteredAvailableCourses = availableCourses.filter(c =>
        c.title?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        c.description?.toLowerCase().includes(searchTerm.toLowerCase())
    );

    const completedCourses = enrolledCourses.filter(c => c.progress_percentage >= 100);
    const inProgressCourses = enrolledCourses.filter(c => c.progress_percentage < 100 && c.progress_percentage > 0);
    const notStartedCourses = enrolledCourses.filter(c => c.progress_percentage === 0);

    // Calculate total skills from profile
    const totalSkills = profile?.skills?.length || 0;
    const completedSkills = profile?.skills?.filter(s => s.completed || s.level === 'completed').length || 0;

    if (loading) {
        return (
            <Layout user={user}>
                <div className="flex justify-center items-center h-64">
                    <FaSpinner className="animate-spin text-4xl text-indigo-600" />
                    <span className="ml-3 text-gray-500">Loading your dashboard...</span>
                </div>
            </Layout>
        );
    }

    return (
        <Layout user={user}>
            <div className="space-y-8">
                {/* Welcome Banner with Profile Stats */}
                <div className="bg-gradient-to-r from-indigo-500 to-purple-600 rounded-2xl p-8 text-white">
                    <div className="flex justify-between items-start flex-wrap gap-4">
                        <div>
                            <h1 className="text-3xl font-bold mb-1">Welcome back, {user.name}! 👋</h1>
                            <p className="text-indigo-100 text-sm">Keep learning and growing every day.</p>
                        </div>
                        <div className="flex gap-3">
                            <button
                                onClick={() => navigate('/profile')}
                                className="bg-white/20 hover:bg-white/30 px-4 py-2 rounded-xl flex items-center gap-2 text-sm font-medium transition"
                            >
                                <FaUserGraduate /> View Profile
                            </button>
                        </div>
                    </div>
                    
                    {/* Quick Stats */}
                    <div className="grid grid-cols-4 gap-4 mt-6">
                        <div className="bg-white/10 rounded-xl p-3 text-center">
                            <div className="text-2xl font-bold">{enrolledCourses.length}</div>
                            <div className="text-xs opacity-90">Enrolled</div>
                        </div>
                        <div className="bg-white/10 rounded-xl p-3 text-center">
                            <div className="text-2xl font-bold">{completedCourses.length}</div>
                            <div className="text-xs opacity-90">Completed</div>
                        </div>
                        <div className="bg-white/10 rounded-xl p-3 text-center">
                            <div className="text-2xl font-bold">{totalSkills}</div>
                            <div className="text-xs opacity-90">Skills</div>
                        </div>
                        <div className="bg-white/10 rounded-xl p-3 text-center">
                            <div className="text-2xl font-bold">{applications.length}</div>
                            <div className="text-xs opacity-90">Applied Jobs</div>
                        </div>
                    </div>
                </div>

                {/* Selection Notifications */}
                {notifications.filter(n => !n.is_read && n.type === 'selected').length > 0 && (
                    <div className="bg-green-50 border border-green-200 rounded-2xl p-5">
                        <h2 className="text-base font-semibold text-green-800 mb-3 flex items-center gap-2">
                            <FaTrophy className="text-green-600" /> 🎉 Congratulations! You've been selected!
                        </h2>
                        <div className="space-y-2">
                            {notifications.filter(n => n.type === 'selected').map(notif => (
                                <div key={notif.id} className="flex justify-between items-start gap-3 bg-white border border-green-100 rounded-xl p-4">
                                    <p className="text-sm text-gray-700">{notif.message}</p>
                                    <button
                                        onClick={async () => {
                                            await api.put(`/candidates/notifications/${notif.id}/read`);
                                            setNotifications(prev => prev.filter(n => n.id !== notif.id));
                                        }}
                                        className="text-xs text-gray-400 hover:text-gray-600 whitespace-nowrap ml-2"
                                    >
                                        Dismiss
                                    </button>
                                </div>
                            ))}
                        </div>
                    </div>
                )}

                {/* Progress Summary Card */}
                {enrolledCourses.length > 0 && (
                    <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-5">
                        <h2 className="text-base font-semibold text-gray-700 mb-4 flex items-center gap-2">
                            <FaChartLine className="text-indigo-500" /> Your Learning Journey
                        </h2>
                        <div className="grid grid-cols-3 gap-4 mb-4">
                            <div className="text-center">
                                <div className="text-2xl font-bold text-indigo-600">{enrolledCourses.length}</div>
                                <div className="text-xs text-gray-500 mt-1">Total Enrolled</div>
                            </div>
                            <div className="text-center">
                                <div className="text-2xl font-bold text-yellow-500">{inProgressCourses.length}</div>
                                <div className="text-xs text-gray-500 mt-1">In Progress</div>
                            </div>
                            <div className="text-center">
                                <div className="text-2xl font-bold text-green-600">{completedCourses.length}</div>
                                <div className="text-xs text-gray-500 mt-1">Completed</div>
                            </div>
                        </div>
                        <div className="w-full bg-gray-100 rounded-full h-2.5">
                            <div
                                className="bg-gradient-to-r from-indigo-500 to-green-500 rounded-full h-2.5 transition-all"
                                style={{ width: enrolledCourses.length > 0 ? `${(completedCourses.length / enrolledCourses.length) * 100}%` : '0%' }}
                            />
                        </div>
                        <p className="text-xs text-gray-400 mt-2 text-center">
                            {completedCourses.length} of {enrolledCourses.length} courses completed
                        </p>
                    </div>
                )}

                {/* Interview Invites */}
                {interviews.filter(i => i.status === 'scheduled' && !i.response_status).length > 0 && (
                    <div className="bg-white rounded-2xl shadow-sm border border-amber-100 p-5">
                        <h2 className="text-base font-semibold text-gray-700 mb-4 flex items-center gap-2">
                            <FaBell className="text-amber-500" /> Interview Invites
                            <span className="ml-1 bg-amber-100 text-amber-700 text-xs px-2 py-0.5 rounded-full font-medium">
                                {interviews.filter(i => i.status === 'scheduled' && !i.response_status).length}
                            </span>
                        </h2>
                        <div className="space-y-3">
                            {interviews.filter(i => i.status === 'scheduled').map(interview => (
                                <div key={interview.id} className="border border-gray-100 rounded-xl p-4 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
                                    <div>
                                        <div className="font-semibold text-gray-800">{interview.job_title}</div>
                                        <div className="text-sm text-gray-500 mt-0.5">{interview.company_name}</div>
                                        <div className="flex items-center gap-1 text-xs text-gray-400 mt-1">
                                            <FaClock className="text-indigo-400" />
                                            {new Date(interview.scheduled_at).toLocaleString()}
                                        </div>
                                        {interview.meeting_link && (
                                            <a href={interview.meeting_link} target="_blank" rel="noopener noreferrer"
                                                className="text-xs text-indigo-600 hover:underline mt-1 flex items-center gap-1">
                                                <FaVideo className="text-xs" /> Join Meeting
                                            </a>
                                        )}
                                    </div>
                                    {!interview.response_status ? (
                                        <div className="flex gap-2">
                                            <button
                                                onClick={() => handleInterviewResponse(interview.id, 'accepted')}
                                                className="px-4 py-1.5 bg-green-600 text-white rounded-lg text-xs font-medium hover:bg-green-700 transition flex items-center gap-1"
                                            >
                                                <FaCheckCircle /> Accept
                                            </button>
                                            <button
                                                onClick={() => handleInterviewResponse(interview.id, 'rejected')}
                                                className="px-4 py-1.5 bg-red-500 text-white rounded-lg text-xs font-medium hover:bg-red-600 transition flex items-center gap-1"
                                            >
                                                <FaTimes /> Decline
                                            </button>
                                        </div>
                                    ) : (
                                        <span className={`text-xs px-3 py-1.5 rounded-lg font-medium ${
                                            interview.response_status === 'accepted'
                                                ? 'bg-green-100 text-green-700'
                                                : 'bg-red-100 text-red-700'
                                        }`}>
                                            {interview.response_status === 'accepted' ? '✓ Accepted' : '✗ Declined'}
                                        </span>
                                    )}
                                </div>
                            ))}
                        </div>
                    </div>
                )}

                {/* Search Bar */}
                <div>
                    <input
                        type="text"
                        placeholder="🔍 Search courses by name or description..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-400 text-sm bg-white shadow-sm"
                    />
                </div>

                {/* Available Courses Section */}
                <div>
                    <h2 className="text-xl font-bold mb-4 text-gray-800 flex items-center gap-2">
                        <FaBookOpen className="text-indigo-500" /> Available Courses
                    </h2>
                    
                    {availableCourses.length === 0 && (
                        <div className="bg-yellow-50 rounded-xl p-12 text-center border border-yellow-100">
                            <FaBookOpen className="text-5xl text-yellow-400 mx-auto mb-3" />
                            <p className="text-gray-600 font-medium">You're enrolled in all available courses! 🎉</p>
                            <p className="text-sm text-gray-500 mt-1">Check back later for new courses.</p>
                        </div>
                    )}

                    {filteredAvailableCourses.length === 0 && availableCourses.length > 0 && searchTerm && (
                        <div className="bg-gray-50 rounded-xl p-8 text-center">
                            <p className="text-gray-500">No courses match "{searchTerm}"</p>
                        </div>
                    )}

                    <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-5">
                        {filteredAvailableCourses.map(course => (
                            <div key={course.id} className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden hover:shadow-md transition">
                                <div className="p-5">
                                    <div className="flex justify-between items-start mb-2">
                                        <h3 className="font-bold text-gray-800 text-lg">{course.title}</h3>
                                        <button onClick={() => toggleFavourite(course.id)} className="hover:scale-110 transition">
                                            {isFavourite(course.id)
                                                ? <FaHeart className="text-red-500 text-xl" />
                                                : <FaRegHeart className="text-gray-300 text-xl hover:text-red-400" />}
                                        </button>
                                    </div>
                                    <p className="text-gray-500 text-sm mb-4 leading-relaxed">{course.description || 'Learn new skills and advance your career'}</p>
                                    
                                    {/* Feedback stats display */}
                                    <div className="flex items-center justify-around mb-4 pt-3 border-t border-gray-50">
                                        <span className="flex items-center gap-1 text-xs text-gray-500">
                                            <FaThumbsUp className="text-blue-400" />
                                            {feedbackStats[course.id]?.like || 0}
                                        </span>
                                        <span className="flex items-center gap-1 text-xs text-gray-500">
                                            <FaLove className="text-pink-400" />
                                            {feedbackStats[course.id]?.love || 0}
                                        </span>
                                        <span className="flex items-center gap-1 text-xs text-gray-500">
                                            <FaThumbsDown className="text-gray-400" />
                                            {feedbackStats[course.id]?.dislike || 0}
                                        </span>
                                    </div>
                                    
                                    <button
                                        onClick={() => handleEnroll(course.id)}
                                        className="w-full bg-green-600 text-white py-2 rounded-lg hover:bg-green-700 font-medium text-sm transition"
                                    >
                                        Enroll Now
                                    </button>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>

                {/* My Courses Section */}
                {enrolledCourses.length > 0 && (
                    <div>
                        <h2 className="text-xl font-bold mb-4 text-gray-800 flex items-center gap-2">
                            <FaTrophy className="text-yellow-500" /> My Courses
                        </h2>
                        <div className="grid md:grid-cols-2 gap-5">
                            {enrolledCourses.map(course => {
                                const isCompleted = course.progress_percentage >= 100;
                                return (
                                    <div key={course.id} className={`bg-white rounded-xl border shadow-sm p-5 ${isCompleted ? 'border-green-200' : 'border-gray-100'}`}>
                                        <div className="flex justify-between items-start mb-3">
                                            <h3 className="font-bold text-gray-800 text-lg">{course.title}</h3>
                                            {isCompleted && (
                                                <span className="flex items-center gap-1 text-xs text-green-600 font-medium bg-green-50 px-2 py-1 rounded-full">
                                                    <FaCheckCircle /> Completed
                                                </span>
                                            )}
                                        </div>
                                        
                                        {/* Progress Bar */}
                                        <div className="mb-4">
                                            <div className="flex justify-between text-xs text-gray-500 mb-1">
                                                <span>Progress</span>
                                                <span className="font-semibold text-indigo-600">{course.progress_percentage}%</span>
                                            </div>
                                            <div className="w-full bg-gray-100 rounded-full h-2">
                                                <div
                                                    className={`rounded-full h-2 transition-all ${isCompleted ? 'bg-green-500' : 'bg-indigo-500'}`}
                                                    style={{ width: `${course.progress_percentage}%` }}
                                                />
                                            </div>
                                        </div>

                                        {/* Feedback buttons for completed courses */}
                                        {isCompleted && (
                                            <div className="flex items-center justify-around mb-4 py-2 bg-gray-50 rounded-lg">
                                                <span className="text-xs text-gray-500 font-medium">Rate this course:</span>
                                                <button onClick={() => addFeedback(course.id, 'like')} className="flex flex-col items-center hover:scale-110 transition">
                                                    <FaThumbsUp className="text-blue-400 text-base" />
                                                    <span className="text-xs text-gray-400">{feedbackStats[course.id]?.like || 0}</span>
                                                </button>
                                                <button onClick={() => addFeedback(course.id, 'love')} className="flex flex-col items-center hover:scale-110 transition">
                                                    <FaLove className="text-pink-400 text-base" />
                                                    <span className="text-xs text-gray-400">{feedbackStats[course.id]?.love || 0}</span>
                                                </button>
                                                <button onClick={() => addFeedback(course.id, 'dislike')} className="flex flex-col items-center hover:scale-110 transition">
                                                    <FaThumbsDown className="text-gray-400 text-base" />
                                                    <span className="text-xs text-gray-400">{feedbackStats[course.id]?.dislike || 0}</span>
                                                </button>
                                            </div>
                                        )}

                                        {isCompleted ? (
                                            <button
                                                onClick={() => navigate('/profile')}
                                                className="w-full bg-green-600 text-white py-2 rounded-lg hover:bg-green-700 font-medium text-sm transition flex items-center justify-center gap-2"
                                            >
                                                <FaCheckCircle /> View Certificate
                                            </button>
                                        ) : (
                                            <button
                                                onClick={() => navigate(`/course/${course.id}`)}
                                                className="w-full bg-indigo-600 text-white py-2 rounded-lg hover:bg-indigo-700 font-medium text-sm transition"
                                            >
                                                {course.progress_percentage > 0 ? '📖 Continue Learning' : '🚀 Start Course'}
                                            </button>
                                        )}
                                    </div>
                                );
                            })}
                        </div>
                    </div>
                )}

                {/* Job Applications Status */}
                {applications.length > 0 && (
                    <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-5">
                        <h2 className="text-base font-semibold text-gray-700 mb-4 flex items-center gap-2">
                            <FaBriefcase className="text-indigo-500" /> Job Applications Status
                        </h2>
                        <div className="space-y-2">
                            {applications.map(app => (
                                <div key={app.id} className="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
                                    <div>
                                        <div className="font-medium text-gray-800">{app.title}</div>
                                        <div className="text-xs text-gray-500">{app.company_name}</div>
                                    </div>
                                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                                        app.status === 'selected' ? 'bg-green-100 text-green-700' :
                                        app.status === 'interview' ? 'bg-purple-100 text-purple-700' :
                                        app.status === 'shortlisted' ? 'bg-blue-100 text-blue-700' :
                                        'bg-yellow-100 text-yellow-700'
                                    }`}>
                                        {app.status || 'Applied'}
                                    </span>
                                </div>
                            ))}
                        </div>
                    </div>
                )}
            </div>
        </Layout>
    );
};

export default StudentDashboard;