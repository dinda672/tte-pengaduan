import { useState, useEffect } from "react"; 
import {
    Box, Button, FormControl, FormLabel, Input, Textarea, Heading, VStack, useToast, Text
} from "@chakra-ui/react";
import { supabase } from "../../../services/supabaseClient";

export default function CreateReport({ user }) {
    const toast = useToast();
    
    // ❌ KOREKSI: Mengganti 'profiles' menjadi 'profileData'
    const [profileData, setProfileData] = useState(null); 
    const [isLoading, setIsLoading] = useState(true); 

    const [form, setForm] = useState({
        nama: user?.email || '', 
        instansi: "",   
        jabatan: "",    
        kecamatan: "",
        desa: "",
        kendala: "",
        deskripsi: "",
        lampiran: null,
    });

    // --- FUNGSI: Ambil Data Profil ---
    const fetchProfile = async () => {
        if (!user || !user.id) return;
        setIsLoading(true);
        try {
            // ✅ SELECT SEMUA KOLOM BARU (name, instansi, jabatan, kecamatan, desa)
            const { data, error } = await supabase
                .from('profiles')
                .select('name, instansi, jabatan, kecamatan, desa') 
                .eq('id', user.id)
                .single(); 

            if (error && error.code !== 'PGRST116') {
                throw error;
            }

            if (data) {
                setProfileData(data);
                // Otomatis isi form state dengan data dari profil
                setForm((prevForm) => ({
                    ...prevForm,
                    nama: data.name || user.email,
                    instansi: data.instansi || '', 
                    jabatan: data.jabatan || '',   
                    kecamatan: data.kecamatan || '',
                    desa: data.desa || '',
                }));
            }

        } catch (err) {
            console.error("Gagal mengambil profil:", err);
            toast({ title: "Peringatan", description: "Gagal memuat data profil. Harap pastikan data profil terisi lengkap.", status: "warning" });
        } finally {
            setIsLoading(false);
        }
    };

    useEffect(() => {
        fetchProfile();
    }, [user]); 

    const handleChange = (e) => {
        setForm({ ...form, [e.target.name]: e.target.value });
    };

    const handleFile = (e) => {
        // Cek apakah ada file yang dipilih, lalu simpan objek File-nya
        if (e.target.files.length > 0) {
            setForm({ ...form, lampiran: e.target.files[0] });
        } else {
             setForm({ ...form, lampiran: null });
        }
    };

    const handleSubmit = async () => {
        if (!user || !user.id) {
            toast({ title: "Error", description: "Sesi pengguna tidak valid.", status: "error" });
            return;
        }

        // Validasi wajib diisi
        if (!form.kecamatan || !form.desa || !form.instansi || !form.jabatan || !form.kendala || !form.deskripsi) {
            toast({ title: "Error", description: "Data profil (Instansi, Jabatan, Kecamatan, Desa) dan deskripsi kendala wajib diisi.", status: "error" });
            return;
        }

        try {
            let lampiranPath = null;
            if (form.lampiran) {
                // Gunakan path yang unik
                const fileName = `reports/${user.id}-${Date.now()}-${form.lampiran.name}`;
                
                const { data, error } = await supabase.storage
                    .from("lampiran")
                    .upload(fileName, form.lampiran);
                    
                if (error) throw error;
                lampiranPath = data.path;
            }
            
            // ✅ PAYLOAD FINAL: Sudah mencakup semua kolom (termasuk email_pelapor)
            const newReport = {
                user_id: user.id,
                nama: form.nama, 
                email: user.email, // Pastikan kolom ini ada di Supabase
                instansi: form.instansi, 
                jabatan: form.jabatan,   
                kecamatan: form.kecamatan, 
                desa: form.desa, 
                kendala: form.kendala,
                deskripsi: form.deskripsi,
                lampiran_url: lampiranPath,
                status: "baru",
            };
            
            const { error: insertError } = await supabase.from("pengaduan").insert([newReport]);

            if (insertError) throw insertError;

            toast({ title: "Laporan berhasil dikirim!", status: "success", position: "top" });
            
            // Reset form
            setForm({ 
                nama: profileData?.name || user.email, 
                instansi: profileData?.instansi || '', 
                jabatan: profileData?.jabatan || '', 
                kecamatan: profileData?.kecamatan || '', 
                desa: profileData?.desa || '', 
                kendala: "", deskripsi: "", lampiran: null 
            });

        } catch (err) {
            // Tampilkan error Supabase yang spesifik jika ada
            let errorMessage = err.message;
            if (err.code === '23502') { // Error code for NOT NULL violation
                 errorMessage = "Data wajib ada yang kosong atau data profil tidak lengkap.";
            } else if (err.code && err.code.startsWith('PGRST')) {
                 errorMessage = `Database Error: ${err.message}. Pastikan semua kolom ada di tabel 'pengaduan'.`;
            }
            
            toast({ 
                title: "Gagal mengirim laporan", 
                description: errorMessage, 
                status: "error", 
                position: "top" 
            });
        }
    };

    if (isLoading) {
        return (
            <Box bg="white" p={8} rounded="xl" shadow="lg" maxW="full">
                <Text>Memuat data profil...</Text>
            </Box>
        );
    }

    // Tentukan apakah field harus ReadOnly (jika profileData sudah ada)
    const isProfileReadOnly = !!profileData; 
    const isFormDisabled = !form.kecamatan || !form.desa || !form.instansi || !form.jabatan;

    return (
        <Box bg="white" p={8} rounded="xl" shadow="lg" maxW="full">
            <Heading size="lg" mb={6} color="blue.600">
                📝 Form Pengaduan Baru
            </Heading>

            <VStack spacing={5} align="stretch" maxW="md">
                
                {/* Kolom Nama Lengkap & Email */}
                <FormControl>
                    <FormLabel>Nama Lengkap</FormLabel>
                    <Input value={form.nama} isReadOnly /> 
                </FormControl>
                <FormControl>
                    <FormLabel>Email</FormLabel>
                    <Input value={user?.email || 'N/A'} isReadOnly /> 
                </FormControl>

                {/* FORM INSTANSI (Pre-filled/Readonly dari Profile) */}
                <FormControl isRequired>
                    <FormLabel>Instansi</FormLabel>
                    <Input 
                        name="instansi" 
                        value={form.instansi} 
                        onChange={handleChange} 
                        isReadOnly={isProfileReadOnly} 
                        placeholder={!profileData ? "Isi Instansi di Profil dulu" : "Instansi Anda"}
                    />
                </FormControl>

                {/* FORM JABATAN (Pre-filled/Readonly dari Profile) */}
                <FormControl isRequired>
                    <FormLabel>Jabatan</FormLabel>
                    <Input 
                        name="jabatan" 
                        value={form.jabatan} 
                        onChange={handleChange} 
                        isReadOnly={isProfileReadOnly} 
                        placeholder={!profileData ? "Isi Jabatan di Profil dulu" : "Jabatan Anda"}
                    />
                </FormControl>

                {/* Kolom Kecamatan & Desa (Pre-filled/Readonly dari Profile) */}
                <FormControl isRequired>
                    <FormLabel>Kecamatan</FormLabel>
                    <Input 
                        name="kecamatan" 
                        value={form.kecamatan} 
                        onChange={handleChange} 
                        isReadOnly={isProfileReadOnly} 
                        placeholder={!profileData ? "Isi Kecamatan di Profil dulu" : ""}
                    />
                </FormControl>
                <FormControl isRequired>
                    <FormLabel>Desa</FormLabel>
                    <Input 
                        name="desa" 
                        value={form.desa} 
                        onChange={handleChange} 
                        isReadOnly={isProfileReadOnly} 
                        placeholder={!profileData ? "Isi Desa di Profil dulu" : ""}
                    />
                </FormControl>
                
                {/* Kolom Kendala dan Deskripsi */}
                <FormControl isRequired>
                    <FormLabel>Kendala</FormLabel>
                    <Input name="kendala" placeholder="Contoh: Tidak bisa login TTE" value={form.kendala} onChange={handleChange} />
                </FormControl>

                <FormControl isRequired>
                    <FormLabel>Deskripsi Lengkap</FormLabel>
                    <Textarea name="deskripsi" placeholder="Jelaskan kendala secara detail..." value={form.deskripsi} onChange={handleChange} />
                </FormControl>

                <FormControl> 
                    <FormLabel>Lampiran Bukti (Opsional)</FormLabel>
                    <Input type="file" onChange={handleFile} />
                    {form.lampiran && <Text fontSize="sm" color="gray.500" mt={1}>File terpilih: {form.lampiran.name}</Text>}
                </FormControl> 

                <Button 
                    colorScheme="blue" 
                    onClick={handleSubmit} 
                    isLoading={isLoading} 
                    disabled={isLoading || isFormDisabled}
                    loadingText="Mengirim"
                >
                    Kirim Pengaduan
                </Button>
                
                {isFormDisabled && !isLoading && (
                    <Text color="red.500" fontSize="sm">
                        Harap lengkapi data Instansi, Jabatan, Kecamatan, dan Desa di menu **Profil** terlebih dahulu.
                    </Text>
                )}
            </VStack>
        </Box>
    );
}