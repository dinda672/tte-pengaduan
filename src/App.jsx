import {
  BrowserRouter as Router,
  Routes,
  Route,
} from "react-router-dom";
import { ChakraProvider } from "@chakra-ui/react";
import { AuthProvider } from "./context/AuthContext";

// 1. IMPORT ADMIN
import DashboardAdmin from "./pages/admin/DashboardAdmin";
import ReportDetail from "./pages/admin/components/ReportDetail"; 
import ReportList from "./pages/admin/components/ReportList"; 
import AdminRoute from "./middleware/AdminRoute"; // Middleware khusus Admin (Role Check)

// 2. IMPORT USER & PUBLIC
import LandingPage from "./pages/LandingPage";
import DashboardUser from "./pages/user/DashboardUser";
import ProtectedRoute from "./middleware/ProtectedRoute"; // Middleware dasar (Login Check)
import Login from "./pages/auth/Login"; // Halaman Login tunggal
import Register from "./pages/auth/Register";


export default function App() {
  return (
    <ChakraProvider>
      <AuthProvider>
        <Router>
          <Routes>
            {/* ========================================= */}
            {/* 1. RUTE PUBLIC */}
            {/* ========================================= */}
            <Route path="/" element={<LandingPage />} />
            <Route path="/login" element={<Login />} /> 
            <Route path="/register" element={<Register />} />
            
            {/* ========================================= */}
            {/* 2. RUTE ADMIN (Role Protected) */}
            {/* ========================================= */}
            
            {/* Jika user mengakses /admin tanpa login, dia akan di-redirect ke /login.
                Jika login, AdminRoute akan mengecek role di tabel 'users'. */}
            <Route path="/admin" element={<AdminRoute />}>
              <Route index element={<DashboardAdmin />} /> 
              <Route path="dashboard" element={<DashboardAdmin />} />
              <Route path="report/:id" element={<ReportDetail />} /> 
              <Route path="list" element={<ReportList />} /> 
            </Route>

            {/* ========================================= */}
            {/* 3. RUTE USER (Login Protected) */}
            {/* ========================================= */}
            {/* ProtectedRoute hanya memastikan user sudah login. */}
            <Route path="/user" element={<ProtectedRoute />}>
              <Route index element={<DashboardUser />} />
              <Route path="dashboard" element={<DashboardUser />} />
            </Route>
            
            {/* RUTE 404 */}
            <Route path="*" element={<LandingPage />} />
          </Routes>
        </Router>
      </AuthProvider>
    </ChakraProvider>
  );
}