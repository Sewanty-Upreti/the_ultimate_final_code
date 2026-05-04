import React from 'react';
import { useNavigate } from 'react-router-dom';
import { FaUserGraduate, FaBuilding, FaShieldAlt } from 'react-icons/fa';

const LandingPage = () => {
    const navigate = useNavigate();

    const handleRoleSelect = (role) => {
        navigate('/login', { state: { selectedRole: role } });
    };

    return (
        <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-white to-purple-50">
            <div className="text-center py-16 px-4">
                <h1 className="text-5xl font-bold text-gray-900 mb-4">Leapfrog Connect</h1>
                <p className="text-xl text-gray-600 max-w-2xl mx-auto">
                    Bridge the gap between learning and earning. Complete courses, build skills, and land your dream job.
                </p>
            </div>

            <div className="max-w-6xl mx-auto px-4 py-12">
                <h2 className="text-3xl font-bold text-center mb-12">Choose Your Role</h2>
                <div className="grid md:grid-cols-3 gap-8">
                    {/* Student Card */}
                    <div onClick={() => handleRoleSelect('student')} className="bg-white rounded-2xl shadow-xl p-8 text-center cursor-pointer transform transition-all hover:scale-105 hover:shadow-2xl">
                        <div className="bg-blue-100 w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-4">
                            <FaUserGraduate className="text-4xl text-blue-600" />
                        </div>
                        <h3 className="text-2xl font-bold mb-2">Student</h3>
                        <p className="text-gray-600">Learn new skills, track your progress, and apply for jobs.</p>
                        <div className="mt-6"><span className="text-blue-600 font-semibold">Continue as Student ?</span></div>
                    </div>

                    {/* Company Card */}
                    <div onClick={() => handleRoleSelect('company')} className="bg-white rounded-2xl shadow-xl p-8 text-center cursor-pointer transform transition-all hover:scale-105 hover:shadow-2xl">
                        <div className="bg-green-100 w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-4">
                            <FaBuilding className="text-4xl text-green-600" />
                        </div>
                        <h3 className="text-2xl font-bold mb-2">Company</h3>
                        <p className="text-gray-600">Post jobs, find skilled candidates, and manage your hiring pipeline.</p>
                        <div className="mt-6"><span className="text-green-600 font-semibold">Continue as Company ?</span></div>
                    </div>

                    {/* Admin Card */}
                    <div onClick={() => handleRoleSelect('admin')} className="bg-white rounded-2xl shadow-xl p-8 text-center cursor-pointer transform transition-all hover:scale-105 hover:shadow-2xl">
                        <div className="bg-purple-100 w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-4">
                            <FaShieldAlt className="text-4xl text-purple-600" />
                        </div>
                        <h3 className="text-2xl font-bold mb-2">Admin</h3>
                        <p className="text-gray-600">Manage users, courses, and oversee the entire platform.</p>
                        <div className="mt-6"><span className="text-purple-600 font-semibold">Admin Login ?</span></div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default LandingPage;
