import React from 'react';
import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '../context/AuthContext'; 
import { Center, Spinner, Text } from '@chakra-ui/react';

const LoadingScreen = () => (
    <Center minH="100vh" flexDirection="column">
        <Spinner size="xl" color="blue.500" />
        <Text mt={4}>Memeriksa hak akses Admin...</Text>
    </Center>
);

export default function AdminRoute() {
    // Ambil user, role, dan status loading dari AuthContext
    const { user, userRole, loading } = useAuth();
    
    // 1. Tampilkan Loading saat AuthContext belum selesai memuat atau role belum teridentifikasi
    if (loading || userRole === null) {
        return <LoadingScreen />; 
    }

    // 2. Jika belum login, redirect ke /login
    if (!user) {
        return <Navigate to="/login" replace />; 
    }
    
    // 3. Jika login TAPI BUKAN Admin (akses ditolak), redirect ke dashboard user
    if (userRole !== 'admin') {
        // Ini memastikan Admin palsu (yang role-nya 'user' di profile) 
        // tapi tidak ada di admin_accounts akan diarahkan ke dashboard user.
        return <Navigate to="/user/dashboard" replace />; 
    }

    // 4. Sukses: Admin
    return <Outlet />; 
}