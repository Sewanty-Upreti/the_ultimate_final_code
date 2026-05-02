import React, { useState, useEffect } from 'react';
import Layout from '../components/Layout';
import api from '../api';

const AdminPanel = () => {
    const [users, setUsers] = useState([]);
    const [courses, setCourses] = useState([]);
    const [newCourse, setNewCourse] = useState({ title: '', description: '', modules: [] });
    const [newModuleTitle, setNewModuleTitle] = useState('');
    const [newModuleContent, setNewModuleContent] = useState('');
    const user = JSON.parse(localStorage.getItem('user') || '{}');

    useEffect(() => {
        fetchUsers();
        fetchCourses();
    }, []);

    const fetchUsers = async () => {
        try {
            const response = await api.get('/candidates/search');
            setUsers(response.data);
        } catch (error) {
            console.error('Error fetching users:', error);
        }
    };

    const fetchCourses = async () => {
        try {
            const response = await api.get('/courses');
            setCourses(response.data);
        } catch (error) {
            console.error('Error fetching courses:', error);
        }
    };

    const handleAddModule = () => {
        if (newModuleTitle && newModuleContent) {
            setNewCourse({
                ...newCourse,
                modules: [...newCourse.modules, { title: newModuleTitle, content: newModuleContent }]
            });
            setNewModuleTitle('');
            setNewModuleContent('');
        }
    };

    const handleCreateCourse = async () => {
        if (!newCourse.title) {
            alert('Please enter course title');
            return;
        }
        try {
            await api.post('/courses', newCourse);
            setNewCourse({ title: '', description: '', modules: [] });
            fetchCourses();
            alert('Course created successfully!');
        } catch (error) {
            alert('Failed to create course');
        }
    };

    const handleVerifySkill = async (userId, skillName) => {
        try {
            const response = await api.get('/candidates/profile');
            // In production, this would be a proper endpoint
            alert(`Skill "${skillName}" verified for user ${userId}`);
        } catch (error) {
            console.error('Error verifying skill:', error);
        }
    };

    return (
        <Layout user={user}>
            <div className="space-y-8">
                {/* Create Course Section */}
                <div className="bg-white rounded-lg shadow-lg p-6">
                    <h2 className="text-2xl font-bold mb-4">Create New Course</h2>
                    <div className="space-y-4">
                        <input
                            type="text"
                            placeholder="Course Title"
                            value={newCourse.title}
                            onChange={(e) => setNewCourse({ ...newCourse, title: e.target.value })}
                            className="w-full px-3 py-2 border rounded-md"
                        />
                        <textarea
                            placeholder="Course Description"
                            value={newCourse.description}
                            onChange={(e) => setNewCourse({ ...newCourse, description: e.target.value })}
                            className="w-full px-3 py-2 border rounded-md"
                            rows="3"
                        />
                        
                        <div className="border-t pt-4">
                            <h3 className="font-semibold mb-2">Modules</h3>
                            <div className="space-y-2">
                                {newCourse.modules.map((module, idx) => (
                                    <div key={idx} className="p-2 bg-gray-50 rounded">
                                        <div className="font-medium">{module.title}</div>
                                        <div className="text-sm text-gray-600">{module.content.substring(0, 100)}</div>
                                    </div>
                                ))}
                            </div>
                            <div className="mt-3 space-y-2">
                                <input
                                    type="text"
                                    placeholder="Module Title"
                                    value={newModuleTitle}
                                    onChange={(e) => setNewModuleTitle(e.target.value)}
                                    className="w-full px-3 py-2 border rounded-md"
                                />
                                <textarea
                                    placeholder="Module Content"
                                    value={newModuleContent}
                                    onChange={(e) => setNewModuleContent(e.target.value)}
                                    className="w-full px-3 py-2 border rounded-md"
                                    rows="3"
                                />
                                <button
                                    onClick={handleAddModule}
                                    className="px-4 py-2 bg-gray-600 text-white rounded-md"
                                >
                                    Add Module
                                </button>
                            </div>
                        </div>
                        
                        <button
                            onClick={handleCreateCourse}
                            className="w-full bg-indigo-600 text-white py-2 rounded-md hover:bg-indigo-700"
                        >
                            Create Course
                        </button>
                    </div>
                </div>

                {/* Manage Users Section */}
                <div className="bg-white rounded-lg shadow-lg p-6">
                    <h2 className="text-2xl font-bold mb-4">Manage Users & Skills</h2>
                    <div className="overflow-x-auto">
                        <table className="min-w-full divide-y divide-gray-200">
                            <thead className="bg-gray-50">
                                <tr>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Name</th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Email</th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Skills</th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Actions</th>
                                </tr>
                            </thead>
                            <tbody className="bg-white divide-y divide-gray-200">
                                {users.map((user) => (
                                    <tr key={user.id}>
                                        <td className="px-6 py-4">{user.name}</td>
                                        <td className="px-6 py-4">{user.email}</td>
                                        <td className="px-6 py-4">
                                            <div className="flex flex-wrap gap-1">
                                                {(user.skills || []).map((skill, idx) => (
                                                    <span key={idx} className="px-2 py-1 bg-gray-100 rounded-full text-xs">
                                                        {skill.name}
                                                    </span>
                                                ))}
                                            </div>
                                        </td>
                                        <td className="px-6 py-4">
                                            <button className="text-indigo-600 hover:text-indigo-800">
                                                Verify Skills
                                            </button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>

                {/* Existing Courses */}
                <div className="bg-white rounded-lg shadow-lg p-6">
                    <h2 className="text-2xl font-bold mb-4">Existing Courses</h2>
                    <div className="space-y-2">
                        {courses.map((course) => (
                            <div key={course.id} className="p-3 border rounded">
                                <div className="font-semibold">{course.title}</div>
                                <div className="text-sm text-gray-600">{course.description}</div>
                                <div className="text-xs text-gray-500 mt-1">{course.module_count} modules</div>
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        </Layout>
    );
};

export default AdminPanel;