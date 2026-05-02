import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import Login from './pages/Login';
import Register from './pages/Register';
import StudentDashboard from './pages/StudentDashboard';
import CompanyDashboard from './pages/CompanyDashboard';
import JobListings from './pages/JobListings';
import PrivateRoute from './components/PrivateRoute';
import CandidateProfile from './pages/CandidateProfile';
import AdminPanel from './pages/AdminPanel';

function App() {
    const token = localStorage.getItem('token');
    const user = JSON.parse(localStorage.getItem('user') || '{}');

    return (
        <Router>
            <Routes>
                <Route path="/login" element={<Login />} />
                <Route path="/register" element={<Register />} />
                
                <Route path="/dashboard" element={
                    <PrivateRoute>
                        {user.role === 'student' && <StudentDashboard />}
                        {user.role === 'company' && <CompanyDashboard />}
                        {user.role === 'admin' && <AdminPanel />}
                        {!user.role && <Navigate to="/login" />}
                    </PrivateRoute>
                } />
                
                <Route path="/profile" element={
                    <PrivateRoute>
                        <CandidateProfile />
                    </PrivateRoute>
                } />
                
                <Route path="/jobs" element={
                    <PrivateRoute>
                        <JobListings />
                    </PrivateRoute>
                } />
                
                <Route path="/admin" element={
                    <PrivateRoute>
                        <AdminPanel />
                    </PrivateRoute>
                } />
                
                <Route path="/" element={<Navigate to="/dashboard" />} />
            </Routes>
        </Router>
    );
}

export default App;
