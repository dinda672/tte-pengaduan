import { 
    Box, 
    Button, 
    Flex, 
    Heading, 
    Image, // Tetap gunakan Image untuk MotionImage
    Stack, 
    Text, 
    HStack 
} from "@chakra-ui/react";
import { motion } from "framer-motion";
import { Link, useNavigate } from "react-router-dom"; 
import { useEffect } from "react"; 
import { useAuth } from "../context/AuthContext"; 

// Menggunakan MotionImage dari Image Chakra untuk animasi
const MotionImage = motion(Image); 

// Hapus DigitalStatementSVG yang berisi kode SVG panjang

export default function LandingPage() {
    const { user, loading } = useAuth();
    const navigate = useNavigate();

    // LOGIKA PENGALIHAN SESI (TIDAK BERUBAH)
    useEffect(() => {
        if (!loading) {
            if (user) {
                // Alihkan ke dashboard user jika user terdeteksi
                navigate('/user/dashboard', { replace: true }); 
            }
        }
    }, [user, loading, navigate]);


    // TAMPILAN LOADING (TIDAK BERUBAH)
    if (loading) {
        return (
            <Flex justify="center" align="center" minH="100vh">
                <Stack spacing={4} align="center">
                    <Text fontSize="xl">Memverifikasi sesi, mohon tunggu...</Text>
                </Stack>
            </Flex>
        );
    }
    
    // TAMPILAN UTAMA
    return (
        <Box bgGradient="linear(to-b, gray.50, blue.50)" minH="100vh" display="flex" flexDirection="column">
            
            {/* HEADER / NAVBAR */}
            <Flex
                as="header"
                justify="space-between"
                align="center"
                bg="blue.800" 
                color="white"
                px={{ base: 4, md: 10 }}
                py={4}
                shadow="lg"
            >
                <HStack spacing={3}>
                    <Heading size="md" letterSpacing="wide" fontWeight="extrabold">
                        PENGADUAN TEKNIS TTE
                    </Heading>
                    <Text fontSize="sm" color="blue.300" borderLeft="1px solid" pl={3}>
                        Diskominfo Indramayu
                    </Text>
                </HStack>
                
                <Flex gap={4} align="center">
                    <Button as={Link} to="/" variant="ghost" color="white" _hover={{ bg: "blue.700" }}>
                        Beranda
                    </Button>
                    <Button as={Link} to="/login" colorScheme="orange" size="md" borderRadius="lg" shadow="md">
                        Login
                    </Button>
                </Flex>
            </Flex>

            {/* MAIN CONTENT / HERO SECTION */}
            <Flex
                as="main"
                flex="1"
                direction={{ base: "column-reverse", md: "row" }} 
                align="center"
                justify="center"
                px={{ base: 6, md: 16 }}
                py={{ base: 10, md: 20 }}
                gap={16}
                maxW="7xl"
                mx="auto"
            >
                {/* ILLUSTRATION (Menggunakan MotionImage dengan path lokal) */}
                <Box flex="1" maxW={{ base: "300px", md: "480px" }}>
                    <MotionImage
                        // ⬅️ KOREKSI: Menggunakan path relatif ke folder public/images
                        src="/images/landingpage.png" 
                        alt="Ilustrasi Pengaduan Dokumen Digital TTE"
                        objectFit="contain"
                        w="full"
                        h="auto"
                        animate={{ y: [5, 9, 0] }}
                        transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
                    />
                </Box>

                {/* TEXT CONTENT */}
                <Stack spacing={7} maxW="lg" flex="1">
                    <Heading 
                        color="blue.800" 
                        fontWeight="extrabold"
                        size={{ base: "2xl", md: "3xl" }}
                    >
                        Sistem Pengaduan Teknis <Text as="span" color="orange.500">TTE</Text>
                    </Heading>
                    <Text color="gray.700" fontSize="xl" lineHeight="tall">
                        Selamat datang di layanan resmi Diskominfo Indramayu. Sampaikan laporan Anda terkait kendala teknis Sistem Informasi dan Tanda Tangan Elektronik (TTE) di sini.
                    </Text>

                    <Flex gap={4} mt={6}>
                        <Button 
                            colorScheme="blue" 
                            as={Link} 
                            to="/login" 
                            size="lg" 
                            px={10} 
                            py={7} // Ukuran tombol lebih lebar
                            borderRadius="lg"
                            shadow="lg"
                            _hover={{ bg: "blue.600", transform: "translateY(-2px)" }}
                            transition="all 0.2s"
                        >
                            Buat Pengaduan
                        </Button>
                        <Button 
                            colorScheme="orange" 
                            as={Link} 
                            to="/register" 
                            size="lg" 
                            px={10} 
                            py={7} // Ukuran tombol lebih lebar
                            variant="outline"
                            borderRadius="lg"
                            shadow="lg"
                            _hover={{ bg: "orange.50", color: "orange.700", transform: "translateY(-2px)" }}
                            transition="all 0.2s"
                        >
                            Daftar Akun
                        </Button>
                    </Flex>
                </Stack>
            </Flex>

            {/* FOOTER */}
            <Box as="footer" bg="blue.900" color="white" py={4} textAlign="center" mt="auto">
                <Text fontSize="sm">
                    © {new Date().getFullYear()} Pemerintah Kabupaten Indramayu – Diskominfo.
                    <br />
                    Sistem Pengaduan Teknis TTE. Dibuat dengan 💙 oleh Dinda Mulyasari
                </Text>
            </Box>
        </Box>
    );
}