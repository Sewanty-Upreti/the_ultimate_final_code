import React from 'react';
import { Link, useNavigate } from 'react-router-dom';

const Layout = ({ children, user }) => {
    const navigate = useNavigate();

    const handleLogout = () => {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        navigate('/login');
    };

    const getNavLinks = () => {
        switch (user?.role) {
            case 'student':
                return [
                    { to: '/dashboard', label: 'Dashboard' },
                    { to: '/profile', label: 'My Profile' },
                    { to: '/jobs', label: 'Find Jobs' },
                ];
            case 'company':
                return [
                    { to: '/dashboard', label: 'Dashboard' },
                    { to: '/jobs/company', label: 'My Jobs' },
                ];
            case 'admin':
                return [
                    { to: '/dashboard', label: 'Dashboard' },
                    { to: '/admin', label: 'Admin Panel' },
                ];
            default:
                return [];
        }
    };

    return (
        <div className="min-h-screen bg-gray-50">
            <nav className="bg-indigo-600 text-white shadow-lg">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="flex justify-between h-16">
                        <div className="flex items-center">
                            <Link to="/" className="text-xl font-bold">Leapfrog Connect</Link>
                            <div className="ml-10 flex space-x-4">
                                {getNavLinks().map((link) => (
                                    <Link
                                        key={link.to}
                                        to={link.to}
                                        className="px-3 py-2 rounded-md text-sm font-medium hover:bg-indigo-700"
                                    >
                                        {link.label}
                                    </Link>
                                ))}
                            </div>
                        </div>
                        <div className="flex items-center space-x-4">
                            <span className="text-sm">{user?.name}</span>
                            <button
                                onClick={handleLogout}
                                className="px-3 py-2 rounded-md text-sm font-medium bg-red-500 hover:bg-red-600"
                            >
                                Logout
                            </button>
                        </div>
                    </div>
                </div>
            </nav>
            <main className="max-w-7xl mx-auto py-6 sm:px-6 lg:px-8">
                {children}
            </main>
        </div>
    );
};

export default Layout;