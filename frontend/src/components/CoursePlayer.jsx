import React, { useState, useEffect, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import Layout from '../components/Layout';
import api from '../api';
import { FaArrowLeft, FaArrowRight, FaCheckCircle, FaSpinner } from 'react-icons/fa';

const CoursePlayer = () => {
    const { courseId } = useParams();
    const navigate = useNavigate();
    const [course, setCourse] = useState(null);
    const [currentModuleIndex, setCurrentModuleIndex] = useState(0);
    const [progress, setProgress] = useState(0);
    const [loading, setLoading] = useState(true);
    const [justCompleted, setJustCompleted] = useState(false);
    const user = JSON.parse(localStorage.getItem('user') || '{}');

    const fetchCourse = useCallback(async () => {
        try {
            const response = await api.get(`/courses/${courseId}`);
            setCourse(response.data);
        } catch (error) {
            console.error('Error:', error);
        }
    }, [courseId]);

    const fetchEnrollment = useCallback(async () => {
        try {
            const response = await api.get('/courses/my/enrolled');
            const enrollment = response.data.find(e => e.id === parseInt(courseId));
            if (enrollment) {
                setProgress(enrollment.progress_percentage);
                if (enrollment.last_module) {
                    setCurrentModuleIndex(enrollment.last_module);
                }
                if (enrollment.completion_status === 'completed') {
                    setJustCompleted(true);
                }
            }
        } catch (error) {
            console.error('Error:', error);
        } finally {
            setLoading(false);
        }
    }, [courseId]);

    useEffect(() => {
        fetchCourse();
        fetchEnrollment();
    }, [fetchCourse, fetchEnrollment]);

    const updateProgress = async (moduleId, newProgress) => {
        try {
            const response = await api.put('/courses/progress', { 
                courseId: parseInt(courseId), 
                moduleId, 
                progress: newProgress 
            });
            setProgress(newProgress);
            
            if (response.data.completed) {
                setJustCompleted(true);
                alert('Congratulations! You have completed the course! Certificate has been generated and skill has been added to your profile.');
            }
        } catch (error) {
            console.error('Error updating progress:', error);
        }
    };

    const handleNext = async () => {
        const modulesCount = course?.modules?.length || 10;
        
        if (currentModuleIndex < modulesCount - 1) {
            const newIndex = currentModuleIndex + 1;
            setCurrentModuleIndex(newIndex);
            const newProgress = Math.floor((newIndex + 1) / modulesCount * 100);
            await updateProgress(course?.modules[newIndex]?.id || newIndex, newProgress);
        } else if (currentModuleIndex === modulesCount - 1 && progress < 100) {
            await updateProgress(course?.modules[currentModuleIndex]?.id || currentModuleIndex, 100);
        }
    };

    const handlePrevious = () => {
        if (currentModuleIndex > 0) {
            setCurrentModuleIndex(currentModuleIndex - 1);
        }
    };

    const downloadCertificate = () => {
        const certificateHTML = `
            <!DOCTYPE html>
            <html>
            <head>
                <style>
                    body { font-family: 'Georgia', serif; margin: 0; padding: 40px; background: #f0f0f0; }
                    .certificate { max-width: 800px; margin: 0 auto; background: white; padding: 60px; border: 15px solid #4f46e5; text-align: center; }
                    h1 { color: #4f46e5; font-size: 42px; margin-bottom: 20px; }
                    .student-name { font-size: 32px; color: #4f46e5; margin: 30px 0; font-weight: bold; }
                    .course-name { font-size: 24px; margin: 20px 0; }
                    .date { margin-top: 40px; color: #666; }
                </style>
            </head>
            <body>
                <div class="certificate">
                    <h1>CERTIFICATE OF COMPLETION</h1>
                    <p>This certificate is proudly presented to</p>
                    <div class="student-name">${user.name}</div>
                    <p>for successfully completing the course</p>
                    <div class="course-name">${course.title}</div>
                    <div class="date">Date: ${new Date().toLocaleDateString()}</div>
                </div>
            </body>
            </html>
        `;
        
        const win = window.open();
        win.document.write(certificateHTML);
        win.document.close();
        win.print();
    };

    if (loading) {
        return (
            <Layout user={user}>
                <div className="flex justify-center items-center h-64">
                    <FaSpinner className="animate-spin text-4xl text-indigo-600" />
                    <span className="ml-3 text-gray-600">Loading course...</span>
                </div>
            </Layout>
        );
    }

    if (!course) {
        return (
            <Layout user={user}>
                <div className="text-center py-12">
                    <h2 className="text-2xl font-bold text-gray-700">Course not found</h2>
                    <button onClick={() => navigate('/student/dashboard')} className="mt-4 px-4 py-2 bg-indigo-600 text-white rounded-lg">Back to Dashboard</button>
                </div>
            </Layout>
        );
    }

    const modules = course.modules || Array.from({ length: 10 }, (_, i) => ({
        id: i,
        title: `Module ${i + 1}`,
        content: `Content for module ${i + 1}. Complete this to progress.`,
        module_order: i
    }));

    const currentModule = modules[currentModuleIndex];

    // Show completion screen
    if (justCompleted && progress === 100) {
        return (
            <Layout user={user}>
                <div className="max-w-2xl mx-auto mt-20">
                    <div className="bg-white rounded-2xl shadow-2xl p-8 text-center">
                        <FaCheckCircle className="text-6xl text-green-500 mx-auto mb-4" />
                        <h2 className="text-3xl font-bold mb-4">Congratulations, {user.name}!</h2>
                        <p className="text-gray-600 mb-6">
                            You have successfully completed <strong>{course.title}</strong>!
                        </p>
                        <div className="bg-green-50 p-4 rounded-lg mb-6">
                            <p className="text-green-700">Certificate generated</p>
                            <p className="text-green-700">Skill added to your profile</p>
                        </div>
                        <div className="space-y-3">
                            <button onClick={downloadCertificate} className="w-full bg-green-600 text-white py-3 rounded-lg hover:bg-green-700 font-semibold">
                                Download Certificate
                            </button>
                            <button onClick={() => navigate('/profile')} className="w-full bg-indigo-600 text-white py-3 rounded-lg hover:bg-indigo-700 font-semibold">
                                View My Profile
                            </button>
                            <button onClick={() => navigate('/student/dashboard')} className="w-full bg-gray-600 text-white py-3 rounded-lg hover:bg-gray-700 font-semibold">
                                Browse More Courses
                            </button>
                        </div>
                    </div>
                </div>
            </Layout>
        );
    }

    return (
        <Layout user={user}>
            <div className="max-w-4xl mx-auto">
                <div className="bg-white rounded-xl shadow-lg p-6 mb-6">
                    <button onClick={() => navigate('/student/dashboard')} className="text-indigo-600 hover:text-indigo-800 flex items-center mb-4">
                        <FaArrowLeft className="mr-2" /> Back to Dashboard
                    </button>
                    <h1 className="text-2xl font-bold mb-2">{course.title}</h1>
                    <div className="flex justify-between items-center">
                        <span className="text-gray-600">Module {currentModuleIndex + 1} of {modules.length}</span>
                        <span className="text-indigo-600 font-semibold">Progress: {progress}%</span>
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-3 mt-2">
                        <div className="bg-indigo-600 rounded-full h-3 transition-all duration-500" style={{ width: `${progress}%` }} />
                    </div>
                </div>

                <div className="bg-white rounded-xl shadow-lg overflow-hidden">
                    <div className="bg-indigo-600 text-white px-6 py-4">
                        <h2 className="text-xl font-bold">{currentModule.title}</h2>
                    </div>
                    <div className="p-8">
                        <p className="text-gray-700 leading-relaxed text-lg">{currentModule.content}</p>
                        <div className="flex justify-between mt-8 pt-6 border-t">
                            <button onClick={handlePrevious} disabled={currentModuleIndex === 0} className={`px-6 py-2 rounded-lg font-semibold flex items-center ${currentModuleIndex === 0 ? 'bg-gray-300 cursor-not-allowed' : 'bg-gray-600 hover:bg-gray-700 text-white'}`}>
                                <FaArrowLeft className="mr-2" /> Previous
                            </button>
                            <button onClick={handleNext} className="px-6 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 font-semibold flex items-center">
                                {currentModuleIndex === modules.length - 1 ? 'Complete Course' : 'Next Module'}
                                <FaArrowRight className="ml-2" />
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        </Layout>
    );
};

export default CoursePlayer;