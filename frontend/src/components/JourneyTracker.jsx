import React, { useState, useEffect } from 'react';
import api from '../api';

const JourneyTracker = ({ userId }) => {
    const [journey, setJourney] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchJourney();
    }, [userId]);

    const fetchJourney = async () => {
        try {
            const response = await api.get(`/courses/journey/${userId}`);
            setJourney(response.data);
        } catch (error) {
            console.error('Error fetching journey:', error);
        } finally {
            setLoading(false);
        }
    };

    if (loading) {
        return <div className="text-center py-4">Loading journey...</div>;
    }

    return (
        <div className="space-y-6">
            {/* Stats Overview */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <div className="bg-gradient-to-r from-blue-500 to-blue-600 rounded-lg p-4 text-white">
                    <div className="text-2xl font-bold">{journey?.enrolled_courses || 0}</div>
                    <div className="text-sm">Courses Enrolled</div>
                </div>
                <div className="bg-gradient-to-r from-green-500 to-green-600 rounded-lg p-4 text-white">
                    <div className="text-2xl font-bold">{journey?.completed_courses || 0}</div>
                    <div className="text-sm">Courses Completed</div>
                </div>
                <div className="bg-gradient-to-r from-purple-500 to-purple-600 rounded-lg p-4 text-white">
                    <div className="text-2xl font-bold">{journey?.skills?.verified || 0}</div>
                    <div className="text-sm">Verified Skills</div>
                </div>
                <div className="bg-gradient-to-r from-orange-500 to-orange-600 rounded-lg p-4 text-white">
                    <div className="text-2xl font-bold">{journey?.skills?.pending || 0}</div>
                    <div className="text-sm">Pending Certificates</div>
                </div>
            </div>

            {/* Overall Progress */}
            <div className="bg-white rounded-lg shadow p-6">
                <h3 className="text-lg font-semibold mb-3">Overall Learning Progress</h3>
                <div className="w-full bg-gray-200 rounded-full h-4">
                    <div 
                        className="bg-indigo-600 rounded-full h-4 transition-all duration-500"
                        style={{ width: `${journey?.overall_progress || 0}%` }}
                    />
                </div>
                <p className="text-center mt-2 text-sm text-gray-600">
                    {journey?.overall_progress || 0}% Complete
                </p>
            </div>

            {/* Course Journey Timeline */}
            <div className="bg-white rounded-lg shadow p-6">
                <h3 className="text-lg font-semibold mb-4">Your Learning Journey</h3>
                <div className="space-y-4">
                    {journey?.courses?.map((course, index) => (
                        <div key={course.id} className="border-l-4 pl-4 py-2" style={{
                            borderLeftColor: course.completion_status === 'completed' ? '#10b981' : '#6366f1'
                        }}>
                            <div className="flex justify-between items-start">
                                <div>
                                    <h4 className="font-semibold">{course.title}</h4>
                                    <p className="text-sm text-gray-600">{course.description}</p>
                                    <div className="flex items-center gap-2 mt-2">
                                        <div className="w-32 bg-gray-200 rounded-full h-2">
                                            <div 
                                                className="bg-indigo-600 rounded-full h-2"
                                                style={{ width: `${course.progress_percentage}%` }}
                                            />
                                        </div>
                                        <span className="text-xs text-gray-500">{course.progress_percentage}%</span>
                                    </div>
                                    <div className="flex gap-2 mt-2">
                                        <span className={`text-xs px-2 py-1 rounded-full ${
                                            course.completion_status === 'completed' 
                                                ? 'bg-green-100 text-green-800' 
                                                : 'bg-yellow-100 text-yellow-800'
                                        }`}>
                                            {course.completion_status === 'completed' ? '✓ Completed' : 'In Progress'}
                                        </span>
                                        {course.completion_status === 'completed' && (
                                            <span className="text-xs bg-blue-100 text-blue-800 px-2 py-1 rounded-full">
                                                🎓 Certificate Ready
                                            </span>
                                        )}
                                    </div>
                                </div>
                                <div className="text-xs text-gray-400">
                                    Enrolled: {new Date(course.enrolled_at).toLocaleDateString()}
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            </div>

            {/* Skills & Certificates */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="bg-white rounded-lg shadow p-6">
                    <h3 className="text-lg font-semibold mb-3">Verified Skills</h3>
                    {journey?.skills?.verified === 0 ? (
                        <p className="text-gray-500 text-sm">No verified skills yet. Complete courses to earn certificates!</p>
                    ) : (
                        <div className="flex flex-wrap gap-2">
                            {journey?.skills?.list?.filter(s => s.verified).map((skill, idx) => (
                                <span key={idx} className="px-3 py-1 bg-green-100 text-green-800 rounded-full text-sm">
                                    ✓ {skill.name}
                                </span>
                            ))}
                        </div>
                    )}
                </div>

                <div className="bg-white rounded-lg shadow p-6">
                    <h3 className="text-lg font-semibold mb-3">Pending Certificates</h3>
                    {journey?.skills?.pending === 0 ? (
                        <p className="text-gray-500 text-sm">No pending certificates. Keep learning!</p>
                    ) : (
                        <div className="space-y-2">
                            {journey?.skills?.list?.filter(s => !s.verified).map((skill, idx) => (
                                <div key={idx} className="flex justify-between items-center p-2 bg-yellow-50 rounded">
                                    <span>{skill.name}</span>
                                    <span className="text-xs text-yellow-600">Awaiting Admin Verification</span>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </div>

            {/* Certificates List */}
            {journey?.certificates?.length > 0 && (
                <div className="bg-white rounded-lg shadow p-6">
                    <h3 className="text-lg font-semibold mb-3">🎓 Your Certificates</h3>
                    <div className="space-y-2">
                        {journey.certificates.map((cert, idx) => (
                            <div key={idx} className="flex justify-between items-center p-3 bg-gray-50 rounded">
                                <div>
                                    <div className="font-medium">{cert.course_title}</div>
                                    <div className="text-xs text-gray-500">Completed: {new Date(cert.completed_date).toLocaleDateString()}</div>
                                </div>
                                <button className="px-3 py-1 bg-indigo-600 text-white text-sm rounded hover:bg-indigo-700">
                                    Download Certificate
                                </button>
                            </div>
                        ))}
                    </div>
                </div>
            )}
        </div>
    );
};

export default JourneyTracker;
