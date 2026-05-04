import React, { useState, useEffect } from 'react';
import Layout from '../components/Layout';
import api from '../api';
import { FaCheckCircle, FaClock, FaCertificate, FaUser, FaAward, FaSpinner, FaPlus, FaTrash } from 'react-icons/fa';

const StudentProfile = () => {
    const [profile, setProfile] = useState(null);
    const [loading, setLoading] = useState(true);
    const [skills, setSkills] = useState([]);
    const [newSkill, setNewSkill] = useState('');
    const user = JSON.parse(localStorage.getItem('user') || '{}');

    useEffect(() => {
        fetchProfile();
    }, []);

    const fetchProfile = async () => {
        setLoading(true);
        try {
            const response = await api.get('/candidates/profile');
            setProfile(response.data);
            setSkills(response.data.skills || []);
        } catch (error) {
            console.error('Error:', error);
        } finally {
            setLoading(false);
        }
    };

    const addManualSkill = async () => {
        if (!newSkill.trim()) {
            alert('Please enter a skill name');
            return;
        }
        
        // Check if skill already exists
        if (skills.some(s => s.name.toLowerCase() === newSkill.trim().toLowerCase())) {
            alert('This skill already exists in your profile');
            return;
        }
        
        const updatedSkills = [...skills, {
            name: newSkill.trim(),
            type: 'manual',
            addedDate: new Date().toISOString()
        }];
        
        try {
            await api.put('/candidates/skills', { skills: updatedSkills });
            setSkills(updatedSkills);
            setNewSkill('');
            alert('Skill added successfully!');
        } catch (error) {
            alert('Failed to add skill');
        }
    };

    const removeSkill = async (indexToRemove) => {
        const skillToRemove = skills[indexToRemove];
        if (skillToRemove.type === 'course_completed') {
            alert('Skills from completed courses cannot be removed manually');
            return;
        }
        
        const updatedSkills = skills.filter((_, i) => i !== indexToRemove);
        try {
            await api.put('/candidates/skills', { skills: updatedSkills });
            setSkills(updatedSkills);
            alert('Skill removed');
        } catch (error) {
            alert('Failed to remove skill');
        }
    };

    const downloadCertificate = (course) => {
        const certificateHTML = `
            <!DOCTYPE html>
            <html>
            <head>
                <style>
                    body { font-family: 'Georgia', serif; margin: 0; padding: 40px; background: #f0f0f0; }
                    .certificate { max-width: 800px; margin: 0 auto; background: white; padding: 60px; border: 15px solid #4f46e5; text-align: center; }
                    h1 { color: #4f46e5; font-size: 42px; margin-bottom: 20px; }
                    .student-name { font-size: 32px; color: #4f46e5; margin: 30px 0; font-weight: bold; }
                    .course-name { font-size: 24px; margin: 20px 0; }
                    .date { margin-top: 40px; color: #666; }
                </style>
            </head>
            <body>
                <div class="certificate">
                    <h1>CERTIFICATE OF COMPLETION</h1>
                    <p>This certificate is proudly presented to</p>
                    <div class="student-name">${profile.name}</div>
                    <p>for successfully completing the course</p>
                    <div class="course-name">${course.title}</div>
                    <div class="date">Date: ${new Date(course.completed_at).toLocaleDateString()}</div>
                </div>
            </body>
            </html>
        `;
        
        const win = window.open();
        win.document.write(certificateHTML);
        win.document.close();
        win.print();
    };

    if (loading) {
        return (
            <Layout user={user}>
                <div className="flex justify-center items-center h-64">
                    <FaSpinner className="animate-spin text-4xl text-indigo-600" />
                </div>
            </Layout>
        );
    }

    // Get unique completed courses (remove duplicates by id)
    const completedCourses = profile?.completedCourses || [];
    const uniqueCompletedCourses = completedCourses.filter((course, index, self) => 
        index === self.findIndex(c => c.id === course.id)
    );
    
    const inProgressCourses = profile?.inProgressCourses || [];

    // Separate skills by type
    const courseSkills = skills.filter(s => s.type !== 'manual');
    const manualSkills = skills.filter(s => s.type === 'manual');

    return (
        <Layout user={user}>
            <div className="max-w-7xl mx-auto space-y-6">
                {/* Profile Header */}
                <div className="bg-gradient-to-r from-indigo-600 to-purple-600 rounded-2xl p-8 text-white">
                    <div className="flex items-center gap-6">
                        <div className="w-24 h-24 bg-white/20 rounded-full flex items-center justify-center">
                            <FaUser className="text-5xl" />
                        </div>
                        <div>
                            <h1 className="text-3xl font-bold">{profile?.name}</h1>
                            <p className="text-indigo-100">{profile?.email}</p>
                            <p className="text-indigo-100 text-sm mt-1">Member since: {new Date(profile?.created_at).toLocaleDateString()}</p>
                        </div>
                    </div>
                </div>

                {/* Stats Cards */}
                <div className="grid md:grid-cols-3 gap-4">
                    <div className="bg-white rounded-xl shadow p-4 text-center">
                        <FaAward className="text-3xl text-yellow-500 mx-auto mb-2" />
                        <div className="text-2xl font-bold">{uniqueCompletedCourses.length}</div>
                        <div className="text-gray-500">Completed Courses</div>
                    </div>
                    <div className="bg-white rounded-xl shadow p-4 text-center">
                        <FaCheckCircle className="text-3xl text-green-500 mx-auto mb-2" />
                        <div className="text-2xl font-bold">{skills.length}</div>
                        <div className="text-gray-500">Skills Earned</div>
                    </div>
                    <div className="bg-white rounded-xl shadow p-4 text-center">
                        <FaCertificate className="text-3xl text-indigo-500 mx-auto mb-2" />
                        <div className="text-2xl font-bold">{uniqueCompletedCourses.length}</div>
                        <div className="text-gray-500">Certificates</div>
                    </div>
                </div>

                <div className="grid lg:grid-cols-2 gap-6">
                    {/* Completed Courses Section */}
                    <div className="bg-white rounded-xl shadow p-6">
                        <h2 className="text-xl font-bold mb-4 flex items-center gap-2">
                            <FaCertificate className="text-green-500" /> Completed Courses
                        </h2>
                        {uniqueCompletedCourses.length === 0 ? (
                            <p className="text-gray-500">No courses completed yet. Start learning!</p>
                        ) : (
                            <div className="space-y-3">
                                {uniqueCompletedCourses.map(course => (
                                    <div key={course.id} className="border rounded-lg p-4 hover:shadow-md transition">
                                        <div className="flex justify-between items-start">
                                            <div>
                                                <h3 className="font-semibold">{course.title}</h3>
                                                <p className="text-sm text-gray-500">
                                                    Completed: {course.completed_at ? new Date(course.completed_at).toLocaleDateString() : 'Recently'}
                                                </p>
                                            </div>
                                            <button
                                                onClick={() => downloadCertificate(course)}
                                                className="px-3 py-1 bg-indigo-600 text-white rounded-lg text-sm hover:bg-indigo-700"
                                            >
                                                Download Certificate
                                            </button>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>

                    {/* Skills Section */}
                    <div className="bg-white rounded-xl shadow p-6">
                        <h2 className="text-xl font-bold mb-4 flex items-center gap-2">
                            <FaAward /> My Skills
                        </h2>
                        
                        {/* Skills from Completed Courses */}
                        {courseSkills.length > 0 && (
                            <div className="mb-4">
                                <h3 className="font-semibold text-green-600 mb-2">✓ Skills from Completed Courses</h3>
                                <div className="flex flex-wrap gap-2">
                                    {courseSkills.map((skill, idx) => (
                                        <div key={idx} className="bg-green-100 text-green-800 px-3 py-1 rounded-full text-sm flex items-center gap-1">
                                            <FaCheckCircle className="text-xs" /> {skill.name}
                                        </div>
                                    ))}
                                </div>
                            </div>
                        )}
                        
                        {/* Manually Added Skills */}
                        {manualSkills.length > 0 && (
                            <div className="mb-4">
                                <h3 className="font-semibold text-blue-600 mb-2">📝 Manually Added Skills</h3>
                                <div className="flex flex-wrap gap-2">
                                    {manualSkills.map((skill, idx) => (
                                        <div key={idx} className="bg-blue-100 text-blue-800 px-3 py-1 rounded-full text-sm flex items-center gap-1">
                                            {skill.name}
                                            <button onClick={() => removeSkill(skills.findIndex(s => s.name === skill.name))} className="ml-1 text-red-500 hover:text-red-700">
                                                <FaTrash size={10} />
                                            </button>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        )}
                        
                        {/* Add Manual Skill */}
                        <div className="mt-4 pt-4 border-t">
                            <h3 className="font-semibold mb-2">Add Skill Manually</h3>
                            <div className="flex gap-2">
                                <input
                                    type="text"
                                    value={newSkill}
                                    onChange={(e) => setNewSkill(e.target.value)}
                                    placeholder="Enter a skill (e.g., JavaScript)"
                                    className="flex-1 px-3 py-2 border rounded-lg focus:ring-2 focus:ring-indigo-500"
                                    onKeyPress={(e) => e.key === 'Enter' && addManualSkill()}
                                />
                                <button
                                    onClick={addManualSkill}
                                    className="px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 flex items-center gap-1"
                                >
                                    <FaPlus /> Add
                                </button>
                            </div>
                            <p className="text-xs text-gray-500 mt-2">Skills are automatically added when you complete a course.</p>
                        </div>
                    </div>
                </div>

                {/* In Progress Courses */}
                {inProgressCourses.length > 0 && (
                    <div className="bg-white rounded-xl shadow p-6">
                        <h2 className="text-xl font-bold mb-4 flex items-center gap-2">
                            <FaClock className="text-blue-500" /> Courses In Progress
                        </h2>
                        <div className="grid md:grid-cols-2 gap-4">
                            {inProgressCourses.map(course => (
                                <div key={course.id} className="border rounded-lg p-4">
                                    <h3 className="font-semibold">{course.title}</h3>
                                    <div className="mt-2">
                                        <div className="flex justify-between text-sm">
                                            <span>Progress</span>
                                            <span>{course.progress_percentage}%</span>
                                        </div>
                                        <div className="w-full bg-gray-200 rounded-full h-2 mt-1">
                                            <div className="bg-indigo-600 rounded-full h-2" style={{ width: `${course.progress_percentage}%` }} />
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                )}
            </div>
        </Layout>
    );
};

export default StudentProfile;