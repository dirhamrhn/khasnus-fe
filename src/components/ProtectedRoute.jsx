import { Navigate, Outlet } from 'react-router-dom';

function ProtectedRoute({ roleRequired }) {
  const token = localStorage.getItem('token');
  const userRole = localStorage.getItem('role'); 

  // Jika tidak ada token atau role kosong, tendang ke halaman Login
  if (!token || !userRole) {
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