import React, { useState, useEffect } from 'react';
import Layout from '../components/Layout';
import JourneyTracker from '../components/JourneyTracker';
import CoursePlayer from '../components/CoursePlayer';
import api from '../api';

const StudentDashboard = () => {
    const [activeTab, setActiveTab] = useState('courses');
    const [enrolledCourses, setEnrolledCourses] = useState([]);
    const [availableCourses, setAvailableCourses] = useState([]);
    const [loading, setLoading] = useState(false);
    const [selectedCourse, setSelectedCourse] = useState(null);
    const user = JSON.parse(localStorage.getItem('user') || '{}');

    useEffect(() => {
        fetchData();
    }, []);

    const fetchData = async () => {
        try {
            setLoading(true);
            const [enrolled, available] = await Promise.all([
                api.get('/courses/my/enrolled'),
                api.get('/courses')
            ]);
            setEnrolledCourses(enrolled.data);
            setAvailableCourses(available.data);
        } catch (error) {
            console.error('Error fetching data:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleEnroll = async (courseId, courseTitle) => {
        try {
            setLoading(true);
            await api.post('/courses/enroll', { courseId });
            alert(`Successfully enrolled in ${courseTitle}!`);
            await fetchData();
        } catch (error) {
            alert(error.response?.data?.error || 'Failed to enroll in course');
        } finally {
            setLoading(false);
        }
    };

    const handleOpenCourse = (course) => {
        setSelectedCourse(course);
    };

    const handleBackToDashboard = () => {
        setSelectedCourse(null);
        fetchData(); // Refresh data to show updated progress
    };

    // If a course is selected, show the course player
    if (selectedCourse) {
        return (
            <Layout user={user}>
                <CoursePlayer 
                    courseId={selectedCourse.id}
                    courseTitle={selectedCourse.title}
                    onBack={handleBackToDashboard}
                />
            </Layout>
        );
    }

    const uniqueEnrolled = enrolledCourses.filter((course, index, self) => 
        index === self.findIndex(c => c.id === course.id)
    );
    
    const uniqueAvailable = availableCourses.filter(course => 
        !uniqueEnrolled.some(enrolled => enrolled.id === course.id)
    );

    return (
        <Layout user={user}>
            <div className="mb-6">
                <h2 className="text-2xl font-bold mb-4">Welcome back, {user.name}!</h2>
                
                {/* Tabs */}
                <div className="border-b border-gray-200">
                    <nav className="flex gap-4">
                        <button
                            onClick={() => setActiveTab('courses')}
                            className={`px-4 py-2 font-medium transition-colors ${
                                activeTab === 'courses'
                                    ? 'text-indigo-600 border-b-2 border-indigo-600'
                                    : 'text-gray-500 hover:text-gray-700'
                            }`}
                        >
                            My Courses
                        </button>
                        <button
                            onClick={() => setActiveTab('journey')}
                            className={`px-4 py-2 font-medium transition-colors ${
                                activeTab === 'journey'
                                    ? 'text-indigo-600 border-b-2 border-indigo-600'
                                    : 'text-gray-500 hover:text-gray-700'
                            }`}
                        >
                            Learning Journey
                        </button>
                    </nav>
                </div>
            </div>

            {activeTab === 'journey' ? (
                <JourneyTracker userId={user.id} />
            ) : (
                <div className="space-y-8">
                    {/* My Courses Section */}
                    <div>
                        <h2 className="text-xl font-bold mb-4">📚 My Courses</h2>
                        {uniqueEnrolled.length === 0 ? (
                            <div className="bg-white rounded-lg shadow p-6 text-center text-gray-500">
                                You haven't enrolled in any courses yet. Check out the available courses below!
                            </div>
                        ) : (
                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                                {uniqueEnrolled.map((course) => (
                                    <div key={course.id} className="bg-white rounded-lg shadow p-6 hover:shadow-lg transition-shadow">
                                        <h3 className="text-lg font-semibold mb-2">{course.title}</h3>
                                        <p className="text-gray-600 text-sm mb-4 line-clamp-2">{course.description}</p>
                                        
                                        {/* Progress Bar */}
                                        <div className="mb-4">
                                            <div className="flex justify-between text-sm mb-1">
                                                <span>Progress</span>
                                                <span className="font-semibold">{course.progress_percentage || 0}%</span>
                                            </div>
                                            <div className="w-full bg-gray-200 rounded-full h-2">
                                                <div 
                                                    className={`rounded-full h-2 transition-all duration-500 ${
                                                        course.progress_percentage === 100 ? 'bg-green-600' : 'bg-indigo-600'
                                                    }`}
                                                    style={{ width: `${course.progress_percentage || 0}%` }}
                                                />
                                            </div>
                                        </div>
                                        
                                        {/* Status Badge */}
                                        <div className="flex justify-between items-center mb-4">
                                            <span className={`text-xs px-2 py-1 rounded-full ${
                                                course.completion_status === 'completed' 
                                                    ? 'bg-green-100 text-green-800'
                                                    : 'bg-yellow-100 text-yellow-800'
                                            }`}>
                                                {course.completion_status === 'completed' ? '✓ Completed' : '📖 In Progress'}
                                            </span>
                                            {course.progress_percentage === 100 && (
                                                <span className="text-xs text-green-600">🎓 Certificate Ready!</span>
                                            )}
                                        </div>
                                        
                                        {/* Action Button */}
                                        <button
                                            onClick={() => handleOpenCourse(course)}
                                            className="w-full bg-indigo-600 text-white py-2 rounded-md hover:bg-indigo-700 transition-colors font-medium"
                                        >
                                            {course.progress_percentage > 0 ? '📖 Continue Learning' : '🎯 Start Course'}
                                        </button>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>

                    {/* Available Courses Section */}
                    <div>
                        <h2 className="text-xl font-bold mb-4">✨ Available Courses</h2>
                        {uniqueAvailable.length === 0 ? (
                            <div className="bg-white rounded-lg shadow p-6 text-center text-gray-500">
                                You're enrolled in all available courses! Great job! 🎉
                            </div>
                        ) : (
                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                                {uniqueAvailable.map((course) => (
                                    <div key={course.id} className="bg-white rounded-lg shadow p-6 border border-gray-100 hover:shadow-lg transition-shadow">
                                        <h3 className="text-lg font-semibold mb-2">{course.title}</h3>
                                        <p className="text-gray-600 text-sm mb-4 line-clamp-2">{course.description}</p>
                                        <div className="mb-4">
                                            <div className="text-xs text-gray-500 mb-1">Not enrolled yet</div>
                                            <div className="w-full bg-gray-200 rounded-full h-2">
                                                <div className="bg-gray-300 rounded-full h-2" style={{ width: '0%' }} />
                                            </div>
                                        </div>
                                        <button
                                            onClick={() => handleEnroll(course.id, course.title)}
                                            disabled={loading}
                                            className="w-full bg-green-600 text-white py-2 rounded-md hover:bg-green-700 disabled:bg-gray-400 transition-colors font-medium"
                                        >
                                            {loading ? 'Processing...' : '✨ Enroll Now'}
                                        </button>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                </div>
            )}
        </Layout>
    );
};

export default StudentDashboard;
