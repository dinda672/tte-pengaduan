// src/pages/admin/components/ReportDetail.js (Versi Sesuai Skema Denormalized)

import React, { useState, useEffect } from 'react';
import { 
    Modal, ModalOverlay, ModalContent, ModalHeader, ModalFooter, 
    ModalBody, ModalCloseButton, Button, FormControl, FormLabel, 
    Select, Textarea, Box, Text as CText, useToast, VStack, 
    Alert, AlertIcon, SimpleGrid, Center, Spinner 
} from '@chakra-ui/react';
import { FaRegCheckCircle } from 'react-icons/fa';
import { format } from 'date-fns';

import { supabase } from '../../../services/supabaseClient'; 


// Fungsi pembantu untuk menampilkan label dan nilai data dengan rapi
const DetailItem = ({ label, value }) => (
    <Box>
        <CText fontWeight="bold" fontSize="sm" color="gray.600">{label}:</CText>
        <CText fontSize="md">{value || '-'}</CText>
    </Box>
);

export default function ReportDetail({ isOpen, onClose, reportId, onRefresh }) {
    const toast = useToast();
    const [report, setReport] = useState(null);
    const [status, setStatus] = useState('');
    const [catatanAdmin, setCatatanAdmin] = useState('');
    const [loading, setLoading] = useState(true);
    const [isUpdating, setIsUpdating] = useState(false);
    const [showWarning, setShowWarning] = useState(false);


    const fetchReportDetail = async (id) => {
        if (!id) return;
        setLoading(true);

        // KARENA DATA PROFIL ADA DI TABEL PENGADUAN, KITA HANYA PERLU MENGAMBIL TABEL INI
        const { data: reportData, error: reportError } = await supabase
            .from('pengaduan')
            // Ambil semua kolom, termasuk nama, kecamatan, dan desa
            .select('*') 
            .eq('id', id)
            .single();

        if (reportError) {
             console.error("Error fetching report:", reportError);
             setLoading(false);
             return;
        }

        if (reportData) {
            setReport(reportData);
            setStatus((reportData.status || 'baru').toLowerCase()); 
            setCatatanAdmin(reportData.catatan_admin || '');
        }
        setLoading(false);
    };

    useEffect(() => {
        if (isOpen && reportId) {
            fetchReportDetail(reportId);
        }
    }, [isOpen, reportId]);

    const handleUpdateStatus = async () => {
        if (status.toLowerCase() === 'selesai' && catatanAdmin.trim() === '') {
            setShowWarning(true);
            return;
        }
        setShowWarning(false);
        setIsUpdating(true);

        const updatePayload = {
            status: status.toLowerCase(),
            catatan_admin: catatanAdmin,
            // Jika Anda memiliki kolom updated_at, pastikan kolom ini di-update oleh Supabase.
            // Jika tidak, biarkan Supabase yang mengurus atau tambahkan secara manual:
            // updated_at: new Date().toISOString(), 
        };

        const { error } = await supabase
            .from('pengaduan')
            .update(updatePayload)
            .eq('id', reportId); 
            // .select(); <-- Dihapus untuk menghindari error "Could not find the 'updated_at' column"

        setIsUpdating(false);

        if (error) {
            console.error("Supabase Update Error:", error);
            toast({
                title: "Gagal memperbarui pengaduan.",
                description: `Terjadi error: ${error.message}`,
                status: "error",
                duration: 9000,
                isClosable: true,
            });
        } else {
            toast({
                title: "Berhasil!",
                description: "Status pengaduan berhasil diperbarui.",
                status: "success",
                duration: 3000,
                isClosable: true,
            });
            onRefresh(); 
            onClose();
        }
    };

    if (loading) {
        return (
            <Modal isOpen={isOpen} onClose={onClose} size="3xl">
                <ModalOverlay />
                <ModalContent><Center p={10}><VStack><Spinner size="xl" /><CText>Memuat detail pengaduan...</CText></VStack></Center></ModalContent>
            </Modal>
        );
    }

    if (!report) return null;

    return (
        <Modal isOpen={isOpen} onClose={onClose} size="3xl">
            <ModalOverlay />
            <ModalContent borderRadius="xl">
                <ModalHeader bg="blue.600" color="white" borderTopRadius="xl">
                    Detail & Proses Pengaduan - ID: {report.id}
                </ModalHeader>
                <ModalCloseButton color="white" />
                <ModalBody pb={6}>
                    <VStack align="stretch" spacing={6}>

                        {/* Detail Pelapor LENGKAP dari kolom tabel PENGADUAN */}
                        <Box p={4} bg="gray.50" borderRadius="lg" border="1px solid" borderColor="gray.200">
                            <CText fontWeight="extrabold" fontSize="lg" mb={3} color="blue.700">👤 Detail Pelapor</CText>
                            <SimpleGrid columns={{ base: 1, md: 3 }} spacing={4}>
                                {/* Menggunakan report.nama, report.kecamatan, report.desa */}
                                <DetailItem label="Nama Lengkap" value={report.nama} />
                                <DetailItem label="Email" value={report.email_pelapor || '-'} /> 
                                <DetailItem label="Instansi" value={report.instansi || '-'} />
                                <DetailItem label="Kecamatan" value={report.kecamatan} />
                                <DetailItem label="Desa/Kelurahan" value={report.desa} />
                                <DetailItem label="ID Pengguna (Supabase)" value={report.user_id || 'Anonim / Tidak Tersedia'} />
                            </SimpleGrid>
                        </Box>
                        
                        {/* Detail Pengaduan */}
                        <Box>
                            <CText fontWeight="extrabold" fontSize="lg" mb={3} color="blue.700">📝 Detail Pengaduan</CText>
                            <SimpleGrid columns={{ base: 1, md: 2 }} spacing={4}>
                                <DetailItem label="Kendala" value={report.kendala} />
                                <DetailItem 
                                    label="Tanggal Masuk" 
                                    value={report.created_at ? format(new Date(report.created_at), 'dd MMM yyyy, HH:mm') : '-'} 
                                />
                                <DetailItem label="Status Saat Ini" value={report.status.toUpperCase()} />
                            </SimpleGrid>
                        </Box>

                        {/* Deskripsi */}
                        <Box>
                            <CText fontWeight="extrabold" fontSize="lg" mb={2} color="blue.700">💬 Deskripsi</CText>
                            <Box p={3} border="1px solid" borderColor="gray.200" borderRadius="md" bg="white">
                                <CText whiteSpace="pre-wrap">{report.deskripsi || '*Tidak ada deskripsi.*'}</CText>
                            </Box>
                        </Box>
                        
                        {/* Tindak Lanjut & Update Status */}
                        <Box pt={4} borderTop="1px solid" borderColor="gray.200">
                            <CText fontWeight="extrabold" fontSize="xl" mb={4} color="green.600">🛠️ Tindak Lanjut & Update Status</CText>
                            
                            <FormControl id="status" isRequired mb={4}>
                                <FormLabel fontWeight="bold">Ubah Status *</FormLabel>
                                <Select value={status} onChange={(e) => setStatus(e.target.value)} placeholder="Pilih Status Baru">
                                    <option value="baru">Baru (Menunggu Proses)</option>
                                    <option value="diproses">Diproses</option>
                                    <option value="selesai">Selesai</option>
                                </Select>
                            </FormControl>

                            <FormControl id="catatanAdmin" isRequired>
                                <FormLabel fontWeight="bold">Catatan/Hasil Tindak Lanjut Admin *</FormLabel>
                                <Textarea value={catatanAdmin} onChange={(e) => setCatatanAdmin(e.target.value)} placeholder="Masukkan hasil tindak lanjut..." rows={4}/>
                            </FormControl>
                            
                            {showWarning && (
                                <Alert status="warning" mt={3} borderRadius="md">
                                    <AlertIcon />
                                    Harap wajib mengisi **Catatan Hasil Tindak Lanjut Admin** untuk status **'Selesai'**.
                                </Alert>
                            )}
                        </Box>
                    </VStack>
                </ModalBody>

                <ModalFooter bg="gray.100" borderBottomRadius="xl">
                    <Button colorScheme="blue" mr={3} onClick={handleUpdateStatus} isLoading={isUpdating} loadingText="Menyimpan" leftIcon={<FaRegCheckCircle />}>
                        Simpan Perubahan
                    </Button>
                    <Button variant="ghost" onClick={onClose}>Batal</Button>
                </ModalFooter>
            </ModalContent>
        </Modal>
    );
}