import { useState } from "react";
import {
  Box,
  Button,
  Flex,
  Heading,
  Input,
  InputGroup,
  InputLeftElement,
  Stack,
  Text,
  Divider,
  useToast,
} from "@chakra-ui/react";
import { motion } from "framer-motion";
import { AtSignIcon, LockIcon } from "@chakra-ui/icons";
import { FcGoogle } from "react-icons/fc";
import { Link, useNavigate, Navigate } from "react-router-dom"; // Tambahkan Navigate
import { supabase } from "../../services/supabaseClient";
import { useAuth } from "../../context/AuthContext"; // Import useAuth

const MotionBox = motion(Box);

export default function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const toast = useToast();
  // const navigate = useNavigate(); // useNavigate tidak diperlukan untuk redirect otomatis

  // --- 🎯 LOGIC KRITIS: Redirect Otomatis Berdasarkan Role ---
  const { user, userRole, loading: authLoading } = useAuth();

  // Jika AuthContext masih memuat, tampilkan loading.
  if (authLoading) {
    return (
      <Flex minH="100vh" align="center" justify="center">
        <Text>Memuat sesi...</Text>
      </Flex>
    );
  }

  // Jika user SUDAH login dan role sudah teridentifikasi, lakukan redirect.
  if (user && userRole) {
    if (userRole === "admin") {
      // Redirect ke Admin Dashboard
      return <Navigate to="/admin/dashboard" replace />;
    } else {
      // Redirect ke User Dashboard
      return <Navigate to="/user/dashboard" replace />;
    }
  }
  // -------------------------------------------------------------

  // =============================================
  // LOGIN EMAIL + PASSWORD
  // =============================================
  const handleLogin = async () => {
    setLoading(true);

    const { error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (error) {
      setLoading(false);
      // Tampilkan notifikasi error Supabase
      toast({
        title: "Login Gagal",
        description: error.message || "Email atau password tidak cocok/belum terdaftar.",
        status: "error",
        duration: 5000,
        isClosable: true,
      });
      return;
    }
    
    // TIDAK ADA LOGIC REDIRECT DI SINI.
    // Logic redirect akan ditangani oleh 'if (user && userRole)' di atas,
    // setelah AuthContext selesai mengambil data user dan role.
    
    // Memberi sedikit waktu untuk AuthContext update (opsional, tapi disarankan)
    // TAPI karena kita akan redirect, kita biarkan loading tetap true sampai redirect terjadi.
    
    toast({
      title: "Login berhasil",
      description: `Selamat datang, ${email}`,
      status: "success",
      duration: 3000,
      isClosable: true,
    });
  };

  // =================================================
  // LOGIN GOOGLE
  // =================================================
  const handleGoogleLogin = async () => {
    setLoading(true);
    const { error } = await supabase.auth.signInWithOAuth({
      provider: "google",
      // Jangan tambahkan redirectTo di sini. Biarkan AuthContext menangani callback
    });
    // setLoading(false); // Supabase akan menangani redirect sendiri, jadi biarkan loading
    
    if (error) {
      setLoading(false);
      toast({
        title: "Gagal login Google",
        description: error.message,
        status: "error",
        duration: 4000,
        isClosable: true,
      });
    }
  };

  // =================================================

  return (
    <Flex
      minH="100vh"
      align="center"
      justify="center"
      bgGradient="linear(to-br, blue.100, purple.100)"
      position="relative"
      overflow="hidden"
    >
      {/* Background Animation */}
      <MotionBox
        position="absolute"
        w="400px"
        h="400px"
        bg="purple.300"
        rounded="full"
        filter="blur(100px)"
        opacity={0.4}
        animate={{
          x: [0, 50, -50, 0],
          y: [0, -30, 30, 0],
        }}
        transition={{ duration: 10, repeat: Infinity }}
      />

      {/* Login Card */}
      <MotionBox
        bg="whiteAlpha.900"
        p={8}
        rounded="2xl"
        shadow="2xl"
        backdropFilter="blur(8px)"
        w={{ base: "90%", md: "400px" }}
        textAlign="center"
        zIndex={2}
        initial={{ y: 30, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.6 }}
      >
        <Heading size="lg" color="blue.700" mb={2}>
          Login Pengaduan TTE
        </Heading>
        <Text fontSize="sm" color="gray.600" mb={6}>
          Masuk untuk melanjutkan ke sistem pengaduan teknis
        </Text>

        <Stack spacing={4}>
          {/* Email */}
          <InputGroup>
            <InputLeftElement pointerEvents="none">
              <AtSignIcon color="gray.400" />
            </InputLeftElement>
            <Input
              type="email"
              placeholder="Email"
              focusBorderColor="blue.400"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              isDisabled={loading || authLoading}
            />
          </InputGroup>

          {/* Password */}
          <InputGroup>
            <InputLeftElement pointerEvents="none">
              <LockIcon color="gray.400" />
            </InputLeftElement>
            <Input
              type="password"
              placeholder="Password"
              focusBorderColor="blue.400"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              isDisabled={loading || authLoading}
            />
          </InputGroup>

          {/* Button Login */}
          <Button
            colorScheme="blue"
            size="md"
            w="full"
            onClick={handleLogin}
            isLoading={loading}
            isDisabled={loading || authLoading}
          >
            Login
          </Button>

          <Divider />

          {/* Google Login */}
          <Button
            leftIcon={<FcGoogle />}
            variant="outline"
            size="md"
            w="full"
            borderColor="gray.300"
            _hover={{ bg: "gray.100" }}
            onClick={handleGoogleLogin}
            isDisabled={loading || authLoading}
          >
            Login dengan Google
          </Button>
        </Stack>

        <Text fontSize="sm" mt={4}>
          Belum punya akun?{" "}
          <Text
            as={Link}
            to="/register"
            color="blue.600"
            fontWeight="semibold"
          >
            Daftar di sini
          </Text>
        </Text>
      </MotionBox>
    </Flex>
  );
}