import React from 'react';
import { 
    Table, Thead, Tbody, Tr, Th, Td, TableContainer, Tag, 
    Button, HStack, Text as CText, Flex, Icon
} from '@chakra-ui/react';
import { FaEye, FaTrashAlt, FaRegCheckCircle, FaHourglassHalf, FaSyncAlt } from 'react-icons/fa';
import { format } from 'date-fns';

// Helper functions 
const getStatusColor = (status) => {
    switch ((status || '').toLowerCase()) {
        case 'baru': return 'red';
        case 'menunggu proses': return 'orange';
        case 'diproses': return 'blue';
        case 'selesai': return 'green';
        default: return 'gray';
    }
};

const getStatusIcon = (status) => {
    switch ((status || '').toLowerCase()) {
        case 'selesai': return FaRegCheckCircle;
        case 'diproses': return FaSyncAlt;
        case 'baru': return FaHourglassHalf;
        case 'menunggu proses': return FaHourglassHalf;
        default: return null;
    }
}

const formatDate = (dateString) => {
    if (!dateString) return '-';
    try {
        return format(new Date(dateString), 'dd MMM yyyy, HH:mm');
    } catch (error) {
        return dateString;
    }
};

export default function ReportList({ reports, onViewDetail, onDelete }) { 
    if (!reports || reports.length === 0) {
        return (
            <Flex justify="center" align="center" p={10} bg="white" rounded="md" minH="200px" mt={4}>
                <CText fontSize="lg" color="gray.500" fontWeight="medium">Tidak ada pengaduan untuk ditampilkan.</CText>
            </Flex>
        );
    }

    return (
        <TableContainer borderRadius="xl" overflowX="auto" bg="white" shadow="md"> 
            <Table variant="simple" size="md" minW="full">
                <Thead>
                    <Tr bg="gray.100">
                        <Th w="3%">NO</Th> 
                        <Th w="20%">Kendala</Th>
                        <Th w="15%">Instansi</Th> 
                        <Th w="15%">Tanggal Masuk</Th>
                        <Th w="12%">Status</Th>
                        <Th w="15%" textAlign="center">Aksi</Th>
                    </Tr>
                </Thead>
                <Tbody>
                    {reports.map((report, index) => { 
                        const statusLower = (report.status || 'baru').toLowerCase();
                        const isSelesai = statusLower === 'selesai';

                        return (
                            <Tr key={report.id} _hover={{ bg: 'blue.50' }}>
                                <Td fontWeight="semibold" color="gray.700">{index + 1}</Td>

                                <Td>
                                    <CText noOfLines={1} title={report.kendala}>
                                        {report.kendala || 'Judul Tidak Tersedia'}
                                    </CText>
                                </Td>

                                {/* 💡 KOLOM INSTANSI */}
                                <Td fontSize="sm" color="gray.600">
                                    <CText noOfLines={1} fontWeight="medium" title={report.instansi}>
                                        {report.instansi || '-'}
                                    </CText>
                                </Td>

                                <Td fontSize="sm" color="gray.600">
                                    {formatDate(report.created_at)}
                                </Td>

                                <Td>
                                    <Tag 
                                        colorScheme={getStatusColor(statusLower)} 
                                        size="md"
                                        borderRadius="full"
                                        leftIcon={getStatusIcon(statusLower) ? <Icon as={getStatusIcon(statusLower)} /> : null}
                                        justifyContent="center"
                                    >
                                        {statusLower.toUpperCase()}
                                    </Tag>
                                </Td>

                                <Td textAlign="center">
                                    <HStack spacing={2} justifyContent="center">
                                        <Button size="sm" colorScheme="blue" leftIcon={<FaEye />}
                                            onClick={() => onViewDetail(report.id)} borderRadius="md">
                                            Detail
                                        </Button>
                                        
                                        <Button 
                                            size="sm" 
                                            colorScheme="red" 
                                            leftIcon={<FaTrashAlt />}
                                            onClick={() => onDelete && onDelete(report.id)}
                                            borderRadius="md"
                                            isDisabled={!isSelesai}
                                            opacity={!isSelesai ? 0.5 : 1}
                                            cursor={!isSelesai ? "not-allowed" : "pointer"}
                                            title={!isSelesai ? "Hapus hanya bisa dilakukan pada laporan berstatus 'Selesai'." : "Hapus laporan yang sudah selesai."}
                                        >
                                            Hapus
                                        </Button>
                                    </HStack>
                                </Td>
                            </Tr>
                        );
                    })}
                </Tbody>
            </Table>
        </TableContainer>
    );
}