import {
  Box, Flex, VStack, HStack, Icon, Text, Avatar, Button, Heading, Center, Spinner,
} from "@chakra-ui/react";
import { motion } from "framer-motion";
import { useState } from "react";
import {
  FiUser, FiEdit, FiList, FiMessageCircle, FiLogOut, FiSettings,
} from "react-icons/fi";
import { useNavigate } from "react-router-dom";

import { useAuth } from "../../context/AuthContext"; 

// Import Komponen Anak
import UserProfile from "./components/UserProfile";
import CreateReport from "./components/CreateReport";
import ReportHistory from "./components/ReportHistory";
import LiveChat from "./components/LiveChat"; // Asumsi komponen ini ada

const MotionBox = motion(Box);

export default function DashboardUser() { 
  const { user, loading, signOut } = useAuth(); 
  
  // Set default menu ke "profile" agar halaman tidak kosong saat dimuat
  const [activeMenu, setActiveMenu] = useState("profile"); 
  const navigate = useNavigate();
  
  const handleLogout = async () => {
    await signOut(); 
    navigate("/");
  };

  const menus = [
    { id: "profile", label: "Profil", icon: FiUser },
    { id: "report", label: "Buat Pengaduan", icon: FiEdit },
    { id: "history", label: "Riwayat", icon: FiList },
    { id: "chat", label: "Live Chat", icon: FiMessageCircle },
  ];

  // Penanganan Loading dan Redirect
  if (loading) {
    return (
      <Center h="100vh" w="full">
        <Spinner size="xl" color="blue.500" />
        <Text ml={4} color="gray.600">Memuat Dashboard...</Text>
      </Center>
    );
  }

  if (!user) {
    navigate("/login", { replace: true });
    return null; 
  }
  
  return (
    <Flex bg="gray.50" minH="100vh" w="full">
      {/* === SIDEBAR === */}
      <Box
        w={{ base: "80px", md: "260px" }}
        bgGradient="linear(to-b, blue.800, blue.600)"
        color="white"
        py={6}
        px={4}
        display="flex"
        flexDir="column"
        justifyContent="space-between"
        boxShadow="lg"
      >
        <Box>
          <Heading
            fontSize={{ base: "md", md: "xl" }}
            textAlign="center"
            mb={8}
            letterSpacing="wide"
          >
            💼 Diskominfo TTE
          </Heading>

          <VStack align="stretch" spacing={2}>
            {menus.map((menu) => (
              <Button
                key={menu.id}
                leftIcon={<Icon as={menu.icon} boxSize={5} />}
                justifyContent={{ base: "center", md: "flex-start" }}
                bg={activeMenu === menu.id ? "blue.500" : "transparent"}
                _hover={{ bg: "blue.500" }}
                onClick={() => setActiveMenu(menu.id)}
                color="white"
                size="lg"
                fontWeight="medium"
                transition="all 0.2s"
              >
                <Text display={{ base: "none", md: "inline" }}>
                  {menu.label}
                </Text>
              </Button>
            ))}
          </VStack>
        </Box>

        <Button
          mt={8}
          leftIcon={<FiLogOut />}
          variant="ghost"
          color="white"
          _hover={{ bg: "blue.500" }}
          onClick={handleLogout}
        >
          <Text display={{ base: "none", md: "inline" }}>Logout</Text>
        </Button>
      </Box>

      {/* === KONTEN UTAMA === */}
      <MotionBox
        flex="1"
        p={8}
        bg="white"
        rounded="xl"
        shadow="sm"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        ml={4}
      >
        {/* HEADER */}
        <Flex
          align="center"
          justify="space-between"
          mb={8}
          borderBottom="1px solid"
          borderColor="gray.200"
          pb={3}
        >
          <Box>
            <Heading size="md" color="blue.700">
              Dashboard Pengaduan
            </Heading>
            <Text color="gray.500" fontSize="sm">
              Selamat datang, {user?.email} 
            </Text>
          </Box>
          <HStack spacing={3}>
            <Avatar size="sm" name={user?.email} /> 
            <Icon as={FiSettings} boxSize={5} color="gray.500" />
          </HStack>
        </Flex>

        {/* KONTEN BERDASARKAN MENU */}
        <MotionBox
          key={activeMenu}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3 }}
        >
          {activeMenu === "profile" && <UserProfile user={user} />}
          {activeMenu === "report" && <CreateReport user={user} />}
          {activeMenu === "history" && <ReportHistory user={user} />}
          {activeMenu === "chat" && <LiveChat user={user} />}
        </MotionBox>
      </MotionBox>
    </Flex>
  );
}