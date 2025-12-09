// src/components/RoleRedirect.jsx

import React, { useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNavigate, Navigate } from 'react-router-dom';
import { Center, Spinner, Text } from '@chakra-ui/react';

const LoadingScreen = () => (
    <Center minH="100vh" flexDirection="column">
        <Spinner size="xl" color="blue.500" />
        <Text mt={4}>Mengidentifikasi peran dan mengarahkan...</Text>
    </Center>
);

export default function RoleRedirect() {
    const { user, loading } = useAuth();
    const navigate = useNavigate();

    useEffect(() => {
        if (!loading && user) {
            const role = user.user_metadata?.role;
            
            if (role === 'admin') {
                console.log("Redirecting to Admin Dashboard.");
                navigate('/admin/dashboard', { replace: true });
            } else {
                console.log("Redirecting to User Dashboard.");
                // Asumsi role default adalah user
                navigate('/user/dashboard', { replace: true }); 
            }
        }
    }, [user, loading, navigate]);

    // Jika sedang memuat atau belum ada user, tampilkan loading
    if (loading || !user) {
        return <LoadingScreen />;
    }

    // Jika entah kenapa tidak berhasil redirect di useEffect, tampilkan ini.
    return <Navigate to="/" replace />; 
}