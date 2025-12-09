import { useState } from "react";
import {
  Box, Button, FormControl, FormLabel, Input, Textarea, Heading, VStack, useToast, Text
} from "@chakra-ui/react";
import { supabase } from "../../../services/supabaseClient";

export default function CreateReport({ user }) {
  const toast = useToast();
  const [form, setForm] = useState({
    nama: user?.email || '', 
    kecamatan: "",
    desa: "",
    kendala: "",
    deskripsi: "",
    lampiran: null,
  });

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleFile = (e) => {
    setForm({ ...form, lampiran: e.target.files[0] });
  };

  const handleSubmit = async () => {
    if (!user || !user.id) {
        toast({ title: "Error", description: "Sesi pengguna tidak valid.", status: "error" });
        return;
    }

    try {
      let lampiranPath = null;
      if (form.lampiran) {
        const { data, error } = await supabase.storage
          .from("lampiran")
          .upload(`reports/${user.id}-${Date.now()}`, form.lampiran);
          
        if (error) throw error;
        lampiranPath = data.path;
      }

      const { error: insertError } = await supabase.from("pengaduan").insert([
        {
          user_id: user.id,
          nama: form.nama,
          kecamatan: form.kecamatan,
          desa: form.desa,
          kendala: form.kendala,
          deskripsi: form.deskripsi,
          lampiran_url: lampiranPath,
          status: "baru",
        },
      ]);

      if (insertError) throw insertError;

      toast({ title: "Laporan berhasil dikirim!", status: "success", position: "top" });
      setForm({ nama: user.email, kecamatan: "", desa: "", kendala: "", deskripsi: "", lampiran: null });
    } catch (err) {
      toast({ title: "Gagal mengirim laporan", description: err.message, status: "error", position: "top" });
    }
  };

  return (
    <Box bg="white" p={8} rounded="xl" shadow="lg" maxW="full">
      <Heading size="lg" mb={6} color="blue.600">
        📝 Form Pengaduan Baru
      </Heading>

      <VStack spacing={5} align="stretch" maxW="md">
        <FormControl>
          <FormLabel>Nama / Email</FormLabel>
          <Input value={form.nama} isReadOnly />
        </FormControl>

        <FormControl isRequired>
          <FormLabel>Kecamatan</FormLabel>
          <Input name="kecamatan" value={form.kecamatan} onChange={handleChange} />
        </FormControl>

        <FormControl isRequired>
          <FormLabel>Desa</FormLabel>
          <Input name="desa" value={form.desa} onChange={handleChange} />
        </FormControl>

        <FormControl isRequired>
          <FormLabel>Kendala</FormLabel>
          <Input name="kendala" placeholder="Contoh: Tidak bisa login TTE" value={form.kendala} onChange={handleChange} />
        </FormControl>

        <FormControl isRequired>
          <FormLabel>Deskripsi Lengkap</FormLabel>
          <Textarea name="deskripsi" placeholder="Jelaskan kendala secara detail..." value={form.deskripsi} onChange={handleChange} />
        </FormControl>

        {/* ⬇️ Bagian ini telah dikoreksi */}
        <FormControl> 
          <FormLabel>Lampiran Bukti (Opsional)</FormLabel>
          <Input type="file" onChange={handleFile} />
          {form.lampiran && <Text fontSize="sm" color="gray.500" mt={1}>File terpilih: {form.lampiran.name}</Text>}
        </FormControl> 

        <Button colorScheme="blue" onClick={handleSubmit}>
          Kirim Pengaduan
        </Button>
      </VStack>
    </Box>
  );
}