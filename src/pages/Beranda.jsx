import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import logoImg from '../assets/logo.png';
import foodImg from '../assets/Food.jpg';
import { FiSearch, FiHeart, FiClock, FiMapPin } from 'react-icons/fi';
import { api } from '../services/api';
import { getImageUrl } from '../utils/imageHelper';

function Beranda() {
  const navigate = useNavigate();
  const [foods, setFoods] = useState([]);
  const [topFoods, setTopFoods] = useState([]);
  const [favorites, setFavorites] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState(null);

  useEffect(() => {
    // Parse user
    const savedUser = JSON.parse(localStorage.getItem('user') || '{}');
    setUser(savedUser);

    // Initial load
    const loadData = async () => {
      setLoading(true);
      try {
        const foodData = await api.getFoods();
        setFoods(foodData);

        const topData = await api.getTopFoods();
        setTopFoods(topData);

        // Fetch favorites if user is logged in
        const token = localStorage.getItem('token');
        if (token) {
          const favResponse = await api.getFavorites();
          if (favResponse.status && favResponse.data) {
            setFavorites(favResponse.data);
          }
        }
      } catch (err) {
        console.error('Error loading homepage data', err);
      } finally {
        setLoading(false);
      }
    };

    loadData();
  }, []);

  const handleSearch = async (e) => {
    if (e) e.preventDefault();
    setLoading(true);
    try {
      if (searchQuery.trim() === '') {
        const foodData = await api.getFoods();
        setFoods(foodData);
      } else {
        const searchResults = await api.searchFoods(searchQuery);
        setFoods(searchResults);
      }
    } catch (err) {
      console.error('Search error', err);
    } finally {
      setLoading(false);
    }
  };

  const toggleFavorite = async (e, foodId) => {
    e.preventDefault();
    e.stopPropagation();

    const favItem = favorites.find((f) => f.food_id === foodId);
    try {
      if (favItem) {
        // Delete favorite
        await api.deleteFavorite(favItem.id);
      } else {
        // Add favorite
        await api.addFavorite(foodId);
      }
      // Re-fetch favorites list
      const favResponse = await api.getFavorites();
      if (favResponse.status && favResponse.data) {
        setFavorites(favResponse.data);
      }
      // Re-fetch foods count
      if (searchQuery.trim() === '') {
        const foodData = await api.getFoods();
        setFoods(foodData);
      } else {
        const searchResults = await api.searchFoods(searchQuery);
        setFoods(searchResults);
      }
      // Re-fetch top foods count
      const topData = await api.getTopFoods();
      setTopFoods(topData);
    } catch (err) {
      console.error('Error toggling favorite', err);
    }
  };

  const isFavorited = (foodId) => {
    return favorites.some((f) => f.food_id === foodId);
  };

  return (
    <div className="min-h-screen bg-[#FDF8F5] antialiased text-[#2C1B18]">

      {/* 1. NAVBAR */}
      <nav className="bg-[#FDF8F5] border-b border-neutral-100 sticky top-0 z-50 px-6 md:px-12 py-4 flex items-center justify-between">
        <div className="flex items-center">
          <Link to="/beranda">
            <img src={logoImg} alt="Logo Khas Nusantara" className="h-10 w-auto object-contain" />
          </Link>
        </div>

        {/* Menu Tengah */}
        <div className="hidden md:flex items-center gap-8 font-sans text-sm font-medium">
          <Link to="/beranda" className="text-[#8A1C14] border-b-2 border-[#8A1C14] pb-1 font-bold">Beranda</Link>
          <Link to="/eksplorasi" className="text-[#736461] hover:text-[#8A1C14] transition-colors">
            Eksplorasi
          </Link>
          <Link to="/favorit" className="text-[#736461] hover:text-[#8A1C14] transition-colors">Favorit</Link>
          <Link to="/profil" className="text-[#736461] hover:text-[#8A1C14] transition-colors">Profil</Link>
        </div>

        {/* Akun Kanan */}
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

      <div className="max-w-6xl mx-auto px-4 md:px-8 py-6 space-y-12">

        {/* 2. HERO SECTION */}
        <div className="relative h-[380px] rounded-[2rem] overflow-hidden shadow-lg">
          <img
            src={foodImg}
            alt="Temukan Cita Rasa Warisan"
            className="absolute inset-0 w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-black/40 flex flex-col justify-center items-center text-center p-6">
            <h1 className="text-4xl md:text-5xl font-bold text-white tracking-tight mb-3 font-serif">
              Temukan Cita Rasa Warisan
            </h1>
            <p className="text-white/90 text-sm md:text-base max-w-2xl font-sans font-light leading-relaxed mb-8">
              Jelajahi resep otentik yang diturunkan dari generasi ke generasi di seluruh nusantara.
            </p>

            <form onSubmit={handleSearch} className="bg-white p-2 rounded-full shadow-xl flex items-center max-w-xl w-full">
              <span className="pl-4 text-gray-400">
                <FiSearch size={20} />
              </span>
              <input
                type="text"
                placeholder="Cari makanan atau daerah..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-3 pr-4 bg-transparent text-sm font-sans focus:outline-none placeholder-gray-400 text-neutral-800"
              />
              <button type="submit" className="bg-[#8A1C14] hover:bg-[#721610] text-white text-sm font-semibold px-6 py-2.5 rounded-full transition-colors duration-200">
                Cari
              </button>
            </form>
          </div>
        </div>

        {/* 2.5. TOP 10 FAVORITE FOODS */}
        {!searchQuery && topFoods.length > 0 && (
          <div className="space-y-6">
            <div>
              <h2 className="text-2xl md:text-3xl font-bold text-[#2C1B18] font-serif">
                Top 10 Terfavorit
              </h2>
              <p className="text-xs md:text-sm text-[#736461] font-sans mt-1">
                Hidangan dengan jumlah favorit terbanyak dari para pecinta kuliner.
              </p>
            </div>

            <div className="flex overflow-x-auto gap-6 pb-4 pt-2 scrollbar-thin scrollbar-thumb-amber-700 scrollbar-track-transparent">
              {topFoods.map((item, index) => {
                const isFav = isFavorited(item.id);
                const cookTime = item.id % 3 === 0 ? '1.5 Jam' : item.id % 2 === 0 ? '45 Menit' : '2 Jam';
                const rankColors = [
                  'from-yellow-400 to-amber-500 text-white shadow-yellow-500/20', // Rank 1 (Gold)
                  'from-slate-300 to-slate-400 text-white shadow-slate-400/20', // Rank 2 (Silver)
                  'from-amber-600 to-amber-700 text-white shadow-amber-700/20', // Rank 3 (Bronze)
                ];
                const defaultRankColor = 'bg-black/60 text-white';

                return (
                  <Link
                    to={`/resep/${item.id}`}
                    key={`top-${item.id}`}
                    className="flex-shrink-0 w-[280px] bg-white rounded-3xl shadow-sm border border-neutral-100 overflow-hidden group hover:shadow-md transition-shadow duration-300 flex flex-col justify-between cursor-pointer relative"
                  >
                    {/* Rank Badge */}
                    <div className={`absolute top-4 left-4 z-10 font-sans font-bold text-xs px-3 py-1.5 rounded-full flex items-center gap-1 shadow-md bg-gradient-to-r ${index < 3 ? rankColors[index] : defaultRankColor}`}>
                      <span>#{index + 1}</span>
                    </div>

                    {/* Image Area */}
                    <div className="relative h-40 bg-gray-100 overflow-hidden">
                      <img
                        src={getImageUrl(item.image)}
                        alt={item.name}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                        onError={(e) => {
                          e.target.src = foodImg;
                        }}
                      />
                      <div className="absolute bottom-3 right-3 bg-black/40 backdrop-blur-sm text-white text-[10px] font-semibold px-2.5 py-1 rounded-full flex items-center gap-1">
                        <FiMapPin size={10} className="text-orange-400" />
                        <span className="truncate max-w-[100px]">{item.province?.name || 'Nusantara'}</span>
                      </div>
                    </div>

                    {/* Content */}
                    <div className="p-4 flex flex-col justify-between flex-grow">
                      <div className="mb-3">
                        <h3 className="text-md font-bold text-[#2C1B18] font-serif mb-1 group-hover:text-[#8A1C14] transition-colors line-clamp-1">
                          {item.name}
                        </h3>
                        <p className="text-[11px] text-[#736461] font-sans leading-relaxed line-clamp-2">
                          {item.description || 'Tidak ada deskripsi tersedia.'}
                        </p>
                      </div>

                      {/* Footer */}
                      <div className="flex justify-between items-center pt-3 border-t border-neutral-50 text-neutral-400">
                        <div className="flex items-center gap-1 text-xs font-sans text-[#736461]">
                          <FiClock size={12} />
                          <span>{cookTime}</span>
                        </div>
                        <div className="flex items-center gap-1">
                          <button
                            className="p-1 transition-colors"
                            onClick={(e) => toggleFavorite(e, item.id)}
                          >
                            <FiHeart
                              size={16}
                              className={`transition-colors ${isFav ? 'text-red-500 fill-red-500' : 'text-neutral-300 hover:text-red-500'}`}
                            />
                          </button>
                          <span className="text-xs text-[#736461] font-semibold font-sans">{item.favorites_count || 0}</span>
                        </div>
                      </div>
                    </div>
                  </Link>
                );
              })}
            </div>
          </div>
        )}

        {/* 3. KONTEN HIDANGAN */}
        <div className="space-y-6">
          <div className="flex justify-between items-end">
            <div>
              <h2 className="text-2xl md:text-3xl font-bold text-[#2C1B18] font-serif">
                {searchQuery ? 'Hasil Pencarian' : 'Hidangan Nusantara'}
              </h2>
              <p className="text-xs md:text-sm text-[#736461] font-sans mt-1">
                {searchQuery ? `Ditemukan ${foods.length} hidangan kuliner` : 'Pilihan hidangan tradisional yang disukai banyak orang.'}
              </p>
            </div>
            <Link to="/eksplorasi" className="text-sm font-bold text-[#8A1C14] hover:underline flex items-center gap-1">
              Eksplorasi Wilayah <span className="text-xs">➔</span>
            </Link>
          </div>

          {loading ? (
            <div className="flex justify-center items-center py-20">
              <div className="animate-spin rounded-full h-10 w-10 border-t-2 border-b-2 border-[#8A1C14]"></div>
            </div>
          ) : foods.length > 0 ? (
            /* Grid Kartu Resep */
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {foods.map((item) => {
                const isFav = isFavorited(item.id);
                // Estimate cook time based on ID for visual completeness
                const cookTime = item.id % 3 === 0 ? '1.5 Jam' : item.id % 2 === 0 ? '45 Menit' : '2 Jam';

                return (
                  <Link
                    to={`/resep/${item.id}`}
                    key={item.id}
                    className="bg-white rounded-3xl shadow-sm border border-neutral-100 overflow-hidden group hover:shadow-md transition-shadow duration-300 flex flex-col justify-between cursor-pointer"
                  >
                    {/* Bagian Atas Gambar + Badge Daerah */}
                    <div className="relative h-48 bg-gray-100 overflow-hidden">
                      <img
                        src={getImageUrl(item.image)}
                        alt={item.name}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                        onError={(e) => {
                          e.target.src = foodImg;
                        }}
                      />
                      <div className="absolute top-4 left-4 bg-black/50 backdrop-blur-md text-white text-[10px] font-semibold px-3 py-1.5 rounded-full flex items-center gap-1 tracking-wide uppercase">
                        <FiMapPin size={12} className="text-orange-400" />
                        {item.province?.name || 'Nusantara'}
                      </div>
                    </div>

                    {/* Konten Kartu */}
                    <div className="p-5 flex flex-col justify-between flex-grow">
                      <div className="mb-4">
                        <h3 className="text-lg font-bold text-[#2C1B18] font-serif mb-2 group-hover:text-[#8A1C14] transition-colors line-clamp-1">
                          {item.name}
                        </h3>
                        <p className="text-xs text-[#736461] font-sans leading-relaxed line-clamp-3">
                          {item.description || 'Tidak ada deskripsi tersedia.'}
                        </p>
                      </div>

                      {/* Footer Kartu */}
                      <div className="flex justify-between items-center pt-4 border-t border-neutral-50 text-neutral-400">
                        <div className="flex items-center gap-1.5 text-xs font-sans text-[#736461]">
                          <FiClock size={14} className="text-neutral-400" />
                          {cookTime}
                        </div>
                        <div className="flex items-center gap-1">
                          <button
                            className="p-1 transition-colors"
                            onClick={(e) => toggleFavorite(e, item.id)}
                          >
                            <FiHeart
                              size={18}
                              className={`transition-colors ${isFav ? 'text-red-500 fill-red-500' : 'text-neutral-300 hover:text-red-500'}`}
                            />
                          </button>
                          <span className="text-xs text-[#736461] font-semibold font-sans">{item.favorites_count || 0}</span>
                        </div>
                      </div>
                    </div>
                  </Link>
                );
              })}
            </div>
          ) : (
            <div className="text-center py-20 bg-white rounded-3xl border border-neutral-100">
              <p className="text-neutral-400 text-sm">Tidak ditemukan makanan atau daerah dengan kata kunci tersebut.</p>
            </div>
          )}
        </div>

      </div>

      {/* 4. FOOTER */}
      <footer className="bg-[#F5EFEA] border-t border-neutral-200/60 mt-20 px-6 md:px-12 py-8 text-xs font-sans text-[#736461]">
        <div className="max-w-6xl mx-auto flex flex-col md:flex-row justify-between items-center gap-4">
          <div>
            <span className="font-serif font-bold text-sm text-[#2C1B18] block mb-1">Khas Nusantara</span>
            <p>© 2026 Khas Nusantara. Hak Cipta Dilindungi.</p>
          </div>
          <div className="flex flex-wrap gap-6 font-medium text-neutral-600">
            <a href="#" className="hover:text-[#8A1C14] transition-colors">Tentang Kami</a>
            <a href="#" className="hover:text-[#8A1C14] transition-colors">Syarat Ketentuan</a>
            <a href="#" className="hover:text-[#8A1C14] transition-colors">Kebijakan Privasi</a>
            <a href="#" className="hover:text-[#8A1C14] transition-colors">Hubungi Dukungan</a>
          </div>
        </div>
      </footer>

    </div>
  );
}

export default Beranda;