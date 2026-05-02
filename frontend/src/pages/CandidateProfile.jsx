import React, { useState, useEffect } from 'react';
import Layout from '../components/Layout';
import api from '../api';

const CandidateProfile = () => {
    const [profile, setProfile] = useState(null);
    const [skills, setSkills] = useState([]);
    const [newSkill, setNewSkill] = useState('');
    const user = JSON.parse(localStorage.getItem('user') || '{}');

    useEffect(() => {
        fetchProfile();
    }, []);

    const fetchProfile = async () => {
        try {
            const response = await api.get('/candidates/profile');
            setProfile(response.data);
            setSkills(response.data.skills || []);
        } catch (error) {
            console.error('Error fetching profile:', error);
        }
    };

    const handleAddSkill = () => {
        if (newSkill.trim()) {
            const updatedSkills = [...skills, { 
                name: newSkill.trim(), 
                level: 'intermediate', 
                added_date: new Date(),
                verified: false,
                certificate_pending: true
            }];
            setSkills(updatedSkills);
            setNewSkill('');
        }
    };

    const handleRemoveSkill = (index) => {
        setSkills(skills.filter((_, i) => i !== index));
    };

    const handleSaveProfile = async () => {
        try {
            await api.put('/candidates/skills', { skills });
            alert('Profile updated successfully!');
            fetchProfile();
        } catch (error) {
            alert('Failed to update profile');
        }
    };

    return (
        <Layout user={user}>
            <div className="max-w-4xl mx-auto space-y-6">
                {/* Profile Header */}
                <div className="bg-gradient-to-r from-indigo-600 to-indigo-800 text-white rounded-lg shadow-lg p-6">
                    <h1 className="text-2xl font-bold">My Profile</h1>
                    <p className="text-indigo-200">{profile?.email}</p>
                </div>
                
                <div className="bg-white rounded-lg shadow-lg p-6">
                    <h2 className="text-xl font-semibold mb-4">Skills & Certifications</h2>
                    
                    {/* Skills List with Verification Status */}
                    <div className="mb-4">
                        <h3 className="font-medium mb-2">Your Skills</h3>
                        <div className="space-y-2">
                            {skills.length === 0 ? (
                                <p className="text-gray-500 text-sm">No skills added yet. Complete courses or add manually!</p>
                            ) : (
                                skills.map((skill, idx) => (
                                    <div key={idx} className="flex justify-between items-center p-3 bg-gray-50 rounded">
                                        <div>
                                            <span className="font-medium">{skill.name}</span>
                                            {skill.completed_date && (
                                                <div className="text-xs text-gray-500">
                                                    Completed: {new Date(skill.completed_date).toLocaleDateString()}
                                                </div>
                                            )}
                                        </div>
                                        <div className="flex items-center gap-2">
                                            {skill.verified ? (
                                                <span className="px-2 py-1 bg-green-100 text-green-800 rounded-full text-xs">
                                                    ✓ Verified
                                                </span>
                                            ) : skill.certificate_pending ? (
                                                <span className="px-2 py-1 bg-yellow-100 text-yellow-800 rounded-full text-xs">
                                                    ⏳ Pending Verification
                                                </span>
                                            ) : (
                                                <span className="px-2 py-1 bg-gray-100 text-gray-600 rounded-full text-xs">
                                                    Manual Entry
                                                </span>
                                            )}
                                            <button 
                                                onClick={() => handleRemoveSkill(idx)}
                                                className="text-red-500 hover:text-red-700"
                                            >
                                                ×
                                            </button>
                                        </div>
                                    </div>
                                ))
                            )}
                        </div>
                    </div>

                    {/* Add New Skill */}
                    <div className="border-t pt-4">
                        <h3 className="font-medium mb-2">Add Manual Skill</h3>
                        <div className="flex gap-2">
                            <input
                                type="text"
                                value={newSkill}
                                onChange={(e) => setNewSkill(e.target.value)}
                                placeholder="Add a skill (e.g., JavaScript, Python)"
                                className="flex-1 px-3 py-2 border rounded-md"
                            />
                            <button 
                                onClick={handleAddSkill} 
                                className="px-4 py-2 bg-gray-600 text-white rounded-md hover:bg-gray-700"
                            >
                                Add
                            </button>
                        </div>
                        <p className="text-xs text-gray-500 mt-2">
                            Note: Skills from completed courses will appear automatically and require admin verification.
                        </p>
                    </div>

                    {/* Save Button */}
                    <div className="mt-6">
                        <button
                            onClick={handleSaveProfile}
                            className="w-full bg-indigo-600 text-white py-2 rounded-md hover:bg-indigo-700"
                        >
                            Save Profile
                        </button>
                    </div>
                </div>

                {/* Certifications Section */}
                <div className="bg-white rounded-lg shadow-lg p-6">
                    <h2 className="text-xl font-semibold mb-4">🎓 Earned Certifications</h2>
                    {skills.filter(s => s.verified).length === 0 ? (
                        <p className="text-gray-500 text-center py-4">
                            Complete courses and get them verified to receive certificates!
                        </p>
                    ) : (
                        <div className="space-y-3">
                            {skills.filter(s => s.verified).map((skill, idx) => (
                                <div key={idx} className="flex justify-between items-center p-3 border rounded">
                                    <div>
                                        <div className="font-medium">{skill.name}</div>
                                        <div className="text-xs text-gray-500">
                                            Verified on: {skill.completed_date ? new Date(skill.completed_date).toLocaleDateString() : 'N/A'}
                                        </div>
                                    </div>
                                    <button className="px-3 py-1 bg-indigo-600 text-white rounded text-sm hover:bg-indigo-700">
                                        Download Certificate
                                    </button>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </div>
        </Layout>
    );
};

export default CandidateProfile;
