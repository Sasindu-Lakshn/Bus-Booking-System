import React from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const RoleRoute = ({ children, role }) => {
    const { user, loading } = useAuth();

    if (loading) {
        return (
            <div className="flex items-center justify-center min-h-screen">
                <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
            </div>
        );
    }

    if (!user) {
        return <Navigate to="/login" replace />;
    }

    if (user.role !== role) {
        // Redirect to their respective dashboard if they try to access wrong role page
        if (user.role === 'admin') return <Navigate to="/admin" replace />;
        if (user.role === 'operator') return <Navigate to="/operator" replace />;
        return <Navigate to="/passenger" replace />;
    }

    return children;
};

export default RoleRoute;
