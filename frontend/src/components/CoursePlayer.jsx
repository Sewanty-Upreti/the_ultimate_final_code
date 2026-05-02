import React, { useState, useEffect } from 'react';
import api from '../api';

const CoursePlayer = ({ courseId, courseTitle, onBack }) => {
    const [course, setCourse] = useState(null);
    const [currentModuleIndex, setCurrentModuleIndex] = useState(0);
    const [progress, setProgress] = useState(0);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        loadCourse();
    }, [courseId]);

    useEffect(() => {
        if (course) {
            loadEnrollment();
        }
    }, [course]);

    const loadCourse = async () => {
        try {
            const response = await api.get(`/courses/${courseId}`);
            setCourse(response.data);
            setLoading(false);
        } catch (error) {
            console.error('Error loading course:', error);
            setError('Failed to load course content');
            setLoading(false);
        }
    };

    const loadEnrollment = async () => {
        try {
            const response = await api.get('/courses/my/enrolled');
            const enrollmentData = response.data.find(e => e.id === courseId);
            if (enrollmentData) {
                setProgress(enrollmentData.progress_percentage || 0);
                if (enrollmentData.last_module && course?.modules) {
                    const moduleIndex = course.modules.findIndex(m => m.id === enrollmentData.last_module);
                    if (moduleIndex !== -1) setCurrentModuleIndex(moduleIndex);
                }
            }
        } catch (error) {
            console.error('Error loading enrollment:', error);
        }
    };

    const updateProgress = async (moduleId, newProgress) => {
        try {
            await api.put('/courses/progress', {
                courseId,
                moduleId,
                progress: newProgress
            });
            setProgress(newProgress);
            
            if (newProgress === 100) {
                alert('🎉 Congratulations! You completed the course! The skill has been added to your profile and is pending admin verification.');
            }
        } catch (error) {
            console.error('Error updating progress:', error);
        }
    };

    const markModuleComplete = () => {
        if (!course || !course.modules) return;
        const newProgress = Math.min(100, Math.floor((currentModuleIndex + 1) / course.modules.length * 100));
        updateProgress(course.modules[currentModuleIndex].id, newProgress);
        
        if (currentModuleIndex < course.modules.length - 1) {
            setCurrentModuleIndex(currentModuleIndex + 1);
        }
    };

    const goToModule = (index) => {
        setCurrentModuleIndex(index);
    };

    if (loading) {
        return (
            <div className="min-h-screen bg-gray-50">
                <div className="max-w-7xl mx-auto px-4 py-8">
                    <button onClick={onBack} className="mb-4 text-indigo-600 hover:text-indigo-800 font-medium">
                        ← Back to Dashboard
                    </button>
                    <div className="bg-white rounded-lg shadow p-12 text-center">
                        <div className="text-gray-500">Loading course content...</div>
                    </div>
                </div>
            </div>
        );
    }

    if (error || !course) {
        return (
            <div className="min-h-screen bg-gray-50">
                <div className="max-w-7xl mx-auto px-4 py-8">
                    <button onClick={onBack} className="mb-4 text-indigo-600 hover:text-indigo-800 font-medium">
                        ← Back to Dashboard
                    </button>
                    <div className="bg-white rounded-lg shadow p-12 text-center">
                        <p className="text-red-500">{error || 'Course not found'}</p>
                        <button onClick={onBack} className="mt-4 px-4 py-2 bg-indigo-600 text-white rounded-md">
                            Return to Dashboard
                        </button>
                    </div>
                </div>
            </div>
        );
    }

    if (!course.modules || course.modules.length === 0) {
        return (
            <div className="min-h-screen bg-gray-50">
                <div className="max-w-7xl mx-auto px-4 py-8">
                    <button onClick={onBack} className="mb-4 text-indigo-600 hover:text-indigo-800 font-medium">
                        ← Back to Dashboard
                    </button>
                    <div className="bg-white rounded-lg shadow p-12 text-center">
                        <p className="text-gray-500">No modules found for this course.</p>
                        <button onClick={onBack} className="mt-4 px-4 py-2 bg-indigo-600 text-white rounded-md">
                            Return to Dashboard
                        </button>
                    </div>
                </div>
            </div>
        );
    }

    const currentModule = course.modules[currentModuleIndex];
    const totalModules = course.modules.length;
    const isModuleCompleted = currentModuleIndex < totalModules && currentModuleIndex <= progress / (100 / totalModules);

    return (
        <div className="min-h-screen bg-gray-50">
            <div className="max-w-7xl mx-auto px-4 py-8">
                {/* Back Button */}
                <button 
                    onClick={onBack} 
                    className="mb-4 flex items-center gap-2 text-indigo-600 hover:text-indigo-800 font-medium"
                >
                    ← Back to Dashboard
                </button>

                {/* Course Header */}
                <div className="bg-gradient-to-r from-indigo-600 to-indigo-800 text-white rounded-lg p-6 mb-6">
                    <h1 className="text-2xl font-bold mb-2">{courseTitle}</h1>
                    <div className="flex justify-between items-center">
                        <div className="text-sm opacity-90">
                            Module {currentModuleIndex + 1} of {totalModules}
                        </div>
                        <div className="text-right">
                            <div className="text-sm">Overall Progress</div>
                            <div className="text-2xl font-bold">{progress}%</div>
                            <div className="w-32 bg-white/20 rounded-full h-2 mt-1">
                                <div className="bg-white rounded-full h-2 transition-all duration-500" style={{ width: `${progress}%` }} />
                            </div>
                        </div>
                    </div>
                </div>

                {/* Module Navigation */}
                <div className="bg-white rounded-lg shadow mb-6 p-4">
                    <div className="flex flex-wrap gap-2">
                        {course.modules.map((module, idx) => (
                            <button
                                key={module.id}
                                onClick={() => goToModule(idx)}
                                className={`px-3 py-1 rounded-full text-sm transition-colors ${
                                    idx === currentModuleIndex
                                        ? 'bg-indigo-600 text-white'
                                        : idx < currentModuleIndex
                                        ? 'bg-green-100 text-green-800 hover:bg-green-200'
                                        : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                                }`}
                            >
                                {idx < currentModuleIndex ? '✓ ' : ''}
                                Module {idx + 1}
                            </button>
                        ))}
                    </div>
                </div>

                {/* Module Content */}
                <div className="bg-white rounded-lg shadow-lg overflow-hidden">
                    <div className="border-b p-4 bg-gray-50">
                        <h2 className="text-xl font-semibold">{currentModule.title}</h2>
                    </div>
                    
                    <div className="p-6">
                        <div className="prose max-w-none">
                            <div className="whitespace-pre-wrap text-gray-700 leading-relaxed">
                                {currentModule.content}
                            </div>
                        </div>

                        {/* Module Completion Button */}
                        <div className="mt-8 p-4 bg-blue-50 rounded-lg">
                            <h3 className="font-semibold text-blue-900 mb-2">📝 Module Checkpoint</h3>
                            <p className="text-sm text-blue-800 mb-3">
                                {currentModuleIndex < progress / (100 / totalModules) 
                                    ? '✓ You completed this module! Great job!' 
                                    : 'Mark this module as complete to track your progress!'}
                            </p>
                            {currentModuleIndex >= progress / (100 / totalModules) && (
                                <button
                                    onClick={markModuleComplete}
                                    className="px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-700 transition-colors"
                                >
                                    {currentModuleIndex === totalModules - 1 
                                        ? '🏆 Complete Course & Earn Certificate' 
                                        : '✓ Mark Module as Complete'}
                                </button>
                            )}
                        </div>

                        {/* Completion Celebration */}
                        {progress === 100 && (
                            <div className="mt-6 p-4 bg-green-50 border border-green-200 rounded-lg text-center">
                                <div className="text-3xl mb-2">🎉 🎓 🏆</div>
                                <h3 className="font-bold text-green-800 mb-2">Congratulations!</h3>
                                <p className="text-green-700 mb-3">
                                    You've completed {courseTitle}! A new skill has been added to your profile.
                                </p>
                                <button
                                    onClick={onBack}
                                    className="px-4 py-2 bg-indigo-600 text-white rounded-md hover:bg-indigo-700"
                                >
                                    Return to Dashboard
                                </button>
                            </div>
                        )}

                        {/* Navigation Buttons */}
                        <div className="flex justify-between mt-6 pt-6 border-t">
                            <button
                                onClick={() => goToModule(currentModuleIndex - 1)}
                                disabled={currentModuleIndex === 0}
                                className={`px-4 py-2 rounded-md transition-colors ${
                                    currentModuleIndex === 0
                                        ? 'bg-gray-300 cursor-not-allowed'
                                        : 'bg-gray-600 hover:bg-gray-700 text-white'
                                }`}
                            >
                                ← Previous Module
                            </button>
                            <button
                                onClick={markModuleComplete}
                                className="px-4 py-2 bg-indigo-600 text-white rounded-md hover:bg-indigo-700 transition-colors"
                            >
                                {currentModuleIndex === totalModules - 1 
                                    ? '🏆 Complete Course' 
                                    : 'Next Module →'}
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default CoursePlayer;
