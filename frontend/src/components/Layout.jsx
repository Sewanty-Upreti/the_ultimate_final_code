import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { FaHeart, FaBriefcase, FaChartLine, FaSignOutAlt, FaBuilding, FaShieldAlt, FaUserGraduate, FaUser } from 'react-icons/fa';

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
            <nav className="bg-indigo-600 text-white shadow-lg sticky top-0 z-50">
                <div className="max-w-7xl mx-auto px-4">
                    <div className="flex justify-between h-16">
                        <div className="flex items-center space-x-8">
                            <Link to="/" className="text-xl font-bold">Leapfrog Connect</Link>
                            <div className="flex space-x-6">
                                {getNavLinks().map(link => (
                                    <Link key={link.to} to={link.to} className="flex items-center hover:text-indigo-200 transition">
                                        {link.icon}{link.label}
                                    </Link>
                                ))}
                            </div>
                        </div>
                        <div className="flex items-center relative">
                            <button onClick={() => setShowDropdown(!showDropdown)} className="focus:outline-none">
                                <div className="w-9 h-9 rounded-full bg-indigo-500 flex items-center justify-center font-bold hover:bg-indigo-400 transition">
                                    {getInitial()}
                                </div>
                            </button>
                            {showDropdown && (
                                <div className="absolute right-0 top-12 w-48 bg-white rounded-lg shadow-xl py-2 z-50">
                                    <div className="px-4 py-2 text-gray-700 border-b">
                                        <div className="font-semibold">{user?.name}</div>
                                        <div className="text-sm text-gray-500 capitalize">{user?.role}</div>
                                    </div>
                                    <Link 
                                        to="/profile" 
                                        className="block px-4 py-2 text-gray-700 hover:bg-gray-100"
                                        onClick={() => setShowDropdown(false)}
                                    >
                                        <FaUser className="inline mr-2" /> My Profile
                                    </Link>
                                    <button onClick={handleLogout} className="w-full text-left px-4 py-2 text-red-600 hover:bg-gray-100">
                                        <FaSignOutAlt className="inline mr-2" /> Logout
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