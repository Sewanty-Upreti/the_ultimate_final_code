import React, { useState, useEffect } from 'react';
import Layout from '../components/Layout';
import api from '../api';
import { FaUsers, FaBook, FaChartLine, FaTrash, FaEdit, FaCheck, FaTimes } from 'react-icons/fa';

const AdminPanel = () => {
    const [activeTab, setActiveTab] = useState('users');
    const [users, setUsers] = useState([]);
    const [courses, setCourses] = useState([]);
    const [stats, setStats] = useState({});
    const [newCourse, setNewCourse] = useState({ title: '', description: '', modules: [] });
    const [selectedUser, setSelectedUser] = useState(null);
    const [userSkills, setUserSkills] = useState([]);
    const user = JSON.parse(localStorage.getItem('user') || '{}');

    useEffect(() => {
        fetchUsers();
        fetchCourses();
        fetchStats();
    }, []);

    const fetchUsers = async () => {
        try {
            const response = await api.get('/admin/users');
            setUsers(response.data);
        } catch (error) {
            console.error('Error fetching users:', error);
        }
    };

    const fetchCourses = async () => {
        try {
            const response = await api.get('/admin/courses');
            setCourses(response.data);
        } catch (error) {
            console.error('Error fetching courses:', error);
        }
    };

    const fetchStats = async () => {
        try {
            const response = await api.get('/admin/stats');
            setStats(response.data);
        } catch (error) {
            console.error('Error fetching stats:', error);
        }
    };

    const handleDeleteUser = async (userId) => {
        if (window.confirm('Are you sure you want to delete this user?')) {
            try {
                await api.delete(`/admin/users/${userId}`);
                fetchUsers();
                fetchStats();
            } catch (error) {
                alert('Failed to delete user');
            }
        }
    };

    const handleUpdateUserRole = async (userId, role) => {
        try {
            await api.put(`/admin/users/${userId}/role`, { role });
            fetchUsers();
        } catch (error) {
            alert('Failed to update user role');
        }
    };

    const handleViewSkills = async (userId) => {
        try {
            const response = await api.get(`/admin/users/${userId}/skills`);
            setUserSkills(response.data.skills || []);
            setSelectedUser(userId);
        } catch (error) {
            console.error('Error fetching skills:', error);
        }
    };

    const handleVerifySkill = async (skillName, verified) => {
        const updatedSkills = userSkills.map(skill => 
            skill.name === skillName ? { ...skill, verified } : skill
        );
        
        try {
            await api.put(`/admin/users/${selectedUser}/skills`, { skills: updatedSkills });
            setUserSkills(updatedSkills);
            alert('Skills updated successfully');
        } catch (error) {
            alert('Failed to update skills');
        }
    };

    const handleCreateCourse = async () => {
        if (!newCourse.title) {
            alert('Please enter course title');
            return;
        }
        try {
            await api.post('/admin/courses', newCourse);
            setNewCourse({ title: '', description: '', modules: [] });
            fetchCourses();
            alert('Course created successfully!');
        } catch (error) {
            alert('Failed to create course');
        }
    };

    const StatCard = ({ title, value, icon, color }) => (
        <div className={`bg-white rounded-xl shadow-lg p-6 border-l-4 border-${color}-500`}>
            <div className="flex items-center justify-between">
                <div>
                    <p className="text-gray-500 text-sm">{title}</p>
                    <p className="text-3xl font-bold">{value}</p>
                </div>
                <div className={`text-${color}-500 text-4xl`}>{icon}</div>
            </div>
        </div>
    );

    return (
        <Layout user={user}>
            <div className="space-y-6">
                {/* Admin Header */}
                <div className="bg-gradient-to-r from-purple-600 to-pink-600 rounded-2xl p-8 text-white">
                    <h1 className="text-3xl font-bold mb-2">Admin Dashboard</h1>
                    <p className="text-purple-100">Manage users, courses, and platform operations</p>
                </div>

                {/* Statistics Cards */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                    <StatCard title="Total Students" value={stats.total_students || 0} icon={<FaUsers />} color="blue" />
                    <StatCard title="Total Companies" value={stats.total_companies || 0} icon={<FaUsers />} color="green" />
                    <StatCard title="Total Courses" value={stats.total_courses || 0} icon={<FaBook />} color="purple" />
                    <StatCard title="Total Jobs" value={stats.total_jobs || 0} icon={<FaChartLine />} color="orange" />
                </div>

                {/* Tabs */}
                <div className="border-b border-gray-200">
                    <nav className="flex space-x-4">
                        <button
                            onClick={() => setActiveTab('users')}
                            className={`px-4 py-2 font-semibold ${
                                activeTab === 'users' 
                                    ? 'text-indigo-600 border-b-2 border-indigo-600' 
                                    : 'text-gray-500 hover:text-gray-700'
                            }`}
                        >
                            Manage Users
                        </button>
                        <button
                            onClick={() => setActiveTab('courses')}
                            className={`px-4 py-2 font-semibold ${
                                activeTab === 'courses' 
                                    ? 'text-indigo-600 border-b-2 border-indigo-600' 
                                    : 'text-gray-500 hover:text-gray-700'
                            }`}
                        >
                            Manage Courses
                        </button>
                    </nav>
                </div>

                {/* Users Tab */}
                {activeTab === 'users' && (
                    <div className="bg-white rounded-xl shadow-lg overflow-hidden">
                        <div className="overflow-x-auto">
                            <table className="min-w-full divide-y divide-gray-200">
                                <thead className="bg-gray-50">
                                    <tr>
                                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Name</th>
                                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Email</th>
                                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Role</th>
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
                                                <select
                                                    value={user.role}
                                                    onChange={(e) => handleUpdateUserRole(user.id, e.target.value)}
                                                    className="px-2 py-1 border rounded text-sm"
                                                >
                                                    <option value="student">Student</option>
                                                    <option value="company">Company</option>
                                                </select>
                                            </td>
                                            <td className="px-6 py-4">
                                                <button
                                                    onClick={() => handleViewSkills(user.id)}
                                                    className="text-indigo-600 hover:text-indigo-800 text-sm"
                                                >
                                                    View Skills
                                                </button>
                                            </td>
                                            <td className="px-6 py-4">
                                                <button
                                                    onClick={() => handleDeleteUser(user.id)}
                                                    className="text-red-600 hover:text-red-800"
                                                >
                                                    <FaTrash />
                                                </button>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </div>
                )}

                {/* Courses Tab */}
                {activeTab === 'courses' && (
                    <div className="space-y-6">
                        {/* Create Course Form */}
                        <div className="bg-white rounded-xl shadow-lg p-6">
                            <h2 className="text-xl font-bold mb-4">Create New Course</h2>
                            <div className="space-y-4">
                                <input
                                    type="text"
                                    placeholder="Course Title"
                                    value={newCourse.title}
                                    onChange={(e) => setNewCourse({ ...newCourse, title: e.target.value })}
                                    className="w-full px-4 py-2 border rounded-lg"
                                />
                                <textarea
                                    placeholder="Course Description"
                                    value={newCourse.description}
                                    onChange={(e) => setNewCourse({ ...newCourse, description: e.target.value })}
                                    className="w-full px-4 py-2 border rounded-lg"
                                    rows="3"
                                />
                                <button
                                    onClick={handleCreateCourse}
                                    className="w-full bg-indigo-600 text-white py-2 rounded-lg hover:bg-indigo-700 font-semibold"
                                >
                                    Create Course (Auto-generates 10 modules)
                                </button>
                            </div>
                        </div>

                        {/* Existing Courses */}
                        <div className="bg-white rounded-xl shadow-lg overflow-hidden">
                            <div className="p-6">
                                <h2 className="text-xl font-bold mb-4">Existing Courses</h2>
                                <div className="space-y-3">
                                    {courses.map((course) => (
                                        <div key={course.id} className="border rounded-lg p-4">
                                            <div className="flex justify-between items-start">
                                                <div>
                                                    <h3 className="font-semibold text-lg">{course.title}</h3>
                                                    <p className="text-gray-600 text-sm mt-1">{course.description}</p>
                                                    <div className="flex gap-4 mt-2 text-sm text-gray-500">
                                                        <span>📚 {course.enrolled_count || 0} enrolled</span>
                                                        <span>✅ {course.completed_count || 0} completed</span>
                                                    </div>
                                                </div>
                                                <button
                                                    onClick={() => {/* Edit functionality */}}
                                                    className="text-gray-600 hover:text-gray-800"
                                                >
                                                    <FaEdit />
                                                </button>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        </div>
                    </div>
                )}

                {/* Skills Verification Modal */}
                {selectedUser && userSkills.length > 0 && (
                    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
                        <div className="bg-white rounded-xl shadow-2xl max-w-md w-full p-6">
                            <h3 className="text-xl font-bold mb-4">Verify Student Skills</h3>
                            <div className="space-y-3">
                                {userSkills.map((skill, idx) => (
                                    <div key={idx} className="flex justify-between items-center p-3 bg-gray-50 rounded">
                                        <div>
                                            <span className="font-medium">{skill.name}</span>
                                            <span className="text-sm text-gray-500 ml-2">({skill.level})</span>
                                        </div>
                                        <div className="flex gap-2">
                                            <button
                                                onClick={() => handleVerifySkill(skill.name, true)}
                                                className="p-1 text-green-600 hover:text-green-800"
                                            >
                                                <FaCheck />
                                            </button>
                                            <button
                                                onClick={() => handleVerifySkill(skill.name, false)}
                                                className="p-1 text-red-600 hover:text-red-800"
                                            >
                                                <FaTimes />
                                            </button>
                                        </div>
                                    </div>
                                ))}
                            </div>
                            <button
                                onClick={() => setSelectedUser(null)}
                                className="mt-4 w-full bg-gray-600 text-white py-2 rounded-lg hover:bg-gray-700"
                            >
                                Close
                            </button>
                        </div>
                    </div>
                )}
            </div>
        </Layout>
    );
};

export default AdminPanel;