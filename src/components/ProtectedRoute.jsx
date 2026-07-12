import { Navigate, Outlet } from 'react-router-dom';

function ProtectedRoute({ roleRequired }) {
  // SIMULASI CEK LOGIN: Kita ambil data role dari localStorage
  // Nantinya di aplikasi nyata, ini diganti dengan token dari Backend
  const userRole = localStorage.getItem('role'); 

  // Jika tidak ada yang login (role kosong), tendang ke halaman Login
  if (!userRole) {
    return <Navigate to="/" replace />;
  }

  // Jika halaman butuh admin, tapi yang login adalah user biasa, tendang ke Beranda
  if (roleRequired === 'admin' && userRole !== 'admin') {
    return <Navigate to="/beranda" replace />;
  }

  // Jika aman, persilakan masuk ke halaman yang dituju
  return <Outlet />;
}

export default ProtectedRoute;