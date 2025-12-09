import { useState, useEffect } from "react";
import {
  Box, Input, Button, FormControl, FormLabel, Heading, VStack, useToast, Center, Spinner,
  Text as CText // ⬅️ Menggunakan alias CText untuk menghindari konflik DOM
} from "@chakra-ui/react";
import { supabase } from "../../../services/supabaseClient";

export default function UserProfile({ user }) { 
  const toast = useToast();
  
  const [profile, setProfile] = useState({
    name: user?.user_metadata?.name || '', 
    phone: user?.phone || '', 
    kecamatan: "",
    desa: "",
  });

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    fetchProfile();
  }, [user]);

  async function fetchProfile() {
    if (!user || !user.id) return;
    setLoading(true);

    const { data, error } = await supabase
      .from('profiles')
      .select(`name, phone, kecamatan, desa`)
      .eq('id', user.id)
      .single();

    if (error && error.code !== 'PGRST116') {
      console.error("Error fetching profile:", error);
    } else if (data) {
      setProfile(prev => ({
        ...prev,
        name: data.name || prev.name,
        phone: data.phone || prev.phone,
        kecamatan: data.kecamatan || prev.kecamatan,
        desa: data.desa || prev.desa,
      }));
    }
    setLoading(false);
  }

  const handleChange = (e) => {
    setProfile({ ...profile, [e.target.name]: e.target.value });
  };
  
  const handleSave = async () => {
    if (!user || !user.id) return;
    setSaving(true);
    
    const updates = {
      id: user.id,
      name: profile.name,
      phone: profile.phone,
      kecamatan: profile.kecamatan,
      desa: profile.desa,
      updated_at: new Date(),
    };

    const { error } = await supabase.from('profiles').upsert(updates, {
        onConflict: 'id',
    });

    if (error) {
      toast({ title: "Gagal menyimpan", description: error.message, status: "error" });
    } else {
      toast({ title: "Profil berhasil diperbarui", status: "success" });
    }
    setSaving(false);
  };
  

  if (loading) {
    return (
      <Center py={10}>
        <Spinner size="lg" />
        {/* ⬇️ Menggunakan CText */}
        <CText ml={3}>Memuat data profil...</CText> 
      </Center>
    );
  }

  return (
    <Box p={6} rounded="xl" shadow="md">
      <Heading size="lg" mb={6} color="blue.600">
        👤 Kelola Profil Anda
      </Heading>

      <VStack spacing={5} align="stretch" maxW="md">
        <FormControl>
          <FormLabel>Email</FormLabel>
          <Input value={user?.email || 'N/A'} isReadOnly />
        </FormControl>

        <FormControl>
          <FormLabel>Nama Lengkap</FormLabel>
          <Input name="name" value={profile.name} onChange={handleChange} />
        </FormControl>
        
        <FormControl>
          <FormLabel>Nomor Telepon</FormLabel>
          <Input name="phone" value={profile.phone} onChange={handleChange} placeholder="08xxxx" />
        </FormControl>

        <FormControl>
          <FormLabel>Kecamatan</FormLabel>
          <Input name="kecamatan" value={profile.kecamatan} onChange={handleChange} />
        </FormControl>

        <FormControl>
          <FormLabel>Desa</FormLabel>
          <Input name="desa" value={profile.desa} onChange={handleChange} />
        </FormControl>

        <Button colorScheme="teal" onClick={handleSave} isLoading={saving} loadingText="Menyimpan">
          Simpan Profil
        </Button>
      </VStack>
    </Box>
  );
}