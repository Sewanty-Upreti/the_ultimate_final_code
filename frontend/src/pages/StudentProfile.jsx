import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Layout from '../components/Layout';
import api from '../api';
import { FaTrash } from 'react-icons/fa';

const StudentProfile = () => {
    const navigate = useNavigate();
    const [profile, setProfile] = useState(null);
    const [enrolledCourses, setEnrolledCourses] = useState([]);
    const [newSkill, setNewSkill] = useState('');
    const [loading, setLoading] = useState(true);
    const user = JSON.parse(localStorage.getItem('user') || '{}');

    useEffect(() => {
        fetchProfile();
        fetchCompletedCourses();
    }, []);

    const fetchProfile = async () => {
        try {
            const response = await api.get('/candidates/profile');
            setProfile(response.data);
        } catch (error) {
            console.error('Error fetching profile:', error);
        }
    };

    const fetchCompletedCourses = async () => {
        try {
            const response = await api.get('/courses/my/enrolled');
            const completed = response.data.filter(c => c.completion_status === 'completed');
            setEnrolledCourses(completed);
        } catch (error) {
            console.error('Error fetching courses:', error);
        } finally {
            setLoading(false);
        }
    };

    const addManualSkill = async () => {
        if (!newSkill.trim()) {
            alert('Please enter a skill name');
            return;
        }
        try {
            const currentSkills = profile?.skills || [];
            const updatedSkills = [...currentSkills, {
                name: newSkill.trim(),
                level: 'intermediate',
                date: new Date().toISOString(),
                manually_added: true
            }];
            await api.put('/candidates/skills', { skills: updatedSkills });
            setProfile(prev => ({ ...prev, skills: updatedSkills }));
            setNewSkill('');
        } catch (error) {
            alert('Failed to add skill');
        }
    };

    const removeManualSkill = async (indexToRemove) => {
        try {
            const currentSkills = profile?.skills || [];
            // Only remove from manually added skills
            const manualSkills = currentSkills.filter(s => s.manually_added);
            const autoSkills = currentSkills.filter(s => !s.manually_added);
            const updatedManual = manualSkills.filter((_, i) => i !== indexToRemove);
            const updatedSkills = [...autoSkills, ...updatedManual];
            await api.put('/candidates/skills', { skills: updatedSkills });
            setProfile(prev => ({ ...prev, skills: updatedSkills }));
        } catch (error) {
            alert('Failed to remove skill');
        }
    };

    const autoSkills = (profile?.skills || []).filter(s => !s.manually_added);
    const manualSkills = (profile?.skills || []).filter(s => s.manually_added);

    if (loading) {
        return (
            <Layout user={user}>
                <div className="text-center py-12 text-gray-500">Loading profile...</div>
            </Layout>
        );
    }

    return (
        <Layout user={user}>
            <div className="max-w-4xl mx-auto space-y-5">
                {/* Header card */}
                <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
                    <div className="flex items-center gap-4">
                        <div className="w-14 h-14 rounded-full bg-indigo-600 flex items-center justify-center text-white font-bold text-xl">
                            {user.name?.charAt(0).toUpperCase()}
                        </div>
                        <div>
                            <h1 className="text-xl font-bold text-gray-900">{user.name}</h1>
                            <p className="text-gray-500 text-sm">{user.email}</p>
                            {profile?.created_at && (
                                <p className="text-xs text-gray-400 mt-0.5">
                                    Member since {new Date(profile.created_at).toLocaleDateString()}
                                </p>
                            )}
                        </div>
                    </div>
                </div>

                {/* Certificates */}
                <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
                    <h2 className="text-lg font-bold text-gray-800 mb-4">🏆 Certificates</h2>
                    {enrolledCourses.length === 0 ? (
                        <p className="text-gray-400 text-sm">No certificates earned yet. Complete a course to earn one!</p>
                    ) : (
                        <div className="space-y-3">
                            {enrolledCourses.map((course) => (
                                <div key={course.id} className="flex justify-between items-center p-4 bg-green-50 rounded-xl border border-green-100">
                                    <div>
                                        <div className="font-semibold text-gray-800">{course.title}</div>
                                        <div className="text-xs text-gray-500 mt-0.5">
                                            Completed: {new Date(course.completed_at).toLocaleDateString()}
                                        </div>
                                    </div>
                                    <button
                                        onClick={() => {
                                            navigate('/certificate', {
                                                state: {
                                                    courseTitle: course.title,
                                                    userName: user.name,
                                                    completionDate: new Date(course.completed_at).toLocaleDateString()
                                                }
                                            });
                                        }}
                                        className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 text-sm font-medium transition"
                                    >
                                        View Certificate
                                    </button>
                                </div>
                            ))}
                        </div>
                    )}
                </div>

                {/* Skills */}
                <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
                    <h2 className="text-lg font-bold text-gray-800 mb-4">💡 My Skills</h2>

                    {autoSkills.length > 0 && (
                        <div className="mb-5">
                            <div className="text-sm font-semibold text-green-600 mb-2">✅ Earned from completed courses</div>
                            <div className="flex flex-wrap gap-2">
                                {autoSkills.map((skill, idx) => (
                                    <span key={idx} className="px-3 py-1 bg-green-50 text-green-700 border border-green-100 rounded-full text-sm">
                                        {skill.name}
                                    </span>
                                ))}
                            </div>
                        </div>
                    )}

                    {manualSkills.length > 0 && (
                        <div className="mb-5">
                            <div className="text-sm font-semibold text-indigo-600 mb-2">📝 Manually added skills</div>
                            <div className="flex flex-wrap gap-2">
                                {manualSkills.map((skill, idx) => (
                                    <span key={idx} className="flex items-center gap-1.5 px-3 py-1 bg-indigo-50 text-indigo-700 border border-indigo-100 rounded-full text-sm">
                                        {skill.name}
                                        <button
                                            onClick={() => removeManualSkill(idx)}
                                            className="text-indigo-300 hover:text-red-500 transition ml-0.5"
                                            title="Remove skill"
                                        >
                                            <FaTrash className="text-xs" />
                                        </button>
                                    </span>
                                ))}
                            </div>
                        </div>
                    )}

                    <div className="pt-4 border-t border-gray-100">
                        <div className="text-sm font-medium text-gray-700 mb-2">Add skill manually</div>
                        <div className="flex gap-2">
                            <input
                                type="text"
                                value={newSkill}
                                onChange={(e) => setNewSkill(e.target.value)}
                                placeholder="e.g., JavaScript, Photoshop..."
                                className="flex-1 px-4 py-2 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-400 text-sm"
                                onKeyPress={(e) => e.key === 'Enter' && addManualSkill()}
                            />
                            <button
                                onClick={addManualSkill}
                                className="px-5 py-2 bg-indigo-600 text-white rounded-xl hover:bg-indigo-700 text-sm font-medium transition"
                            >
                                + Add
                            </button>
                        </div>
                        <p className="text-xs text-gray-400 mt-2">
                            Skills are also automatically added when you complete a course.
                        </p>
                    </div>
                </div>
            {/* Learning Analytics */}
                <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
                    <h2 className="text-lg font-bold text-gray-800 mb-4">📊 Learning Analytics</h2>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-5">
                        <div className="bg-indigo-50 rounded-xl p-4 text-center">
                            <div className="text-2xl font-bold text-indigo-600">{enrolledCourses.length + (profile?.skills || []).filter(s => !s.manually_added).length}</div>
                            <div className="text-xs text-gray-500 mt-1">Total Enrolled</div>
                        </div>
                        <div className="bg-green-50 rounded-xl p-4 text-center">
                            <div className="text-2xl font-bold text-green-600">{enrolledCourses.length}</div>
                            <div className="text-xs text-gray-500 mt-1">Completed</div>
                        </div>
                        <div className="bg-yellow-50 rounded-xl p-4 text-center">
                            <div className="text-2xl font-bold text-yellow-600">{(profile?.skills || []).length}</div>
                            <div className="text-xs text-gray-500 mt-1">Total Skills</div>
                        </div>
                        <div className="bg-purple-50 rounded-xl p-4 text-center">
                            <div className="text-2xl font-bold text-purple-600">{enrolledCourses.length}</div>
                            <div className="text-xs text-gray-500 mt-1">Certificates</div>
                        </div>
                    </div>

                    {enrolledCourses.length > 0 && (
                        <div>
                            <div className="text-sm font-semibold text-gray-700 mb-3">Completed Courses</div>
                            <div className="space-y-2">
                                {enrolledCourses.map(course => (
                                    <div key={course.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-xl">
                                        <span className="text-sm text-gray-700">{course.title}</span>
                                        <div className="flex items-center gap-2">
                                            <div className="w-20 bg-gray-200 rounded-full h-1.5">
                                                <div className="bg-green-500 h-1.5 rounded-full w-full" />
                                            </div>
                                            <span className="text-xs text-green-600 font-medium">100%</span>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}

                    {enrolledCourses.length === 0 && (
                        <p className="text-sm text-gray-400 text-center py-4">Complete courses to see your analytics here.</p>
                    )}
                </div>

            </div>
        </Layout>
    );
};

export default StudentProfile;