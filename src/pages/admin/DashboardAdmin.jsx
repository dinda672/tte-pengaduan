import React, { useState, useEffect, useCallback, useRef } from 'react';
import { 
    Box, Heading, VStack, Flex, useToast, useDisclosure,
    AlertDialog, AlertDialogBody, AlertDialogFooter, AlertDialogHeader, 
    AlertDialogContent, AlertDialogOverlay, Button, Text as CText,
    Spinner, Center, HStack, Select, Input, Icon
} from '@chakra-ui/react';
import { useNavigate, Link } from 'react-router-dom';
import { FaTachometerAlt, FaClipboardList, FaSignOutAlt, FaComment, FaFileExcel, FaPrint } from 'react-icons/fa'; 
import { format } from 'date-fns'; 
import * as XLSX from 'xlsx'; 

import { supabase } from '../../services/supabaseClient'; 
import ReportList from './components/ReportList'; 
import ReportDetail from './components/ReportDetail'; 

// Helper untuk format tanggal di Excel
const formatDate = (dateString) => {
    if (!dateString) return '-';
    try {
        return format(new Date(dateString), 'dd MMM yyyy, HH:mm');
    } catch (error) {
        return dateString;
    }
};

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

// --- KOMPONEN ADMIN SIDEBAR (DENGAN LOGOUT DAN LIVE CHAT NONAKTIF) ---
const AdminSidebar = () => {
    const toast = useToast(); 
    const navigate = useNavigate();

    const handleLogout = async () => {
        const { error } = await supabase.auth.signOut();
        if (error) {
            toast({ title: "Logout Gagal", description: error.message, status: "error" });
        } else {
            navigate('/login'); 
        }
    };

    // NavItem disesuaikan untuk menerima prop isDisabled
    const NavItem = ({ icon: Icon, children, to, isDisabled = false }) => (
        <Button 
            as={Link}
            to={to} 
            isDisabled={isDisabled}
            w="full" justifyContent="flex-start" leftIcon={<Icon />} variant="ghost"
            colorScheme="whiteAlpha" color="white"
            // Atur hover agar tombol nonaktif terlihat berbeda
            _hover={{ bg: isDisabled ? 'blue.600' : 'blue.700' }} 
            cursor={isDisabled ? 'not-allowed' : 'pointer'}
            p={6} fontSize="lg"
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
                
                {/* 💡 LIVE CHAT DINONAKTIFKAN */}
                <NavItem 
                    icon={FaComment} 
                    to="#" // Menggunakan '#' agar tidak me-redirect, meskipun Link
                    isDisabled={true} 
                >
                    Live Chat
                </NavItem> 
            </VStack>

            {/* 💡 TOMBOL LOGOUT DITAMBAHKAN KEMBALI */}
            <Button
                leftIcon={<FaSignOutAlt />}
                colorScheme="red"
                variant="solid"
                w="full"
                onClick={handleLogout}
                mt={4} 
                p={6} fontSize="lg"
            >
                Keluar
            </Button>
            
            <CText color="whiteAlpha.800" fontSize="sm" mt={2} textAlign="center">
                Selamat Datang, Admin! 
            </CText>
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
    
    const [filters, setFilters] = useState({
        status: 'all', 
        instansi: '',   
    });

    const [isDeleteOpen, setIsDeleteOpen] = useState(false);
    const [reportToDeleteId, setReportToDeleteId] = useState(null);
    const cancelRef = useRef();


    // --- FUNGSI 1: FETCH DATA DENGAN HANYA MENGAMBIL KOLOM UTAMA & INSTANSI ---
    const fetchReportsAndStats = useCallback(async () => {
        setLoading(true);

        // 1. Buat Query Dasar
        let query = supabase
            .from('pengaduan')
            // 💡 HANYA AMBIL KOLOM YANG DIBUTUHKAN (TANPA JOIN KE PROFILES)
            .select('id, created_at, kendala, status, instansi') 
            .order('created_at', { ascending: false });

        // 2. Terapkan Filter Status
        if (filters.status !== 'all') {
            query = query.eq('status', filters.status);
        }

        // 3. Terapkan Filter Instansi (pencarian teks fleksibel)
        if (filters.instansi) {
            query = query.ilike('instansi', `%${filters.instansi}%`);
        }

        const { data: reportsData, error } = await query;

        if (!error && reportsData) {
            setReports(reportsData);

            // Perhitungan Statistik
            const counts = { total: reportsData.length, baru: 0, 'menunggu proses': 0, 'diproses': 0, 'selesai': 0 };
            reportsData.forEach(report => {
                const s = (report.status || 'baru').toLowerCase().replace(/\s/g, '');
                if (s.includes('baru') || s.includes('menunggu')) counts['menunggu proses']++;
                else if (s.includes('diproses')) counts['diproses']++;
                else if (s.includes('selesai')) counts['selesai']++;
            });

            setStats({
                total: reportsData.length,
                menunggu: counts['menunggu proses'],
                diproses: counts['diproses'],
                selesai: counts['selesai'],
            });
        } else if (error) {
             toast({ title: "Error", description: "Gagal memuat data: " + error.message, status: "error" });
        }

        setLoading(false);
    }, [filters, toast]); 


    useEffect(() => {
        fetchReportsAndStats();
    }, [fetchReportsAndStats]);
    
    // --- FUNGSI 2: HANDLE PERUBAHAN FILTER DARI UI ---
    const handleFilterChange = (name, value) => {
        setFilters(prev => ({
            ...prev,
            [name]: value,
        }));
    };

    // --- FUNGSI 3: HANDLE EKSPOR KE EXCEL (INSTANSI MENGGANTIKAN NAMA) ---
    const handleExportExcel = () => {
        if (reports.length === 0) {
            toast({ title: "Tidak ada data", description: "Tidak ada laporan untuk diekspor.", status: "warning" });
            return;
        }

        const dataToExport = reports.map(report => ({
            "NO": report.id,
            "JUDUL KENDALA": report.kendala || 'Tidak Ada Judul',
            "INSTANSI": report.instansi || '-', // 💡 MENGGANTIKAN NAMA
            "TANGGAL MASUK": formatDate(report.created_at),
            "STATUS": report.status?.toUpperCase() || 'BARU',
        }));

        const ws = XLSX.utils.json_to_sheet(dataToExport);
        const wb = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(wb, ws, "Laporan Pengaduan");
        XLSX.writeFile(wb, `Laporan_Pengaduan_TTE_${format(new Date(), 'yyyyMMdd_HHmm')}.xlsx`);
        
        toast({ title: "Ekspor Berhasil", description: `Laporan (${reports.length} baris) telah diunduh.`, status: "success" });
    };
    
    // --- FUNGSI 4: HANDLE PRINT/PDF ---
    const handlePrint = () => {
        window.print();
    };

    // --- LOGIKA VIEW & DELETE (TETAP SAMA) ---
    const handleViewDetail = (id) => {
        setSelectedReportId(id);
        onOpen();
    };

    const handleDeleteClick = (reportId) => {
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

    const removeReportFromUI = (id) => {
        setReports(prev => prev.filter(r => r.id !== id));
        fetchReportsAndStats(); 
    }

    const handleDeleteReport = async () => {
        setIsDeleteOpen(false);
        if (!reportToDeleteId) return;

        const { error } = await supabase
            .from('pengaduan')
            .delete()
            .eq('id', reportToDeleteId);

        if (error) {
            toast({
                title: "Gagal Menghapus",
                description: error.message,
                status: "error",
            });
            return;
        }

        toast({
            title: "Berhasil!",
            description: "Pengaduan berhasil dihapus.",
            status: "success",
        });

        removeReportFromUI(reportToDeleteId);
        setReportToDeleteId(null);
    };

    const handleCloseDetail = () => {
        setSelectedReportId(null);
        onClose();
        fetchReportsAndStats();
    };
    // --- END LOGIKA VIEW & DELETE ---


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

                <Box>
                    <Heading size="lg" mb={4} color="gray.700">Statistik Ringkas</Heading>
                    <HStack spacing={5} w="full">
                        <StatCard title="Total Pengaduan (Tampil)" value={stats.total} colorScheme="blue" />
                        <StatCard title="Menunggu Proses" value={stats.menunggu} colorScheme="orange" />
                        <StatCard title="Diproses" value={stats.diproses} colorScheme="yellow" />
                        <StatCard title="Selesai" value={stats.selesai} colorScheme="green" />
                    </HStack>
                </Box>

                <Heading size="lg" mt={10} mb={4} color="gray.700">Daftar Pengaduan Terbaru</Heading>
                
                {/* UI FILTER DAN EKSPOR */}
                <VStack spacing={4} align="stretch" mb={6}>
                    <HStack spacing={4} justifyContent="space-between" wrap="wrap">
                        {/* KONTROL FILTER */}
                        <HStack spacing={3}>
                            <CText fontWeight="medium">Filter:</CText>
                            <Select 
                                placeholder="Status Laporan" 
                                w="180px" 
                                value={filters.status}
                                onChange={(e) => handleFilterChange('status', e.target.value)}
                                isDisabled={loading}
                            >
                                <option value="all">Semua Status</option>
                                <option value="baru">BARU</option>
                                <option value="diproses">DIPROSES</option>
                                <option value="selesai">SELESAI</option>
                            </Select>
                            <Input 
                                placeholder="Cari Instansi..." 
                                w="250px" 
                                value={filters.instansi}
                                onChange={(e) => handleFilterChange('instansi', e.target.value)}
                                isDisabled={loading}
                            />
                        </HStack>
                        
                        {/* TOMBOL AKSI EKSPOR/CETAK */}
                        <HStack spacing={3}>
                            <Button 
                                colorScheme="green" 
                                leftIcon={<FaFileExcel />} 
                                onClick={handleExportExcel}
                                isDisabled={loading || reports.length === 0}
                            >
                                Ekspor Excel
                            </Button>
                            <Button 
                                colorScheme="gray" 
                                leftIcon={<FaPrint />} 
                                onClick={handlePrint}
                                isDisabled={loading || reports.length === 0}
                            >
                                Cetak/PDF
                            </Button>
                        </HStack>
                    </HStack>
                </VStack>
                {/* END UI FILTER DAN EKSPOR */}

                <ReportList 
                    reports={reports} 
                    onViewDetail={handleViewDetail} 
                    onDelete={handleDeleteClick}
                />
            </Box>
            
            <ReportDetail 
                isOpen={isOpen} 
                onClose={handleCloseDetail} 
                reportId={selectedReportId} 
                onRefresh={fetchReportsAndStats} 
            />
            
            {/* ALERT DIALOG DELETE */}
            <AlertDialog
                isOpen={isDeleteOpen}
                leastDestructiveRef={cancelRef}
                onClose={() => setIsDeleteOpen(false)}
            >
                <AlertDialogOverlay>
                    <AlertDialogContent borderRadius="lg">
                        <AlertDialogHeader fontSize="lg" fontWeight="bold">Konfirmasi Hapus Pengaduan</AlertDialogHeader>
                        <AlertDialogBody>
                            Apakah Anda yakin ingin menghapus pengaduan ID <b>#{reportToDeleteId}</b>? Data ini akan hilang permanen.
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