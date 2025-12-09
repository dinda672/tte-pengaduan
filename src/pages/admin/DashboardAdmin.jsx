// src/pages/admin/DashboardAdmin.js

import React, { useState, useEffect, useCallback, useRef } from 'react';
import { 
    Box, Heading, SimpleGrid, Stat, StatLabel, StatNumber,
    VStack, Flex, Spacer, useToast, useDisclosure,
    AlertDialog, AlertDialogBody, AlertDialogFooter, AlertDialogHeader, 
    AlertDialogContent, AlertDialogOverlay, Button, Text as CText,
    Spinner, Center, HStack, Icon, Divider,
} from '@chakra-ui/react';
import { useNavigate, Link } from 'react-router-dom';
import { FaTachometerAlt, FaClipboardList, FaUsers, FaSignOutAlt } from 'react-icons/fa';

// 🚨 PASTIKAN PATH INI BENAR 
import { supabase } from '../../services/supabaseClient'; 
import { useAuth } from '../../context/AuthContext'; // Jika Anda menggunakan AuthContext

import ReportList from './components/ReportList'; 
import ReportDetail from './components/ReportDetail'; 


// --- KOMPONEN PEMBANTU (DIPINDAHKAN KE DALAM FILE INI) ---

const StatCard = ({ title, value, colorScheme }) => (
    <VStack 
        p={5} 
        bg={`${colorScheme}.50`} 
        rounded="lg" 
        align="flex-start" 
        borderLeft={`4px solid`} 
        borderColor={`${colorScheme}.500`}
        shadow="sm"
        w="full"
    >
        <CText fontSize="sm" color="gray.600">{title}</CText>
        <CText fontSize="3xl" fontWeight="bold" color={`${colorScheme}.700`}>{value}</CText>
    </VStack>
);

const AdminSidebar = () => {
    // 🚨 Jika AuthContext digunakan, pastikan fungsinya diimpor/disediakan dengan benar
    // const { user, signOut } = useAuth(); // (Dikomenter jika tidak digunakan)
    const toast = useToast(); 
    const navigate = useNavigate();

    const handleLogout = async () => {
        const { error } = await supabase.auth.signOut(); // Gunakan supabase.auth.signOut()
        if (error) {
            toast({ title: "Logout Gagal", description: error.message, status: "error" });
        } else {
            navigate('/login');
        }
    };

    const NavItem = ({ icon: Icon, children, to }) => (
        <Button 
            as={Link}
            to={to}
            w="full" justifyContent="flex-start" leftIcon={<Icon />} variant="ghost"
            colorScheme="whiteAlpha" color="white"
            _hover={{ bg: 'blue.700' }} p={6} fontSize="lg"
        >
            {children}
        </Button>
    );

    return (
        <VStack w="280px" h="100vh" bg="blue.600" spacing={4} align="stretch" p={4} position="sticky" top="0">
            <Heading size="md" color="white" textAlign="center" p={2} mb={4}>Admin TTE Panel</Heading>
            <VStack spacing={2} align="stretch" flex="1">
                <NavItem icon={FaTachometerAlt} to="/admin/dashboard">Dashboard</NavItem>
                <NavItem icon={FaClipboardList} to="/admin/dashboard">Kelola Pengaduan</NavItem> 
                <NavItem icon={FaUsers} to="/admin/pengguna">Kelola Pengguna</NavItem> 
            </VStack>
            <Box flexGrow={1} /> {/* Spacer pengganti */}
            <Box borderTop="1px solid" borderColor="blue.500" pt={4}>
                <CText color="whiteAlpha.800" fontSize="sm" mb={2}>Selamat Datang, admin@gmail.com!</CText>
                <Button w="full" leftIcon={<FaSignOutAlt />} colorScheme="red" variant="solid" onClick={handleLogout}>
                    Keluar
                </Button>
            </Box>
        </VStack>
    );
};


// --- KOMPONEN UTAMA DASHBOARD ---

export default function DashboardAdmin() {
    const toast = useToast(); 
    const { isOpen, onOpen, onClose } = useDisclosure();
    const [reports, setReports] = useState([]);
    const [stats, setStats] = useState({ total: 0, menunggu: 0, diproses: 0, selesai: 0 });
    const [selectedReportId, setSelectedReportId] = useState(null);
    const [loading, setLoading] = useState(true);
    
    const [isDeleteOpen, setIsDeleteOpen] = useState(false);
    const [reportToDeleteId, setReportToDeleteId] = useState(null);
    const cancelRef = useRef();

    // 🚨 Fungsi utama untuk mengambil data dan memperbarui state laporan (useCallback untuk caching)
    const fetchReportsAndStats = useCallback(async () => {
        setLoading(true);
        const { data: reportsData, error } = await supabase
            .from('pengaduan')
            .select('id, created_at, kendala, status')
            .order('created_at', { ascending: false });

        if (error) {
             console.error("Error fetching reports:", error);
             setLoading(false);
             return;
        }

        if (reportsData) {
            setReports(reportsData); // ⬅️ KUNCI: Memperbarui state laporan

            // Hitung Statistik
            const counts = { total: reportsData.length, baru: 0, 'diproses': 0, 'selesai': 0, 'menunggu proses': 0 };
            reportsData.forEach(report => {
                const statusKey = (report.status || 'baru').toLowerCase();
                if (counts[statusKey] !== undefined) {
                    counts[statusKey]++;
                } else if (statusKey === 'baru') {
                    counts.baru++; 
                }
            });
            
            setStats({
                total: counts.total,
                menunggu: counts.baru + (counts['menunggu proses'] || 0), // Gabung 'baru' dan 'menunggu proses'
                diproses: counts.diproses || 0,
                selesai: counts.selesai || 0,
            });
        }
        setLoading(false);
    }, []);

    useEffect(() => {
        fetchReportsAndStats();
    }, [fetchReportsAndStats]);

    const handleViewDetail = (id) => {
        setSelectedReportId(id);
        onOpen();
    };

    const handleDeleteClick = (reportId) => {
        // Cek status laporan (Logika ada juga di ReportList, ini hanya safety check)
        const reportStatus = reports.find(r => r.id === reportId)?.status;
        if (reportStatus && reportStatus.toLowerCase() !== 'selesai') {
            toast({
                title: "Gagal",
                description: "Hanya laporan berstatus 'Selesai' yang bisa dihapus.",
                status: "warning",
                duration: 4000,
                isClosable: true,
            });
            return;
        }
        setReportToDeleteId(reportId);
        setIsDeleteOpen(true);
    };

    // 🚨 KUNCI PERBAIKAN REFRESH DATA SETELAH HAPUS
    const handleDeleteReport = async () => {
        setIsDeleteOpen(false);

        if (!reportToDeleteId) return;

        const { error } = await supabase
            .from('pengaduan')
            .delete()
            .eq('id', reportToDeleteId);

        if (error) {
            toast({
                title: "Gagal Menghapus.",
                description: `Terjadi error: ${error.message}`,
                status: "error",
                duration: 5000,
                isClosable: true,
            });
        } else {
            toast({
                title: "Berhasil!",
                description: "Pengaduan berhasil dihapus.",
                status: "success",
                duration: 3000,
                isClosable: true,
            });
            
            // ⬅️ KUNCI: Panggil fungsi fetch untuk memuat ulang daftar Laporan
            await fetchReportsAndStats(); 
        }
        setReportToDeleteId(null);
    };

    const handleCloseDetail = () => {
        setSelectedReportId(null);
        onClose();
        fetchReportsAndStats(); // Refresh data setelah detail ditutup (untuk update status)
    };
    

    // TAMPILAN LOADING
    if (loading) {
        return (
            <Flex minH="100vh">
                <AdminSidebar />
                <Center flex="1">
                    <VStack>
                        <Spinner size="xl" color="blue.500" />
                        <CText mt={4}>Memuat data pengaduan...</CText>
                    </VStack>
                </Center>
            </Flex>
        );
    }

    return (
        <Flex minH="100vh" bg="gray.50">
            <AdminSidebar />
            <Box flex="1" p={8}>
                <Heading size="xl" mb={8} color="gray.800">Dashboard Admin</Heading>

                {/* Statistik Ringkas */}
                <Box>
                    <Heading size="lg" mb={4} color="gray.700">Statistik Ringkas</Heading>
                    <HStack spacing={5} w="full">
                        <StatCard title="Total Pengaduan" value={stats.total} colorScheme="blue" />
                        <StatCard title="Menunggu Proses" value={stats.menunggu} colorScheme="orange" />
                        <StatCard title="Diproses" value={stats.diproses} colorScheme="yellow" />
                        <StatCard title="Selesai" value={stats.selesai} colorScheme="green" />
                    </HStack>
                </Box>

                {/* Daftar Pengaduan Terbaru */}
                <Heading size="lg" mt={10} mb={4} color="gray.700">Daftar Pengaduan Terbaru</Heading>
                
                <ReportList 
                    reports={reports} 
                    onViewDetail={handleViewDetail} 
                    onDelete={handleDeleteClick} // Kirim handler hapus ke komponen List
                />
            </Box>
            
            {/* Modal Detail (ReportDetail) */}
            <ReportDetail 
                isOpen={isOpen} 
                onClose={handleCloseDetail} 
                reportId={selectedReportId} 
                onRefresh={fetchReportsAndStats} 
            />
            
            {/* AlertDialog untuk Konfirmasi Hapus */}
            <AlertDialog
                isOpen={isDeleteOpen}
                leastDestructiveRef={cancelRef}
                onClose={() => setIsDeleteOpen(false)}
            >
                <AlertDialogOverlay>
                    <AlertDialogContent borderRadius="lg">
                        <AlertDialogHeader fontSize="lg" fontWeight="bold">Konfirmasi Hapus Pengaduan</AlertDialogHeader>
                        <AlertDialogBody>
                            Apakah Anda yakin ingin menghapus pengaduan ID **#{reportToDeleteId}**? Data ini akan hilang secara permanen.
                        </AlertDialogBody>

                        <AlertDialogFooter>
                            <Button ref={cancelRef} onClick={() => setIsDeleteOpen(false)}>Batal</Button>
                            <Button colorScheme="red" onClick={handleDeleteReport} ml={3}>Hapus</Button>
                        </AlertDialogFooter>
                    </AlertDialogContent>
                </AlertDialogOverlay>
            </AlertDialog>
        </Flex>
    );
}