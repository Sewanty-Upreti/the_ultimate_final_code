import React, { useState, useEffect } from 'react';
import Layout from '../components/Layout';
import api from '../api';
import { FaUsers, FaBook, FaChartLine, FaBriefcase, FaCheckCircle, FaSpinner, FaTrash, FaPlus } from 'react-icons/fa';
import {
    PieChart, Pie, Cell, BarChart, Bar, XAxis, YAxis, Tooltip, Legend,
    ResponsiveContainer, CartesianGrid
} from 'recharts';

const COLORS = ['#6366f1', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#06b6d4'];

const AdminDashboard = () => {
    const [stats, setStats] = useState({});
    const [courses, setCourses] = useState([]);
    const [users, setUsers] = useState([]);
    const [activeTab, setActiveTab] = useState('overview');
    const [loading, setLoading] = useState(true);
    const [newCourse, setNewCourse] = useState({ title: '', description: '' });
    const [showCreateForm, setShowCreateForm] = useState(false);
    const user = JSON.parse(localStorage.getItem('user') || '{}');

    useEffect(() => { fetchData(); }, []);

    const fetchData = async () => {
        setLoading(true);
        try {
            const [statsRes, coursesRes, usersRes] = await Promise.all([
                api.get('/admin/stats'),
                api.get('/admin/courses'),
                api.get('/admin/users')
            ]);
            setStats(statsRes.data || {});
            setCourses(coursesRes.data || []);
            setUsers(usersRes.data || []);
        } catch (error) {
            console.error('Error:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleCreateCourse = async () => {
        if (!newCourse.title.trim()) { alert('Please enter a course title'); return; }
        try {
            await api.post('/admin/courses', newCourse);
            setNewCourse({ title: '', description: '' });
            setShowCreateForm(false);
            fetchData();
            alert('Course created with 10 modules!');
        } catch (error) { alert('Failed to create course'); }
    };

    const handleDeleteCourse = async (courseId) => {
        if (window.confirm('Are you sure? All student progress will be lost.')) {
            try {
                await api.delete(`/admin/courses/${courseId}`);
                fetchData();
            } catch (error) { alert('Failed to delete course'); }
        }
    };

    const handleDeleteUser = async (userId) => {
        if (window.confirm('Are you sure you want to delete this user?')) {
            try {
                await api.delete(`/admin/users/${userId}`);
                fetchData();
            } catch (error) { alert('Failed to delete user'); }
        }
    };

    // Chart data derived from stats
    const userPieData = [
        { name: 'Students', value: parseInt(stats.total_students) || 0 },
        { name: 'Companies', value: parseInt(stats.total_companies) || 0 },
    ].filter(d => d.value > 0);

    const courseBarData = courses.slice(0, 8).map(c => ({
        name: c.title?.length > 18 ? c.title.substring(0, 18) + '…' : c.title,
        Enrolled: parseInt(c.enrolled_count) || 0,
        Completed: parseInt(c.completed_count) || 0,
    }));

    const platformBarData = [
        { name: 'Courses', value: parseInt(stats.total_courses) || 0 },
        { name: 'Enrollments', value: parseInt(stats.total_enrollments) || 0 },
        { name: 'Completions', value: parseInt(stats.completed_courses) || 0 },
        { name: 'Jobs', value: parseInt(stats.total_jobs) || 0 },
        { name: 'Applications', value: parseInt(stats.total_applications) || 0 },
    ];

    const StatCard = ({ title, value, icon, color }) => (
        <div className={`bg-white rounded-xl shadow-sm border border-gray-100 p-5 border-l-4 border-l-${color}-500`}>
            <div className="flex items-center justify-between">
                <div>
                    <p className="text-gray-400 text-xs font-medium uppercase tracking-wide">{title}</p>
                    <p className="text-3xl font-bold text-gray-800 mt-1">{value || 0}</p>
                </div>
                <div className={`text-${color}-400 text-3xl`}>{icon}</div>
            </div>
        </div>
    );

    if (loading) {
        return (
            <Layout user={user}>
                <div className="flex justify-center items-center h-64">
                    <FaSpinner className="animate-spin text-3xl text-indigo-600" />
                    <span className="ml-3 text-gray-400">Loading dashboard...</span>
                </div>
            </Layout>
        );
    }

    return (
        <Layout user={user}>
            <div className="space-y-7">
                <div className="bg-gradient-to-r from-purple-600 to-pink-600 rounded-2xl p-7 text-white">
                    <h1 className="text-2xl font-bold mb-1">Admin Dashboard</h1>
                    <p className="text-purple-100 text-sm">Manage the platform, monitor growth, and oversee operations</p>
                </div>

                <div className="flex gap-1 border-b border-gray-200">
                    {[['overview', 'Overview'], ['analytics', 'Analytics'], ['courses', 'Manage Courses'], ['users', 'Manage Users']].map(([tab, label]) => (
                        <button key={tab} onClick={() => setActiveTab(tab)}
                            className={`px-5 py-2.5 text-sm font-medium transition border-b-2 ${activeTab === tab ? 'text-indigo-600 border-indigo-600' : 'text-gray-500 border-transparent hover:text-gray-700'}`}>
                            {label}
                        </button>
                    ))}
                </div>

                {activeTab === 'overview' && (
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                        <StatCard title="Total Students" value={stats.total_students} icon={<FaUsers />} color="blue" />
                        <StatCard title="Total Companies" value={stats.total_companies} icon={<FaBuilding />} color="green" />
                        <StatCard title="Total Courses" value={stats.total_courses} icon={<FaBook />} color="purple" />
                        <StatCard title="Courses Completed" value={stats.completed_courses} icon={<FaCheckCircle />} color="green" />
                        <StatCard title="Total Enrollments" value={stats.total_enrollments} icon={<FaChartLine />} color="orange" />
                        <StatCard title="Total Jobs" value={stats.total_jobs} icon={<FaBriefcase />} color="indigo" />
                        <StatCard title="Total Applications" value={stats.total_applications} icon={<FaBriefcase />} color="pink" />
                    </div>
                )}

                {activeTab === 'analytics' && (
                    <div className="space-y-6">
                        {/* Users Breakdown Pie */}
                        <div className="grid md:grid-cols-2 gap-6">
                            <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-5">
                                <h3 className="text-base font-bold text-gray-800 mb-4">User Distribution</h3>
                                {userPieData.length > 0 ? (
                                    <ResponsiveContainer width="100%" height={240}>
                                        <PieChart>
                                            <Pie data={userPieData} cx="50%" cy="50%" outerRadius={90} dataKey="value" label={({ name, value }) => `${name}: ${value}`}>
                                                {userPieData.map((entry, index) => (
                                                    <Cell key={index} fill={COLORS[index % COLORS.length]} />
                                                ))}
                                            </Pie>
                                            <Tooltip />
                                            <Legend />
                                        </PieChart>
                                    </ResponsiveContainer>
                                ) : (
                                    <div className="text-center text-gray-400 text-sm py-10">No user data yet</div>
                                )}
                            </div>

                            {/* Platform Overview Bar */}
                            <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-5">
                                <h3 className="text-base font-bold text-gray-800 mb-4">Platform Overview</h3>
                                <ResponsiveContainer width="100%" height={240}>
                                    <BarChart data={platformBarData} margin={{ top: 5, right: 10, left: -20, bottom: 5 }}>
                                        <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                                        <XAxis dataKey="name" tick={{ fontSize: 11 }} />
                                        <YAxis tick={{ fontSize: 11 }} />
                                        <Tooltip />
                                        <Bar dataKey="value" radius={[4, 4, 0, 0]}>
                                            {platformBarData.map((entry, index) => (
                                                <Cell key={index} fill={COLORS[index % COLORS.length]} />
                                            ))}
                                        </Bar>
                                    </BarChart>
                                </ResponsiveContainer>
                            </div>
                        </div>

                        {/* Course Engagement Bar */}
                        {courseBarData.length > 0 && (
                            <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-5">
                                <h3 className="text-base font-bold text-gray-800 mb-4">Course Enrollment vs Completion</h3>
                                <ResponsiveContainer width="100%" height={260}>
                                    <BarChart data={courseBarData} margin={{ top: 5, right: 20, left: -10, bottom: 40 }}>
                                        <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                                        <XAxis dataKey="name" tick={{ fontSize: 10 }} angle={-25} textAnchor="end" />
                                        <YAxis tick={{ fontSize: 11 }} />
                                        <Tooltip />
                                        <Legend />
                                        <Bar dataKey="Enrolled" fill="#6366f1" radius={[3, 3, 0, 0]} />
                                        <Bar dataKey="Completed" fill="#10b981" radius={[3, 3, 0, 0]} />
                                    </BarChart>
                                </ResponsiveContainer>
                            </div>
                        )}

                        {/* Summary Cards */}
                        <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                            <div className="bg-indigo-50 border border-indigo-100 rounded-xl p-4 text-center">
                                <div className="text-2xl font-bold text-indigo-600">{stats.total_students || 0}</div>
                                <div className="text-xs text-indigo-500 mt-1">Registered Students</div>
                            </div>
                            <div className="bg-emerald-50 border border-emerald-100 rounded-xl p-4 text-center">
                                <div className="text-2xl font-bold text-emerald-600">{stats.completed_courses || 0}</div>
                                <div className="text-xs text-emerald-500 mt-1">Course Completions</div>
                            </div>
                            <div className="bg-amber-50 border border-amber-100 rounded-xl p-4 text-center">
                                <div className="text-2xl font-bold text-amber-600">{stats.total_applications || 0}</div>
                                <div className="text-xs text-amber-500 mt-1">Job Applications</div>
                            </div>
                        </div>
                    </div>
                )}

                {activeTab === 'courses' && (
                    <div className="space-y-4">
                        <div className="flex justify-between items-center">
                            <h2 className="text-lg font-bold text-gray-800">All Courses ({courses.length})</h2>
                            <button onClick={() => setShowCreateForm(!showCreateForm)}
                                className="flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white rounded-xl text-sm hover:bg-indigo-700 transition">
                                <FaPlus /> Add Course
                            </button>
                        </div>
                        {showCreateForm && (
                            <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-5 space-y-3">
                                <h3 className="font-bold text-gray-800">Create New Course</h3>
                                <input type="text" placeholder="Course Title" value={newCourse.title}
                                    onChange={(e) => setNewCourse({ ...newCourse, title: e.target.value })}
                                    className="w-full px-3 py-2 border border-gray-200 rounded-xl text-sm focus:ring-2 focus:ring-indigo-400 focus:outline-none" />
                                <textarea placeholder="Course Description" value={newCourse.description}
                                    onChange={(e) => setNewCourse({ ...newCourse, description: e.target.value })}
                                    rows={3} className="w-full px-3 py-2 border border-gray-200 rounded-xl text-sm focus:ring-2 focus:ring-indigo-400 focus:outline-none" />
                                <div className="flex gap-2">
                                    <button onClick={handleCreateCourse} className="px-4 py-2 bg-green-600 text-white rounded-xl text-sm hover:bg-green-700">Create Course</button>
                                    <button onClick={() => setShowCreateForm(false)} className="px-4 py-2 bg-gray-100 rounded-xl text-sm hover:bg-gray-200">Cancel</button>
                                </div>
                            </div>
                        )}
                        <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
                            <table className="min-w-full divide-y divide-gray-100">
                                <thead className="bg-gray-50">
                                    <tr>
                                        {['Course', 'Enrolled', 'Completed', 'Created', 'Actions'].map(h => (
                                            <th key={h} className="px-5 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wide">{h}</th>
                                        ))}
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-gray-50">
                                    {courses.map(course => (
                                        <tr key={course.id} className="hover:bg-gray-50">
                                            <td className="px-5 py-4">
                                                <div className="font-medium text-gray-800 text-sm">{course.title}</div>
                                                <div className="text-xs text-gray-400">{course.description?.substring(0, 55)}...</div>
                                            </td>
                                            <td className="px-5 py-4 text-sm text-gray-600">{course.enrolled_count || 0}</td>
                                            <td className="px-5 py-4 text-sm text-gray-600">{course.completed_count || 0}</td>
                                            <td className="px-5 py-4 text-xs text-gray-400">{new Date(course.created_at).toLocaleDateString()}</td>
                                            <td className="px-5 py-4">
                                                <button onClick={() => handleDeleteCourse(course.id)} className="text-red-500 hover:text-red-700 flex items-center gap-1 text-xs">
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

                {activeTab === 'users' && (
                    <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
                        <div className="p-5 border-b border-gray-100">
                            <h2 className="text-lg font-bold text-gray-800">All Users ({users.length})</h2>
                        </div>
                        <table className="min-w-full divide-y divide-gray-100">
                            <thead className="bg-gray-50">
                                <tr>
                                    {['Name', 'Email', 'Role', 'Joined', 'Actions'].map(h => (
                                        <th key={h} className="px-5 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wide">{h}</th>
                                    ))}
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-50">
                                {users.map(u => (
                                    <tr key={u.id} className="hover:bg-gray-50">
                                        <td className="px-5 py-4 font-medium text-gray-800 text-sm">{u.name}</td>
                                        <td className="px-5 py-4 text-sm text-gray-500">{u.email}</td>
                                        <td className="px-5 py-4">
                                            <span className={`px-2.5 py-1 rounded-full text-xs font-medium ${u.role === 'student' ? 'bg-blue-50 text-blue-700' : 'bg-green-50 text-green-700'}`}>
                                                {u.role}
                                            </span>
                                        </td>
                                        <td className="px-5 py-4 text-xs text-gray-400">{new Date(u.created_at).toLocaleDateString()}</td>
                                        <td className="px-5 py-4">
                                            <button onClick={() => handleDeleteUser(u.id)} className="text-red-500 hover:text-red-700 flex items-center gap-1 text-xs">
                                                <FaTrash /> Delete
                                            </button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>
        </Layout>
    );
};

// Fix missing FaBuilding import used in StatCard
const FaBuilding = ({ className }) => (
    <svg className={className} fill="currentColor" viewBox="0 0 20 20" xmlns="http://www.w3.org/2000/svg">
        <path fillRule="evenodd" d="M4 4a2 2 0 012-2h8a2 2 0 012 2v12a1 1 0 110 2h-3a1 1 0 01-1-1v-2a1 1 0 00-1-1H9a1 1 0 00-1 1v2a1 1 0 01-1 1H4a1 1 0 110-2V4zm3 1h2v2H7V5zm2 4H7v2h2V9zm2-4h2v2h-2V5zm2 4h-2v2h2V9z" clipRule="evenodd" />
    </svg>
);

export default AdminDashboard;