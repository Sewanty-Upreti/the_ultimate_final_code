import React, { useState, useEffect, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import Layout from '../components/Layout';
import api from '../api';
import { FaArrowLeft, FaSpinner } from 'react-icons/fa';

const CoursePlayer = () => {
    const { courseId } = useParams();
    const navigate = useNavigate();
    const [course, setCourse] = useState(null);
    const [currentModuleIndex, setCurrentModuleIndex] = useState(0);
    const [progress, setProgress] = useState(0);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const user = JSON.parse(localStorage.getItem('user') || '{}');

    const fetchCourse = useCallback(async () => {
        try {
            const response = await api.get(`/courses/${courseId}`);
            setCourse(response.data);
        } catch (error) {
            console.error('Error fetching course:', error);
            setError('Failed to load course');
        }
    }, [courseId]);

    const fetchEnrollment = useCallback(async () => {
        try {
            const response = await api.get('/courses/my/enrolled');
            const enrollment = response.data.find(e => e.id === parseInt(courseId));
            if (enrollment) {
                setProgress(enrollment.progress_percentage);
                if (enrollment.last_module && enrollment.last_module > 0) {
                    setCurrentModuleIndex(enrollment.last_module);
                }
            }
        } catch (error) {
            console.error('Error fetching enrollment:', error);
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
            await api.put('/courses/progress', { 
                courseId: parseInt(courseId), 
                moduleId, 
                progress: newProgress 
            });
            setProgress(newProgress);
        } catch (error) {
            console.error('Error updating progress:', error);
        }
    };

    const handleCompleteCourse = async () => {
        const modulesCount = course?.modules?.length || 10;
        const lastModuleId = course?.modules?.[modulesCount - 1]?.id || modulesCount - 1;
        await updateProgress(lastModuleId, 100);
        
        navigate('/certificate', {
            state: {
                courseTitle: course?.title || 'Course',
                userName: user.name,
                completionDate: new Date().toLocaleDateString()
            }
        });
    };

    const handleNext = async () => {
        const modulesCount = course?.modules?.length || 10;
        
        if (currentModuleIndex < modulesCount - 1) {
            const newIndex = currentModuleIndex + 1;
            setCurrentModuleIndex(newIndex);
            const newProgress = Math.floor((newIndex + 1) / modulesCount * 100);
            const nextModuleId = course?.modules?.[newIndex]?.id || newIndex;
            await updateProgress(nextModuleId, newProgress);
        }
    };

    const handlePrevious = () => {
        if (currentModuleIndex > 0) {
            setCurrentModuleIndex(currentModuleIndex - 1);
        }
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

    if (error || !course) {
        return (
            <Layout user={user}>
                <div className="text-center py-12">
                    <h2 className="text-2xl font-bold text-gray-700">{error || 'Course not found'}</h2>
                    <button onClick={() => navigate('/dashboard')} className="mt-4 px-4 py-2 bg-indigo-600 text-white rounded-lg">
                        Back to Dashboard
                    </button>
                </div>
            </Layout>
        );
    }

    // Ensure modules exist (create default if needed)
    const modules = course.modules && course.modules.length > 0 
        ? course.modules 
        : Array.from({ length: 10 }, (_, i) => ({
            id: i,
            title: `Module ${i + 1}`,
            content: `Content for module ${i + 1}. Complete this to progress.`,
            module_order: i
          }));
    
    // Ensure currentModuleIndex is within bounds
    const safeIndex = Math.min(currentModuleIndex, modules.length - 1);
    const currentModule = modules[safeIndex];
    const isLastModule = safeIndex === modules.length - 1;

    return (
        <Layout user={user}>
            <div className="max-w-4xl mx-auto">
                <div className="bg-white rounded-xl shadow-lg p-6 mb-6">
                    <button onClick={() => navigate('/dashboard')} className="text-indigo-600 hover:text-indigo-800 flex items-center mb-4">
                        <FaArrowLeft className="mr-2" /> Back to Dashboard
                    </button>
                    <h1 className="text-2xl font-bold mb-2">{course.title}</h1>
                    <div className="flex justify-between items-center">
                        <span className="text-gray-600">Module {safeIndex + 1} of {modules.length}</span>
                        <span className="text-indigo-600 font-semibold">Progress: {progress}%</span>
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-3 mt-2">
                        <div className="bg-indigo-600 rounded-full h-3 transition-all duration-500" style={{ width: `${progress}%` }} />
                    </div>
                </div>

                <div className="bg-white rounded-xl shadow-lg overflow-hidden">
                    <div className="bg-indigo-600 text-white px-6 py-4">
                        <h2 className="text-xl font-bold">{currentModule?.title || `Module ${safeIndex + 1}`}</h2>
                    </div>
                    <div className="p-8">
                        <p className="text-gray-700 leading-relaxed text-lg">
                            {currentModule?.content || 'Content coming soon. Complete this module to progress.'}
                        </p>
                        <div className="flex justify-between mt-8 pt-6 border-t">
                            <button 
                                onClick={handlePrevious} 
                                disabled={safeIndex === 0} 
                                className={`px-6 py-2 rounded-lg font-semibold ${
                                    safeIndex === 0 
                                        ? 'bg-gray-300 cursor-not-allowed' 
                                        : 'bg-gray-600 hover:bg-gray-700 text-white'
                                }`}
                            >
                                ← Previous
                            </button>
                            {isLastModule ? (
                                <button 
                                    onClick={handleCompleteCourse} 
                                    className="px-6 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 font-semibold"
                                >
                                    Complete Course 🎓
                                </button>
                            ) : (
                                <button 
                                    onClick={handleNext} 
                                    className="px-6 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 font-semibold"
                                >
                                    Next Module →
                                </button>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </Layout>
    );
};

export default CoursePlayer;
