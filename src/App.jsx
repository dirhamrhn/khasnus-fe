import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';

// 1. Import Halaman Pengguna Biasa
import Login from './pages/Login';
import Daftar from './pages/Daftar';
import Beranda from './pages/Beranda';
import Eksplorasi from './pages/Eksplorasi';
import DetailResep from './pages/DetailResep'; 
import Favorit from './pages/Favorit';
import Profil from './pages/Profil';

// 2. Import Halaman Admin
// ⚠️ Catatan: Sesuaikan path ini dengan folder aslimu (apakah admin/admin atau admin saja)
import AdminLayout from './pages/admin/admin/AdminLayout';
import AdminDashboard from './pages/admin/admin/AdminDashboard';
import AdminResep from './pages/admin/admin/AdminResep';
import AdminPengguna from './pages/admin/admin/AdminPengguna';
import AdminWilayah from './pages/admin/admin/AdminWilayah';

// 👈 TAMBAHKAN IMPORT PROTECTED ROUTE DI SINI
import ProtectedRoute from './components/ProtectedRoute'; 

function App() {
  return (
    <Router>
      <Routes>
        {/* ==============================
            RUTE BEBAS AKSES (TANPA LOGIN)
            ============================== */}
        <Route path="/" element={<Login />} />
        <Route path="/login" element={<Login />} />
        <Route path="/daftar" element={<Daftar />} />

        {/* ==============================
            🛡️ RUTE PENGGUNA BIASA (USER BERISI PROTEKSI)
            ============================== */}
        <Route element={<ProtectedRoute roleRequired="user" />}>
          <Route path="/beranda" element={<Beranda />} />
          <Route path="/eksplorasi" element={<Eksplorasi />} />
          <Route path="/resep/:id" element={<DetailResep />} />
          <Route path="/favorit" element={<Favorit />} />
          <Route path="/profil" element={<Profil />} />
        </Route>

        {/* ==============================
            🛡️ RUTE KHUSUS ADMIN (BERISI PROTEKSI TINGKAT ADMIN)
            ============================== */}
        <Route element={<ProtectedRoute roleRequired="admin" />}>
          <Route path="/admin" element={<AdminLayout />}>
            <Route path="dashboard" element={<AdminDashboard />} />
            <Route path="resep" element={<AdminResep />} />
            <Route path="pengguna" element={<AdminPengguna />} />
            <Route path="wilayah" element={<AdminWilayah />} />
          </Route>
        </Route>

      </Routes>
    </Router>
  );
}

export default App;