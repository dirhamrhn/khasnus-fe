import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import logoImg from '../assets/logo.png';
import foodImg from '../assets/Food.jpg';
import { FiClock, FiMapPin, FiHeart, FiTrash2 } from 'react-icons/fi';
import { api } from '../services/api';
import { getImageUrl } from '../utils/imageHelper';

function Favorit() {
  const navigate = useNavigate();
  const [favorites, setFavorites] = useState([]);
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState(null);

  useEffect(() => {
    // Parse user
    const savedUser = JSON.parse(localStorage.getItem('user') || '{}');
    setUser(savedUser);

    fetchFavorites();
  }, []);

  const fetchFavorites = async () => {
    setLoading(true);
    try {
      const response = await api.getFavorites();
      if (response.status && response.data) {
        setFavorites(response.data);
      }
    } catch (err) {
      console.error('Error fetching favorites', err);
    } finally {
      setLoading(false);
    }
  };

  const handleRemoveFavorite = async (e, favoriteId) => {
    e.preventDefault();
    e.stopPropagation();
    
    if (window.confirm('Apakah Anda yakin ingin menghapus hidangan ini dari favorit?')) {
      try {
        await api.deleteFavorite(favoriteId);
        // Refresh list
        await fetchFavorites();
      } catch (err) {
        console.error('Error deleting favorite', err);
      }
    }
  };

  return (
    <div className="min-h-screen bg-[#FDF8F5] antialiased text-[#2C1B18]">
      {/* NAVBAR */}
      <nav className="bg-[#FDF8F5] border-b border-neutral-100 sticky top-0 z-50 px-6 md:px-12 py-4 flex items-center justify-between">
        <div className="flex items-center">
          <Link to="/beranda">
            <img src={logoImg} alt="Logo Khas Nusantara" className="h-10 w-auto object-contain" />
          </Link>
        </div>
        <div className="hidden md:flex items-center gap-8 font-sans text-sm font-medium">
          <Link to="/beranda" className="text-[#736461] hover:text-[#8A1C14] transition-colors">Beranda</Link>
          <Link to="/eksplorasi" className="text-[#736461] hover:text-[#8A1C14] transition-colors">Eksplorasi</Link>
          <Link to="/favorit" className="text-[#8A1C14] border-b-2 border-[#8A1C14] pb-1 font-bold">Favorit</Link>
          <Link to="/profil" className="text-[#736461] hover:text-[#8A1C14] transition-colors">Profil</Link>
        </div>
        <div 
          onClick={() => navigate('/profil')}
          className="w-9 h-9 rounded-full bg-[#8A1C14] border border-neutral-300 flex items-center justify-center cursor-pointer overflow-hidden text-white font-semibold text-sm"
        >
          {user?.avatar ? (
            <img src={user.avatar} alt="Profile" className="w-full h-full object-cover" />
          ) : (
            <span>{user?.username ? user.username.charAt(0).toUpperCase() : 'U'}</span>
          )}
        </div>
      </nav>

      {/* CONTAINER UTAMA */}
      <div className="max-w-6xl mx-auto px-4 md:px-8 py-8 space-y-6">
        <div>
          <h1 className="text-2xl md:text-3xl font-serif font-bold text-[#2C1B18]">Resep Favorit Kamu</h1>
          <p className="text-xs md:text-sm text-[#736461] font-sans mt-0.5">Daftar warisan kuliner yang paling kamu sukai.</p>
        </div>

        {loading ? (
          <div className="flex justify-center items-center py-20">
            <div className="animate-spin rounded-full h-10 w-10 border-t-2 border-b-2 border-[#8A1C14]"></div>
          </div>
        ) : favorites.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
            {favorites.map((item) => {
              if (!item.food) return null;
              
              const cookTime = item.food.id % 3 === 0 ? '1.5 Jam' : item.food.id % 2 === 0 ? '45 Menit' : '2 Jam';

              return (
                <div key={item.id} className="relative group">
                  <Link 
                    to={`/resep/${item.food.id}`}
                    className="bg-white rounded-3xl shadow-sm border border-neutral-100 overflow-hidden block hover:shadow-md transition-shadow duration-300 flex flex-col justify-between min-h-[350px]"
                  >
                    <div className="relative h-44 bg-gray-100 overflow-hidden">
                      <img 
                        src={getImageUrl(item.food.image)} 
                        alt={item.food.name} 
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" 
                        onError={(e) => { e.target.src = foodImg; }}
                      />
                      <div className="absolute top-4 left-4 bg-black/50 backdrop-blur-md text-white text-[10px] font-semibold px-3 py-1.5 rounded-full flex items-center gap-1 tracking-wide uppercase">
                        <FiMapPin size={12} className="text-orange-400" />
                        {item.food.province?.name || 'Nusantara'}
                      </div>
                    </div>

                    <div className="p-5 flex flex-col justify-between flex-grow">
                      <div className="mb-4">
                        <h3 className="text-md font-bold text-[#2C1B18] font-serif mb-1.5 group-hover:text-[#8A1C14] transition-colors line-clamp-1">
                          {item.food.name}
                        </h3>
                        <p className="text-xs text-[#736461] font-sans leading-relaxed line-clamp-2">
                          {item.food.description || 'Tidak ada deskripsi tersedia.'}
                        </p>
                      </div>
                      <div className="flex justify-between items-center pt-3 mt-auto border-t border-neutral-50 text-neutral-400">
                        <div className="flex items-center gap-3 text-xs font-sans text-[#736461]">
                          <div className="flex items-center gap-1">
                            <FiClock size={14} />
                            <span>{cookTime}</span>
                          </div>
                          <div className="flex items-center gap-1 text-red-500 font-semibold">
                            <FiHeart size={14} className="fill-red-500" />
                            <span>{item.food.favorites_count || 0}</span>
                          </div>
                        </div>
                        <button 
                          className="text-neutral-300 hover:text-red-500 transition-colors p-1"
                          onClick={(e) => handleRemoveFavorite(e, item.id)}
                        >
                          <FiTrash2 size={16} />
                        </button>
                      </div>
                    </div>
                  </Link>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="bg-white text-center p-12 rounded-3xl border border-neutral-100 shadow-sm max-w-md mx-auto">
            <FiHeart size={32} className="text-neutral-300 mx-auto mb-3" />
            <h3 className="text-md font-bold text-[#2C1B18] font-serif mb-1">Belum Ada Favorit</h3>
            <p className="text-xs text-[#736461] mb-4">Jelajahi resep dan ketuk ikon hati untuk menyimpannya di sini.</p>
            <Link to="/eksplorasi" className="bg-[#8A1C14] text-white text-xs font-semibold px-4 py-2 rounded-full hover:bg-[#721610] transition-colors">Cari Resep</Link>
          </div>
        )}
      </div>
    </div>
  );
}

export default Favorit;