import React from 'react';
import { useNavigate } from 'react-router-dom';
import { FaUserGraduate, FaBuilding } from 'react-icons/fa';

const LandingPage = () => {
    const navigate = useNavigate();

    const handleRoleSelect = (role) => {
        navigate('/login', { state: { selectedRole: role } });
    };

    return (
        <div className="min-h-screen bg-gray-50 flex flex-col">
            <div className="text-center py-16 px-4">
                <h1 className="text-5xl font-bold text-gray-900 mb-4 tracking-tight">Leapfrog Connect</h1>
                <p className="text-lg text-gray-500 max-w-xl mx-auto">
                    Bridge the gap between learning and earning. Complete courses, build skills, and land your dream job.
                </p>
            </div>

            <div className="max-w-3xl mx-auto px-4 py-8 flex-1">
                <h2 className="text-xl font-semibold text-center text-gray-600 mb-10">How would you like to continue?</h2>
                <div className="grid md:grid-cols-2 gap-6">
                    {/* Student Card */}
                    <div
                        onClick={() => handleRoleSelect('student')}
                        className="bg-white rounded-2xl border border-gray-100 shadow-sm p-8 text-center cursor-pointer transition-all hover:shadow-md hover:-translate-y-1"
                    >
                        <div className="bg-indigo-50 w-16 h-16 rounded-2xl flex items-center justify-center mx-auto mb-5">
                            <FaUserGraduate className="text-3xl text-indigo-600" />
                        </div>
                        <h3 className="text-xl font-bold text-gray-900 mb-2">Student</h3>
                        <p className="text-gray-500 text-sm leading-relaxed">Learn new skills, track your progress, and apply for jobs.</p>
                        <div className="mt-6">
                            <span className="inline-block px-4 py-2 bg-indigo-600 text-white text-sm font-medium rounded-xl">
                                Continue as Student →
                            </span>
                        </div>
                    </div>

                    {/* Company Card */}
                    <div
                        onClick={() => handleRoleSelect('company')}
                        className="bg-white rounded-2xl border border-gray-100 shadow-sm p-8 text-center cursor-pointer transition-all hover:shadow-md hover:-translate-y-1"
                    >
                        <div className="bg-emerald-50 w-16 h-16 rounded-2xl flex items-center justify-center mx-auto mb-5">
                            <FaBuilding className="text-3xl text-emerald-600" />
                        </div>
                        <h3 className="text-xl font-bold text-gray-900 mb-2">Company</h3>
                        <p className="text-gray-500 text-sm leading-relaxed">Post jobs, find skilled candidates, and manage your hiring pipeline.</p>
                        <div className="mt-6">
                            <span className="inline-block px-4 py-2 bg-emerald-600 text-white text-sm font-medium rounded-xl">
                                Continue as Company →
                            </span>
                        </div>
                    </div>
                </div>
            </div>

            {/* Discreet admin access at the very bottom */}
            <div className="text-center py-6">
                <button
                    onClick={() => handleRoleSelect('admin')}
                    className="text-xs text-gray-300 hover:text-gray-400 transition"
                >
                    Admin access
                </button>
            </div>
        </div>
    );
};

export default LandingPage;