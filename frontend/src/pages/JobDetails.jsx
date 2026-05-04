import React from 'react';
import { useParams } from 'react-router-dom';
import Layout from '../components/Layout';

const JobDetails = () => {
    const { jobId } = useParams();
    const user = JSON.parse(localStorage.getItem('user') || '{}');

    return (
        <Layout user={user}>
            <div className="p-8">
                <h1 className="text-3xl font-bold mb-4">Job Details Page</h1>
                <p className="text-xl">Job ID: {jobId}</p>
                <p>This page is working! The route is correct.</p>
                <button 
                    onClick={() => window.location.href = '/jobs'}
                    className="mt-4 bg-indigo-600 text-white px-4 py-2 rounded"
                >
                    Back to Jobs
                </button>
            </div>
        </Layout>
    );
};

export default JobDetails;