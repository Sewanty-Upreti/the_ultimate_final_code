import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import Layout from '../components/Layout';
import api from '../api';
import { FaHeart, FaSpinner } from 'react-icons/fa';

const FavouritesPage = () => {
    const [favourites, setFavourites] = useState([]);
    const [loading, setLoading] = useState(true);
    const user = JSON.parse(localStorage.getItem('user') || '{}');

    useEffect(() => {
        fetchFavourites();
    }, []);

    const fetchFavourites = async () => {
        try {
            const response = await api.get('/courses/favourites');
            setFavourites(response.data);
        } catch (error) {
            console.error('Error:', error);
        } finally {
            setLoading(false);
        }
    };

    if (loading) {
        return (
            <Layout user={user}>
                <div className="flex justify-center items-center h-64">
                    <FaSpinner className="animate-spin text-4xl text-indigo-600" />
                </div>
            </Layout>
        );
    }

    return (
        <Layout user={user}>
            <div className="max-w-7xl mx-auto">
                <h1 className="text-3xl font-bold mb-6 flex items-center gap-2">
                    <FaHeart className="text-red-500" /> My Favourite Courses
                </h1>
                {favourites.length === 0 ? (
                    <div className="bg-white rounded-xl p-12 text-center shadow">
                        <p className="text-gray-500 text-lg">No favourite courses yet.</p>
                        <Link to="/student/dashboard" className="text-indigo-600 mt-4 inline-block hover:underline">
                            Browse Courses ?
                        </Link>
                    </div>
                ) : (
                    <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {favourites.map(course => (
                            <div key={course.id} className="bg-white rounded-xl shadow-lg p-6 hover:shadow-xl transition">
                                <h3 className="text-xl font-bold mb-2">{course.title}</h3>
                                <p className="text-gray-600 mb-4">{course.description}</p>
                                <Link to={`/course/${course.id}`} className="block text-center bg-indigo-600 text-white py-2 rounded-lg hover:bg-indigo-700">
                                    View Course
                                </Link>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </Layout>
    );
};

export default FavouritesPage;
