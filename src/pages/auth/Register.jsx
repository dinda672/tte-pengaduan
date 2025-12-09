import { useState } from "react"
import { supabase } from "../../services/supabaseClient"
import { Box, Input, Button, VStack, Heading, Text } from "@chakra-ui/react"
import { useNavigate } from "react-router-dom"

export default function Register() {
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [confirmPassword, setConfirmPassword] = useState("")
  const [loading, setLoading] = useState(false)
  const navigate = useNavigate()

  const handleRegister = async () => {
    if (!email || !password) {
      alert("Email dan password wajib diisi.")
      return
    }

    if (password !== confirmPassword) {
      alert("Konfirmasi password tidak cocok.")
      return
    }

    setLoading(true)

    const { error } = await supabase.auth.signUp({
      email,
      password,
    })

    setLoading(false)

    if (error) {
      alert(error.message)
    } else {
      alert("Pendaftaran berhasil! Silakan cek email untuk verifikasi akun Anda.")
      navigate("/login")
    }
  }

  return (
    <Box minH="100vh" display="flex" justifyContent="center" alignItems="center" bg="gray.50">
      <VStack bg="white" p={8} rounded="xl" shadow="lg" spacing={4} width="sm">
        <Heading size="md" color="blue.700">
          Daftar Akun Pengaduan TTE
        </Heading>
        <Text fontSize="sm" color="gray.500">
          Silakan isi data berikut untuk membuat akun baru
        </Text>
        <Input
          placeholder="Email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />
        <Input
          type="password"
          placeholder="Password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />
        <Input
          type="password"
          placeholder="Konfirmasi Password"
          value={confirmPassword}
          onChange={(e) => setConfirmPassword(e.target.value)}
        />
        <Button
          colorScheme="teal"
          width="full"
          onClick={handleRegister}
          isLoading={loading}
        >
          Daftar Akun
        </Button>
        <Button
          variant="link"
          colorScheme="blue"
          onClick={() => navigate("/login")}
        >
          Sudah punya akun? Login di sini
        </Button>
      </VStack>
    </Box>
  )
}
