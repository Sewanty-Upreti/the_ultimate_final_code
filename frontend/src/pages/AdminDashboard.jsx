import React, { useState, useEffect } from 'react';
import Layout from '../components/Layout';
import api from '../api';
import { FaUsers, FaBook, FaChartLine, FaBriefcase, FaCheckCircle, FaSpinner, FaTrash, FaEye } from 'react-icons/fa';

const AdminDashboard = () => {
    const [stats, setStats] = useState({
        totalStudents: 0,
        totalCompanies: 0,
        totalCourses: 0,
        totalEnrollments: 0,
        completedCourses: 0,
        totalJobs: 0,
        totalApplications: 0
    });
    const [courses, setCourses] = useState([]);
    const [users, setUsers] = useState([]);
    const [activeTab, setActiveTab] = useState('overview');
    const [loading, setLoading] = useState(true);
    const user = JSON.parse(localStorage.getItem('user') || '{}');

    useEffect(() => {
        fetchData();
    }, []);

    const fetchData = async () => {
        setLoading(true);
        try {
            const [statsRes, coursesRes, usersRes] = await Promise.all([
                api.get('/admin/stats'),
                api.get('/admin/courses'),
                api.get('/admin/users')
            ]);
            setStats(statsRes.data);
            setCourses(coursesRes.data || []);
            setUsers(usersRes.data || []);
        } catch (error) {
            console.error('Error:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleDeleteCourse = async (courseId) => {
        if (window.confirm('Are you sure you want to delete this course? All student progress will be lost.')) {
            try {
                await api.delete(`/admin/courses/${courseId}`);
                fetchData();
                alert('Course deleted successfully');
            } catch (error) {
                alert('Failed to delete course');
            }
        }
    };

    const handleDeleteUser = async (userId) => {
        if (window.confirm('Are you sure you want to delete this user?')) {
            try {
                await api.delete(`/admin/users/${userId}`);
                fetchData();
                alert('User deleted successfully');
            } catch (error) {
                alert('Failed to delete user');
            }
        }
    };

    const StatCard = ({ title, value, icon, color }) => (
        <div className={`bg-white rounded-xl shadow-lg p-6 border-l-4 border-${color}-500 hover:shadow-xl transition`}>
            <div className="flex items-center justify-between">
                <div>
                    <p className="text-gray-500 text-sm">{title}</p>
                    <p className="text-3xl font-bold text-gray-800">{value}</p>
                </div>
                <div className={`text-${color}-500 text-4xl`}>{icon}</div>
            </div>
        </div>
    );

    if (loading) {
        return (
            <Layout user={user}>
                <div className="flex justify-center items-center h-64">
                    <FaSpinner className="animate-spin text-4xl text-indigo-600" />
                    <span className="ml-3 text-gray-600">Loading dashboard...</span>
                </div>
            </Layout>
        );
    }

    return (
        <Layout user={user}>
            <div className="space-y-8">
                {/* Header */}
                <div className="bg-gradient-to-r from-purple-600 to-pink-600 rounded-2xl p-8 text-white">
                    <h1 className="text-3xl font-bold mb-2">Admin Dashboard</h1>
                    <p className="text-purple-100">Manage platform, monitor growth, and oversee operations</p>
                </div>

                {/* Tab Navigation */}
                <div className="flex gap-4 border-b">
                    <button
                        onClick={() => setActiveTab('overview')}
                        className={`px-6 py-2 font-semibold transition ${
                            activeTab === 'overview' 
                                ? 'text-indigo-600 border-b-2 border-indigo-600' 
                                : 'text-gray-500 hover:text-gray-700'
                        }`}
                    >
                        Overview
                    </button>
                    <button
                        onClick={() => setActiveTab('courses')}
                        className={`px-6 py-2 font-semibold transition ${
                            activeTab === 'courses' 
                                ? 'text-indigo-600 border-b-2 border-indigo-600' 
                                : 'text-gray-500 hover:text-gray-700'
                        }`}
                    >
                        Manage Courses
                    </button>
                    <button
                        onClick={() => setActiveTab('users')}
                        className={`px-6 py-2 font-semibold transition ${
                            activeTab === 'users' 
                                ? 'text-indigo-600 border-b-2 border-indigo-600' 
                                : 'text-gray-500 hover:text-gray-700'
                        }`}
                    >
                        Manage Users
                    </button>
                </div>

                {/* Overview Tab */}
                {activeTab === 'overview' && (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                        <StatCard title="Total Students" value={stats.totalStudents} icon={<FaUsers />} color="blue" />
                        <StatCard title="Total Companies" value={stats.totalCompanies} icon={<FaUsers />} color="green" />
                        <StatCard title="Total Courses" value={stats.totalCourses} icon={<FaBook />} color="purple" />
                        <StatCard title="Courses Completed" value={stats.completedCourses} icon={<FaCheckCircle />} color="green" />
                        <StatCard title="Total Enrollments" value={stats.totalEnrollments} icon={<FaChartLine />} color="orange" />
                        <StatCard title="Total Jobs" value={stats.totalJobs} icon={<FaBriefcase />} color="indigo" />
                        <StatCard title="Total Applications" value={stats.totalApplications} icon={<FaBriefcase />} color="pink" />
                    </div>
                )}

                {/* Courses Tab */}
                {activeTab === 'courses' && (
                    <div className="bg-white rounded-xl shadow-lg overflow-hidden">
                        <div className="p-6 border-b">
                            <h2 className="text-xl font-bold flex items-center gap-2">
                                <FaBook className="text-purple-600" /> All Courses
                            </h2>
                        </div>
                        <div className="overflow-x-auto">
                            <table className="min-w-full divide-y divide-gray-200">
                                <thead className="bg-gray-50">
                                    <tr>
                                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Course</th>
                                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Enrolled</th>
                                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Completed</th>
                                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Created</th>
                                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Actions</th>
                                    </tr>
                                </thead>
                                <tbody className="bg-white divide-y divide-gray-200">
                                    {courses.map(course => (
                                        <tr key={course.id} className="hover:bg-gray-50">
                                            <td className="px-6 py-4">
                                                <div className="font-medium text-gray-900">{course.title}</div>
                                                <div className="text-sm text-gray-500">{course.description?.substring(0, 60)}...</div>
                                            </td>
                                            <td className="px-6 py-4">{course.enrolled_count || 0}</td>
                                            <td className="px-6 py-4">{course.completed_count || 0}</td>
                                            <td className="px-6 py-4 text-sm text-gray-500">{new Date(course.created_at).toLocaleDateString()}</td>
                                            <td className="px-6 py-4">
                                                <button 
                                                    onClick={() => handleDeleteCourse(course.id)} 
                                                    className="text-red-600 hover:text-red-800 flex items-center gap-1"
                                                >
                                                    <FaTrash /> Delete
                                                </button>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </div>
                )}

                {/* Users Tab */}
                {activeTab === 'users' && (
                    <div className="bg-white rounded-xl shadow-lg overflow-hidden">
                        <div className="p-6 border-b">
                            <h2 className="text-xl font-bold flex items-center gap-2">
                                <FaUsers className="text-purple-600" /> All Users
                            </h2>
                        </div>
                        <div className="overflow-x-auto">
                            <table className="min-w-full divide-y divide-gray-200">
                                <thead className="bg-gray-50">
                                    <tr>
                                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Name</th>
                                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Email</th>
                                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Role</th>
                                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Joined</th>
                                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Actions</th>
                                    </tr>
                                </thead>
                                <tbody className="bg-white divide-y divide-gray-200">
                                    {users.map(userItem => (
                                        <tr key={userItem.id} className="hover:bg-gray-50">
                                            <td className="px-6 py-4 font-medium text-gray-900">{userItem.name}</td>
                                            <td className="px-6 py-4 text-gray-600">{userItem.email}</td>
                                            <td className="px-6 py-4">
                                                <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                                                    userItem.role === 'student' ? 'bg-blue-100 text-blue-800' : 'bg-green-100 text-green-800'
                                                }`}>
                                                    {userItem.role}
                                                </span>
                                            </td>
                                            <td className="px-6 py-4 text-sm text-gray-500">{new Date(userItem.created_at).toLocaleDateString()}</td>
                                            <td className="px-6 py-4">
                                                <button 
                                                    onClick={() => handleDeleteUser(userItem.id)} 
                                                    className="text-red-600 hover:text-red-800 flex items-center gap-1"
                                                >
                                                    <FaTrash /> Delete
                                                </button>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </div>
                )}
            </div>
        </Layout>
    );
};

export default AdminDashboard;