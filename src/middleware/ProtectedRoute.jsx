import React from 'react';
import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '../context/AuthContext'; 
import { Flex, Spinner, Text } from '@chakra-ui/react';

const ProtectedRoute = ({ requiredRole = null }) => {
  const { user, userRole, loading } = useAuth();
  
  if (loading) {
    // Tampilan Loading saat sesi diverifikasi
    return (
      <Flex minH="100vh" align="center" justify="center" direction="column">
        <Spinner size="xl" color="blue.500" mb={4} />
        <Text>Memverifikasi sesi, mohon tunggu...</Text>
      </Flex>
    );
  }

  // 1. Cek apakah pengguna sudah login
  if (!user) {
    return <Navigate to="/login" replace />;
  }

  // 2. Cek role jika diperlukan (misalnya untuk halaman Admin)
  if (requiredRole && userRole !== requiredRole) {
    console.warn(`Akses ditolak. Role dibutuhkan: ${requiredRole}. Role pengguna: ${userRole}`);
    // Redirect Admin yang salah masuk ke User dashboard, atau sebaliknya
    if (requiredRole === 'admin' && userRole === 'user') {
        return <Navigate to="/user/dashboard" replace />;
    }
    // Default redirect ke halaman utama jika role tidak cocok
    return <Navigate to="/" replace />; 
  }

  // Jika lolos semua cek, tampilkan halaman
  return <Outlet />;
};

export default ProtectedRoute;