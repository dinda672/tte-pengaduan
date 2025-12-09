import { useEffect, useState } from "react";
import { supabase } from "../../../services/supabaseClient"; 
import { 
    Box, 
    Spinner, 
    Table, 
    Thead, 
    Tbody, 
    Tr, 
    Th, 
    Td, 
    Tag, 
    Center,
    Text as CText,
    Heading,
    Icon,
    HStack // PASTIKAN ADA
} from "@chakra-ui/react";
import { format } from 'date-fns';
import { FaClipboardList, FaRegCheckCircle, FaHourglassHalf, FaSyncAlt } from 'react-icons/fa';

export default function ReportHistory({ user }) {
    const [riwayat, setRiwayat] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        if (user && user.id) {
            fetchRiwayat(user.id);
        } else if (!user) {
            setRiwayat([]); 
            setLoading(false); 
        }
    }, [user]);

    async function fetchRiwayat(userId) {
        setLoading(true);
        
        const { data, error } = await supabase
            .from("pengaduan")
            .select("*, catatan_admin") 
            .eq("user_id", userId)
            .order("created_at", { ascending: false });

        if (!error) {
             setRiwayat(data);
        } else {
             console.error("Error fetching history:", error.message);
             setRiwayat([]);
        }

        setLoading(false);
    }
    
    const getStatusColor = (status) => {
        switch (status) {
            case 'selesai': return 'green';
            case 'diproses': return 'blue';
            case 'baru': return 'orange';
            default: return 'gray';
        }
    }

    const getStatusIcon = (status) => {
        switch (status) {
            case 'selesai': return FaRegCheckCircle;
            case 'diproses': return FaSyncAlt;
            case 'baru': return FaHourglassHalf;
            default: return FaClipboardList;
        }
    }

    return (
        <Box p={6} rounded="xl" bg="white" shadow="lg">
            <HStack mb={4} spacing={3} alignItems="center"> {/* <-- Penggunaan HStack */}
                <Icon as={FaClipboardList} w={6} h={6} color="blue.600" />
                <Heading size="lg" color="gray.700">Riwayat Pengaduan</Heading>
            </HStack>
            <CText fontWeight="medium" fontSize="md" mb={6} color="gray.600">
                Laporan Anda ({user?.email})
            </CText>

            {loading ? (
                <Center py={10}><Spinner size="lg" color="blue.500" /></Center>
            ) : riwayat.length === 0 ? (
                <Center p={10} bg="gray.50" rounded="md">
                    <CText fontSize="lg" color="gray.500">
                        Tidak ada riwayat pengaduan yang ditemukan.
                    </CText>
                </Center>
            ) : (
                <Box overflowX="auto"> 
                    <Table variant="simple" size="md">
                        <Thead bg="gray.100">
                            <Tr>
                                <Th w="5%" color="gray.700">No.</Th> 
                                <Th w="25%" color="gray.700">Kendala</Th>
                                <Th w="15%" color="gray.700">Lokasi</Th>
                                <Th w="15%" color="gray.700">Status</Th>
                                <Th w="30%" color="gray.700">Hasil Tindak Lanjut Admin</Th>
                                <Th w="10%" color="gray.700">Tanggal Masuk</Th>
                            </Tr>
                        </Thead>
                        <Tbody>
                            {riwayat.map((item, index) => (
                                <Tr key={item.id} _hover={{ bg: 'blue.50' }}>
                                    <Td fontWeight="semibold">{index + 1}</Td>
                                    <Td>{item.kendala}</Td>
                                    <Td fontSize="sm" color="gray.600">
                                        {item.desa || item.kecamatan || 'N/A'}
                                    </Td>
                                    <Td>
                                        <Tag 
                                            colorScheme={getStatusColor(item.status)} 
                                            size="md"
                                            borderRadius="full"
                                            leftIcon={<Icon as={getStatusIcon(item.status)} />}
                                        >
                                            {item.status.toUpperCase()}
                                        </Tag>
                                    </Td>
                                    
                                    <Td>
                                        {item.catatan_admin ? (
                                            <CText noOfLines={3} fontSize="sm" color="gray.700">
                                                {item.catatan_admin}
                                            </CText>
                                        ) : (
                                            <CText fontSize="sm" color="orange.500" fontStyle="italic">
                                                Menunggu Proses Admin
                                            </CText>
                                        )}
                                    </Td>
                                    
                                    <Td fontSize="xs" color="gray.500">
                                        {format(new Date(item.created_at), 'dd/MM/yyyy HH:mm')}
                                    </Td>
                                </Tr>
                            ))}
                        </Tbody>
                    </Table>
                </Box>
            )}
        </Box>
    );
}