import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { FaHeart, FaBriefcase, FaChartLine, FaSignOutAlt, FaBuilding, FaShieldAlt, FaUser } from 'react-icons/fa';

const Layout = ({ children, user }) => {
    const [showDropdown, setShowDropdown] = useState(false);
    const navigate = useNavigate();

    const handleLogout = () => {
        localStorage.clear();
        navigate('/');
    };

    const getInitial = () => user?.name?.charAt(0).toUpperCase() || 'U';

    const getNavLinks = () => {
        if (user?.role === 'student') {
            return [
                { to: '/student/dashboard', label: 'Dashboard', icon: <FaChartLine className="mr-2" /> },
                { to: '/jobs', label: 'Find Jobs', icon: <FaBriefcase className="mr-2" /> },
                { to: '/favourites', label: 'Favourites', icon: <FaHeart className="mr-2" /> },
                { to: '/profile', label: 'My Profile', icon: <FaUser className="mr-2" /> }
            ];
        } else if (user?.role === 'company') {
            return [
                { to: '/company/dashboard', label: 'Dashboard', icon: <FaBuilding className="mr-2" /> }
            ];
        } else if (user?.role === 'admin') {
            return [
                { to: '/admin/dashboard', label: 'Dashboard', icon: <FaShieldAlt className="mr-2" /> }
            ];
        }
        return [];
    };

    return (
        <div className="min-h-screen bg-gray-50">
            <nav className="bg-white border-b border-gray-100 shadow-sm sticky top-0 z-50">
                <div className="max-w-7xl mx-auto px-4">
                    <div className="flex justify-between h-16">
                        <div className="flex items-center space-x-8">
                            {/* Logo — non-clickable, acts as brand identity only */}
                            <span className="text-xl font-bold text-indigo-600 select-none cursor-default">
                                Leapfrog Connect
                            </span>
                            <div className="flex space-x-1">
                                {getNavLinks().map(link => (
                                    <Link
                                        key={link.to}
                                        to={link.to}
                                        className="flex items-center px-3 py-2 rounded-lg text-sm font-medium text-gray-600 hover:text-indigo-600 hover:bg-indigo-50 transition"
                                    >
                                        {link.icon}{link.label}
                                    </Link>
                                ))}
                            </div>
                        </div>
                        <div className="flex items-center relative">
                            <button
                                onClick={() => setShowDropdown(!showDropdown)}
                                className="focus:outline-none"
                            >
                                <div className="w-9 h-9 rounded-full bg-indigo-600 flex items-center justify-center font-bold text-white hover:bg-indigo-700 transition text-sm">
                                    {getInitial()}
                                </div>
                            </button>
                            {showDropdown && (
                                <div className="absolute right-0 top-12 w-52 bg-white rounded-xl shadow-lg border border-gray-100 py-1 z-50">
                                    <div className="px-4 py-3 border-b border-gray-100">
                                        <div className="font-semibold text-gray-800 text-sm">{user?.name}</div>
                                        <div className="text-xs text-gray-400 capitalize mt-0.5">{user?.role}</div>
                                    </div>
                                    {/* My Profile — only for students */}
                                    {user?.role === 'student' && (
                                        <Link
                                            to="/profile"
                                            className="flex items-center px-4 py-2 text-sm text-gray-700 hover:bg-gray-50"
                                            onClick={() => setShowDropdown(false)}
                                        >
                                            <FaUser className="mr-2 text-gray-400" /> My Profile
                                        </Link>
                                    )}
                                    {/* Company — link to their own dashboard */}
                                    {user?.role === 'company' && (
                                        <Link
                                            to="/company/dashboard"
                                            className="flex items-center px-4 py-2 text-sm text-gray-700 hover:bg-gray-50"
                                            onClick={() => setShowDropdown(false)}
                                        >
                                            <FaBuilding className="mr-2 text-gray-400" /> Company Profile
                                        </Link>
                                    )}
                                    <button
                                        onClick={handleLogout}
                                        className="w-full text-left flex items-center px-4 py-2 text-sm text-red-500 hover:bg-red-50"
                                    >
                                        <FaSignOutAlt className="mr-2" /> Sign Out
                                    </button>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </nav>
            <main className="max-w-7xl mx-auto px-4 py-6">{children}</main>
        </div>
    );
};

export default Layout;