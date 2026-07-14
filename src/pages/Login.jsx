import { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import logoImg from '../assets/logo.png';
import foodImg from '../assets/Food.jpg';
import { FcGoogle } from 'react-icons/fc'; 
import { api } from '../services/api';

function Login() {
  const navigate = useNavigate();
  const location = useLocation();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  // Listener to process Google Login Redirect Parameters
  useEffect(() => {
    const params = new URLSearchParams(location.search);
    const token = params.get('token');
    const userStr = params.get('user');

    if (token && userStr) {
      try {
        const user = JSON.parse(decodeURIComponent(userStr));
        localStorage.setItem('token', token);
        localStorage.setItem('role', user.role);
        localStorage.setItem('user', JSON.stringify(user));
        
        if (user.role === 'admin') {
          navigate('/admin/dashboard');
        } else {
          navigate('/beranda');
        }
      } catch (err) {
        console.error('Failed to parse Google login response', err);
        setError('Sistem gagal memproses data masuk Google.');
      }
    }
  }, [location, navigate]);

  // Trigger Google redirection to backend Auth
  const loginDenganGoogle = () => {
    window.location.href = 'http://127.0.0.1:8000/api/auth/google';
  };

  // Handler email login using backend Sanctum Auth
  const handleEmailLogin = async (e) => {
    e.preventDefault();
    setError('');
    
    if (email === '' || password === '') {
      setError('Mohon isi email dan kata sandi terlebih dahulu.');
      return;
    }

    try {
      const response = await api.login(email, password);
      if (response.status && response.data) {
        const { user, token } = response.data;
        localStorage.setItem('token', token);
        localStorage.setItem('role', user.role);
        localStorage.setItem('user', JSON.stringify(user));
        
        if (user.role === 'admin') {
          navigate('/admin/dashboard');
        } else {
          navigate('/beranda');
        }
      } else {
        setError(response.message || 'Email atau password salah.');
      }
    } catch (err) {
      console.error(err);
      const msg = err.response?.data?.message || 'Login gagal. Periksa kembali kredensial Anda.';
      setError(msg);
    }
  };

  return (
    <div className="min-h-screen bg-[#FDF8F5] flex items-center justify-center p-4 antialiased font-sans">
      <div className="bg-white rounded-3xl shadow-xl max-w-4xl w-full overflow-hidden flex flex-col md:flex-row min-h-[550px]">
        
        {/* SISI KIRI */}
        <div className="w-full md:w-1/2 p-8 md:p-12 flex flex-col justify-between bg-[#FDF8F5] md:bg-white">
          <div>
            <img src={logoImg} alt="Logo Khas Nusantara" className="h-14 w-auto mb-8 object-contain" />
            <h1 className="text-3xl font-bold text-[#2C1B18] tracking-tight mb-2 font-serif">Selamat datang kembali</h1>
            <p className="text-sm text-[#736461] leading-relaxed mb-8">Masuk untuk terus menjelajahi kekayaan warisan seni kuliner Indonesia.</p>

            {error && (
              <div className="bg-red-50 text-red-600 text-xs rounded-xl p-3 mb-4 border border-red-100 font-sans">
                {error}
              </div>
            )}
            
            <form className="space-y-5" onSubmit={handleEmailLogin}>
              <div>
                <label className="block text-xs font-semibold text-[#2C1B18] uppercase tracking-wider mb-2">Alamat Email</label>
                <input 
                  type="email" 
                  required 
                  placeholder="anda@contoh.com" 
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full px-4 py-3 bg-white border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#8A1C14] text-neutral-800" 
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#2C1B18] uppercase tracking-wider mb-2">Kata Sandi</label>
                <input 
                  type="password" 
                  required 
                  placeholder="********" 
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full px-4 py-3 bg-white border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#8A1C14] text-neutral-800" 
                />
              </div>

              <button type="submit" className="w-full py-3 bg-[#8A1C14] text-white font-semibold rounded-xl shadow-lg hover:bg-[#721610] transition-colors text-sm mt-4 uppercase tracking-wider">
                Masuk
              </button>

              {/* Garis Pembatas */}
              <div className="relative flex py-2 items-center">
                <div className="flex-grow border-t border-gray-200"></div>
                <span className="flex-shrink mx-4 text-gray-400 text-xs">atau</span>
                <div className="flex-grow border-t border-gray-200"></div>
              </div>

              {/* Tombol Login Google */}
              <button
                type="button"
                onClick={loginDenganGoogle}
                className="w-full py-3 bg-white border border-gray-200 text-gray-700 font-semibold rounded-xl shadow-sm hover:bg-gray-50 transition-colors duration-200 flex items-center justify-center gap-3 text-sm font-sans"
              >
                <FcGoogle size={20} />
                Masuk dengan Google
              </button>
            </form>
          </div>

          <div className="text-center text-xs text-[#736461] mt-8">
            Belum punya akun? <Link to="/daftar" className="font-bold text-[#8A1C14] hover:underline">Daftar</Link>
          </div>
        </div>

        {/* SISI KANAN */}
        <div className="hidden md:block md:w-1/2 relative bg-gray-100">
          <img src={foodImg} alt="Kuliner Nusantara" className="absolute inset-0 w-full h-full object-cover" />
        </div>

      </div>
    </div>
  );
}

export default Login;