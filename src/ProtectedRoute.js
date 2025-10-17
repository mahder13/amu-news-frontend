// src/ProtectedRoute.js
import React from 'react';
import { Navigate } from 'react-router-dom';

const ProtectedRoute = ({ children, roles }) => {
    const token = localStorage.getItem('token');
    const user = token ? JSON.parse(atob(token.split('.')[1])) : null;

    if (!token) {
        return <Navigate to="/login" replace />;
    }

    if (roles && (!user || !roles.includes(user.role))) {
        return <Navigate to="/" replace />;
    }

    return children;
};

export default ProtectedRoute;
