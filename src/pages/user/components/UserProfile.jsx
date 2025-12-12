import { useState, useEffect } from "react";
import {
    Box, Input, Button, FormControl, FormLabel, Heading, VStack, useToast, Center, Spinner,
    Text as CText // ⬅️ Menggunakan alias CText untuk menghindari konflik DOM
} from "@chakra-ui/react";
import { supabase } from "../../../services/supabaseClient";

export default function UserProfile({ user }) { 
    const toast = useToast();
    
    // 💡 TAMBAHKAN INSTANSI DAN JABATAN DI STATE PROFIL
    const [profile, setProfile] = useState({
        name: user?.user_metadata?.name || '', 
        phone: user?.phone || '', 
        instansi: "", // 💡 BARU
        jabatan: "",  // 💡 BARU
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

        // 💡 TAMBAHKAN INSTANSI DAN JABATAN DI SELECT QUERY
        const { data, error } = await supabase
            .from('profiles')
            .select(`name, phone, instansi, jabatan, kecamatan, desa`) // 💡 SELECT BARU
            .eq('id', user.id)
            .single();

        if (error && error.code !== 'PGRST116') {
            console.error("Error fetching profile:", error);
        } else if (data) {
            setProfile(prev => ({
                ...prev,
                name: data.name || prev.name,
                phone: data.phone || prev.phone,
                instansi: data.instansi || '', // 💡 UPDATE STATE INSTANSI
                jabatan: data.jabatan || '',   // 💡 UPDATE STATE JABATAN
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
        
        // 💡 TAMBAHKAN INSTANSI DAN JABATAN DI PAYLOAD UPDATE
        const updates = {
            id: user.id,
            name: profile.name,
            phone: profile.phone,
            instansi: profile.instansi, // 💡 PAYLOAD BARU
            jabatan: profile.jabatan,   // 💡 PAYLOAD BARU
            kecamatan: profile.kecamatan,
            desa: profile.desa,
            updated_at: new Date(),
        };

        const { error } = await supabase.from('profiles').upsert(updates, {
            onConflict: 'id',
        });

        if (error) {
            toast({ 
                title: "Gagal menyimpan", 
                description: `Gagal menyimpan: ${error.message}`, 
                status: "error" 
            });
            console.error(error); // Tampilkan error di console untuk debug
        } else {
            toast({ title: "Profil berhasil diperbarui", status: "success" });
        }
        setSaving(false);
    };
    

    if (loading) {
        return (
            <Center py={10}>
                <Spinner size="lg" />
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

                {/* 💡 FORM CONTROL BARU: INSTANSI 💡 */}
                <FormControl>
                    <FormLabel>Instansi</FormLabel>
                    <Input name="instansi" value={profile.instansi} onChange={handleChange} placeholder="Contoh: Diskominfo TTE" />
                </FormControl>

                {/* 💡 FORM CONTROL BARU: JABATAN 💡 */}
                <FormControl>
                    <FormLabel>Jabatan</FormLabel>
                    <Input name="jabatan" value={profile.jabatan} onChange={handleChange} placeholder="Contoh: Staf Teknis" />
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