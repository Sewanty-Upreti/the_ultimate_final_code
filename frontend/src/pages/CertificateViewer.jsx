import React from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import Layout from '../components/Layout';
import { FaArrowLeft, FaDownload } from 'react-icons/fa';

const CertificateViewer = () => {
    const navigate = useNavigate();
    const location = useLocation();
    const { courseTitle, userName, completionDate } = location.state || {};
    const user = JSON.parse(localStorage.getItem('user') || '{}');

    const handleDownload = () => {
        const certificateHTML = `
            <!DOCTYPE html>
            <html>
            <head>
                <style>
                    body { font-family: 'Georgia', serif; margin: 0; padding: 40px; background: #f0f0f0; }
                    .certificate { max-width: 800px; margin: 0 auto; background: white; padding: 60px; border: 20px solid #4f46e5; box-shadow: 0 10px 40px rgba(0,0,0,0.1); text-align: center; }
                    h1 { color: #4f46e5; font-size: 48px; margin-bottom: 20px; }
                    .student-name { font-size: 36px; color: #4f46e5; margin: 30px 0; }
                    .course-name { font-size: 24px; margin: 20px 0; }
                    .date { margin-top: 40px; color: #666; }
                </style>
            </head>
            <body>
                <div class="certificate">
                    <h1>Certificate of Completion</h1>
                    <p>This certificate is proudly presented to</p>
                    <div class="student-name">${userName || user.name}</div>
                    <p>for successfully completing the course</p>
                    <div class="course-name">${courseTitle}</div>
                    <div class="date">Date: ${completionDate || new Date().toLocaleDateString()}</div>
                </div>
            </body>
            </html>
        `;
        const blob = new Blob([certificateHTML], { type: 'text/html' });
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = `Certificate_${(courseTitle || 'Course').replace(/\s/g, '_')}.html`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        URL.revokeObjectURL(url);
    };

    return (
        <Layout user={user}>
            <div className="max-w-4xl mx-auto py-6 px-4">
                <button
                    onClick={() => navigate('/student/dashboard')}
                    className="mb-6 flex items-center gap-2 text-indigo-600 hover:text-indigo-800 text-sm font-medium"
                >
                    <FaArrowLeft /> Back to Dashboard
                </button>

                {/* Certificate Display */}
                <div className="bg-white rounded-2xl shadow-lg p-12 text-center border-8 border-indigo-600">
                    <div className="text-xs uppercase tracking-widest text-indigo-400 mb-4">Leapfrog Connect</div>
                    <h1 className="text-4xl font-bold text-indigo-600 mb-6 font-serif">Certificate of Completion</h1>
                    <p className="text-gray-500 mb-3">This certificate is proudly presented to</p>
                    <h2 className="text-3xl font-bold text-indigo-600 mb-6">{userName || user.name}</h2>
                    <p className="text-gray-500 mb-3">for successfully completing the course</p>
                    <h3 className="text-2xl font-bold text-gray-800 mb-8">{courseTitle}</h3>
                    <div className="border-t border-gray-100 pt-5">
                        <p className="text-gray-400 text-sm">Date of Completion: {completionDate || new Date().toLocaleDateString()}</p>
                    </div>
                </div>

                {/* Action Buttons */}
                <div className="mt-6 flex gap-4 justify-center">
                    <button
                        onClick={() => navigate('/student/dashboard')}
                        className="px-6 py-2.5 bg-indigo-600 text-white rounded-xl hover:bg-indigo-700 font-medium text-sm transition"
                    >
                        Browse More Courses
                    </button>
                    <button
                        onClick={handleDownload}
                        className="px-6 py-2.5 bg-green-600 text-white rounded-xl hover:bg-green-700 font-medium text-sm flex items-center gap-2 transition"
                    >
                        <FaDownload /> Download Certificate
                    </button>
                </div>
            </div>
        </Layout>
    );
};

export default CertificateViewer;