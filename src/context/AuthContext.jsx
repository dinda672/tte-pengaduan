import { createContext, useContext, useState, useEffect } from 'react';
import { supabase } from '../services/supabaseClient'; 

const AuthContext = createContext();

export const useAuth = () => useContext(AuthContext);

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null);
    const [userRole, setUserRole] = useState(null); 
    const [loading, setLoading] = useState(true); 

    const getRole = async (userId) => {
        if (!userId) {
            setUserRole(null);
            return;
        }
        try {
            // Ambil kolom 'role' dari tabel 'users'
            const { data } = await supabase
                .from('users') 
                .select('role')
                .eq('id', userId)
                .single();

            // Atur role. Jika data tidak ditemukan, default ke 'user'.
            setUserRole(data ? data.role : 'user'); 

        } catch (error) {
            // Jika ada error (misalnya koneksi atau RLS)
            console.error("Gagal mengambil role:", error);
            setUserRole('user'); // Defaultkan ke 'user' agar aplikasi tidak stuck
        }
    }
    
    useEffect(() => {
        let isMounted = true; 

        // Fungsi utama untuk menangani sesi dan role
        async function handleSession(session) {
            if (!isMounted) return;

            const currentUser = session?.user ?? null;
            setUser(currentUser);
            
            if (currentUser) {
                // Panggil role, tunggu sampai selesai
                await getRole(currentUser.id); 
            } else {
                setUserRole(null);
            }
            // Set loading=false HANYA setelah semua proses (auth & role) selesai
            setLoading(false); 
        }

        // Ambil sesi awal
        supabase.auth.getSession().then(({ data: { session } }) => {
            handleSession(session);
        });

        // Listener untuk perubahan sesi
        const { data: listener } = supabase.auth.onAuthStateChange((event, session) => {
             // Penting: Set loading=true lagi sebelum memproses perubahan sesi
             setLoading(true); 
             handleSession(session);
        });

        return () => {
            isMounted = false;
            listener?.subscription.unsubscribe();
        };
    }, []);

    const value = {
        user,
        loading,
        userRole, 
        signOut: () => supabase.auth.signOut(), 
    };

    return (
        <AuthContext.Provider value={value}>
            {children}
        </AuthContext.Provider>
    );
};