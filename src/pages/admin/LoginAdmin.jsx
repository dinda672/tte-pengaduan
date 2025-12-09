// src/pages/admin/LoginAdmin.jsx

import { useState, useEffect } from 'react';
import { supabase } from '../../services/supabaseClient';
import { useNavigate } from 'react-router-dom';
import { 
    Box, Heading, Input, Button, FormControl, FormLabel, 
    VStack, useToast, Center, Text, Link, Spinner
} from "@chakra-ui/react";
import { ArrowBackIcon } from '@chakra-ui/icons';
import { useAuth } from '../../context/AuthContext';

export default function LoginAdmin() {
    const { user, loading } = useAuth();
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [loginLoading, setLoginLoading] = useState(false);
    const navigate = useNavigate();
    const toast = useToast();

    // Mengarahkan ke dashboard jika sudah login dan AuthContext selesai memuat
    useEffect(() => {
        if (!loading && user) {
            navigate('/admin/dashboard', { replace: true });
        }
    }, [user, loading, navigate]);
    
    // Tampilkan loading saat AuthContext sedang memuat sesi awal
    if (loading) {
        return (
            <Center minH="100vh" flexDirection="column">
                <Spinner size="xl" color="blue.500" />
                <Text mt={4}>Memuat sesi...</Text>
            </Center>
        );
    }

    const handleLogin = async (e) => {
        e.preventDefault();
        setLoginLoading(true);

        const { error: signInError } = await supabase.auth.signInWithPassword({
            email,
            password,
        });

        if (signInError) {
            toast({
                title: 'Login Gagal',
                description: 'Email/Password salah.',
                status: 'error',
                duration: 5000,
                isClosable: true,
                position: 'top',
            });
            setLoginLoading(false);
            return;
        }
        
        // ===============================================
        // 🚨 KODE TAMBAHAN SEMENTARA UNTUK MEMPERBAIKI METADATA ADMIN
        // WAJIB DIHAPUS SETELAH BERHASIL LOGIN PERTAMA KALI
        // ===============================================
        console.log("LOGIN SUKSES. Memperbarui metadata role...");

        // Fungsi ini akan berjalan dengan sesi yang baru dibuat (yaitu sesi admin)
        const { error: updateError } = await supabase.auth.updateUser({
            data: {
                role: 'admin' // <-- Memastikan role Admin tersimpan
            }
        });

        if (updateError) {
            console.error("Peringatan: Gagal memperbarui metadata user:", updateError.message);
        } else {
            console.log("Metadata 'role: admin' BERHASIL diperbarui. Redirecting...");
        }
        // ===============================================
        
        setLoginLoading(false);
    };

    return (
        <Center minH="100vh" bg="gray.100">
            <Box p={8} maxW="md" w="full" bg="white" boxShadow="xl" borderRadius="lg">
                <Link onClick={() => navigate('/')} mb={4} display="block" color="blue.500">
                    <ArrowBackIcon /> Kembali ke Beranda
                </Link>
                <Heading size="lg" mb={6} textAlign="center" color="blue.700">
                    Login Admin TTE
                </Heading>
                
                <form onSubmit={handleLogin}>
                    <VStack spacing={4}>
                        <FormControl id="email">
                            <FormLabel>Email Admin</FormLabel>
                            <Input 
                                type="email" 
                                value={email} 
                                onChange={(e) => setEmail(e.target.value)} 
                                required
                            />
                        </FormControl>

                        <FormControl id="password">
                            <FormLabel>Password</FormLabel>
                            <Input 
                                type="password" 
                                value={password} 
                                onChange={(e) => setPassword(e.target.value)} 
                                required
                            />
                        </FormControl>

                        <Button 
                            type="submit" 
                            colorScheme="blue" 
                            size="lg" 
                            w="full" 
                            mt={4}
                            isLoading={loginLoading}
                            loadingText="Authenticating..."
                        >
                            Login
                        </Button>
                    </VStack>
                </form>
                
                <Text fontSize="sm" mt={6} color="gray.500" textAlign="center">
                    Gunakan akun yang terdaftar sebagai admin.
                </Text>
            </Box>
        </Center>
    );
}