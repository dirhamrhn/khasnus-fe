import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import logoImg from '../assets/logo.png';
import foodImg from '../assets/Food.jpg';

// Import local assets
import baliImg from '../assets/bali.jpg';
import jatengImg from '../assets/Borobudur.jpg';
import sumbarImg from '../assets/rumahrendang.jpg';
import diyImg from '../assets/prambanan.jpg';
import sulselImg from '../assets/kuba.jpg';

import { FiChevronDown, FiArrowLeft, FiMapPin, FiClock, FiHeart } from 'react-icons/fi';
import { api } from '../services/api';
import { getImageUrl } from '../utils/imageHelper';

function getProvinceImage(name) {
  const lowerName = name.toLowerCase();
  if (lowerName.includes('bali')) return baliImg;
  if (lowerName.includes('jawa tengah') || lowerName.includes('jateng')) return jatengImg;
  if (lowerName.includes('sumatera barat') || lowerName.includes('sumbar')) return sumbarImg;
  if (lowerName.includes('yogyakarta') || lowerName.includes('diy')) return diyImg;
  if (lowerName.includes('sulawesi selatan') || lowerName.includes('sulsel')) return sulselImg;
  
  // Stunning landscape default fallback
  return 'https://images.unsplash.com/photo-1501179691627-eeaa65ea017c?w=600&auto=format&fit=crop&q=60';
}

function Eksplorasi() {
  const [provinces, setProvinces] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState(null);

  // Province Detail state
  const [selectedProvince, setSelectedProvince] = useState(null);
  const [provinceFoods, setProvinceFoods] = useState([]);
  const [foodsLoading, setFoodsLoading] = useState(false);
  
  // Favorites list for checking favorited state in foods sub-list
  const [favorites, setFavorites] = useState([]);

  useEffect(() => {
    // Parse user
    const savedUser = JSON.parse(localStorage.getItem('user') || '{}');
    setUser(savedUser);

    fetchProvinces();
    fetchFavorites();
  }, []);

  const fetchProvinces = async () => {
    setLoading(true);
    try {
      const data = await api.getProvinces();
      setProvinces(data);
    } catch (err) {
      console.error('Error fetching provinces', err);
    } finally {
      setLoading(false);
    }
  };

  const fetchFavorites = async () => {
    const token = localStorage.getItem('token');
    if (token) {
      try {
        const favResponse = await api.getFavorites();
        if (favResponse.status && favResponse.data) {
          setFavorites(favResponse.data);
        }
      } catch (err) {
        console.error('Error fetching favorites', err);
      }
    }
  };

  const handleSearch = async (e) => {
    if (e) e.preventDefault();
    setLoading(true);
    try {
      if (searchQuery.trim() === '') {
        await fetchProvinces();
      } else {
        const searchResults = await api.searchProvinces(searchQuery);
        setProvinces(searchResults);
      }
    } catch (err) {
      console.error('Error searching provinces', err);
    } finally {
      setLoading(false);
    }
  };

  const handleProvinceClick = async (province) => {
    setSelectedProvince(province);
    setFoodsLoading(true);
    try {
      const foods = await api.getFoodsByProvince(province.id);
      setProvinceFoods(foods);
    } catch (err) {
      console.error('Error fetching province foods', err);
    } finally {
      setFoodsLoading(false);
    }
  };

  const toggleFavorite = async (e, foodId) => {
    e.preventDefault();
    e.stopPropagation();

    const favItem = favorites.find((f) => f.food_id === foodId);
    try {
      if (favItem) {
        await api.deleteFavorite(favItem.id);
      } else {
        await api.addFavorite(foodId);
      }
      await fetchFavorites();
      if (selectedProvince) {
        const foods = await api.getFoodsByProvince(selectedProvince.id);
        setProvinceFoods(foods);
      }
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
        <div className="hidden md:flex items-center gap-8 font-sans text-sm font-medium tracking-wide">
          <Link to="/beranda" className="text-[#736461] hover:text-[#8A1C14] transition-colors">Beranda</Link>
          <Link to="/eksplorasi" className="text-[#8A1C14] border-b-2 border-[#8A1C14] pb-1 font-bold">Eksplorasi</Link>
          <Link to="/favorit" className="text-[#736461] hover:text-[#8A1C14] transition-colors">Favorit</Link>
          <Link to="/profil" className="text-[#736461] hover:text-[#8A1C14] transition-colors">Profil</Link>
        </div>

        {/* Akun Kanan */}
        <div className="w-9 h-9 rounded-full bg-[#8A1C14] border border-neutral-300 flex items-center justify-center cursor-pointer overflow-hidden text-white font-semibold text-sm">
          {user?.avatar ? (
            <img src={user.avatar} alt="Profile" className="w-full h-full object-cover" />
          ) : (
            <span>{user?.username ? user.username.charAt(0).toUpperCase() : 'U'}</span>
          )}
        </div>
      </nav>

      {/* DETIL PROVINSI AKTIF */}
      {selectedProvince ? (
        <div className="max-w-6xl mx-auto px-6 md:px-8 py-8 space-y-8">
          <button 
            onClick={() => setSelectedProvince(null)}
            className="inline-flex items-center gap-2 text-sm font-bold text-[#736461] hover:text-[#8A1C14] transition-colors"
          >
            <FiArrowLeft size={16} /> Kembali ke Eksplorasi
          </button>

          <div className="relative h-[250px] md:h-[350px] rounded-[2rem] overflow-hidden shadow-lg">
            <img 
              src={getProvinceImage(selectedProvince.name)} 
              alt={selectedProvince.name} 
              className="absolute inset-0 w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-black/50 flex flex-col justify-end p-8 md:p-12">
              <h1 className="text-4xl md:text-5xl font-bold text-white tracking-tight font-serif mb-2">
                {selectedProvince.name}
              </h1>
              {selectedProvince.alternate_name && (
                <p className="text-white/80 text-sm md:text-base font-sans font-light leading-relaxed max-w-xl">
                  Dikenal juga sebagai: {selectedProvince.alternate_name}
                </p>
              )}
            </div>
          </div>

          <div className="space-y-6">
            <h2 className="text-2xl font-serif font-bold text-[#2C1B18]">
              Makanan Khas dari {selectedProvince.name}
            </h2>

            {foodsLoading ? (
              <div className="flex justify-center py-10">
                <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-[#8A1C14]"></div>
              </div>
            ) : provinceFoods.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {provinceFoods.map((item) => {
                  const isFav = isFavorited(item.id);
                  const cookTime = item.id % 3 === 0 ? '1.5 Jam' : item.id % 2 === 0 ? '45 Menit' : '2 Jam';
                  return (
                    <Link 
                      to={`/resep/${item.id}`}
                      key={item.id} 
                      className="bg-white rounded-3xl shadow-sm border border-neutral-100 overflow-hidden group hover:shadow-md transition-shadow duration-300 flex flex-col justify-between"
                    >
                      <div className="relative h-44 bg-gray-100 overflow-hidden">
                        <img 
                          src={getImageUrl(item.image)} 
                          alt={item.name} 
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                          onError={(e) => { e.target.src = foodImg; }}
                        />
                      </div>
                      <div className="p-5 flex-grow flex flex-col justify-between">
                        <div className="mb-4">
                          <h3 className="text-md font-bold text-[#2C1B18] font-serif mb-1 group-hover:text-[#8A1C14] transition-colors line-clamp-1">{item.name}</h3>
                          <p className="text-xs text-[#736461] font-sans leading-relaxed line-clamp-2">{item.description}</p>
                        </div>
                        <div className="flex justify-between items-center pt-3 border-t border-neutral-50 text-neutral-400">
                          <div className="flex items-center gap-1.5 text-xs font-sans text-[#736461]">
                            <FiClock size={14} />
                            {cookTime}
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
            ) : (
              <div className="bg-white text-center p-12 rounded-3xl border border-neutral-100 shadow-sm max-w-md mx-auto">
                <p className="text-sm text-[#736461]">Belum ada makanan terdaftar untuk provinsi ini.</p>
              </div>
            )}
          </div>
        </div>
      ) : (
        /* PROVINCES GRID SECTION */
        <div className="max-w-6xl mx-auto px-6 md:px-8 py-8 space-y-8">
          {/* HEADER TITLE & FILTER */}
          <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-6">
            <div className="max-w-xl">
              <h1 className="text-3xl font-bold text-[#8A1C14] font-serif mb-2 tracking-tight">
                Eksplorasi Provinsi
              </h1>
              <p className="text-xs text-[#736461] font-sans leading-relaxed">
                Temukan kekayaan permadani kuliner Indonesia, dikategorikan berdasarkan wilayah. 
                Setiap provinsi menawarkan perpaduan unik dari rempah-rempah, tradisi, dan warisan.
              </p>
            </div>

            {/* Search Input for Provinces */}
            <form onSubmit={handleSearch} className="flex items-center bg-white border border-neutral-200 rounded-full px-4 py-2 shadow-sm max-w-sm w-full">
              <input 
                type="text" 
                placeholder="Cari provinsi..." 
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full bg-transparent text-xs font-sans focus:outline-none placeholder-gray-400 text-neutral-800"
              />
              <button type="submit" className="text-[#8A1C14] text-xs font-bold pl-2 border-l border-neutral-200">Cari</button>
            </form>
          </div>

          {loading ? (
            <div className="flex justify-center items-center py-20">
              <div className="animate-spin rounded-full h-10 w-10 border-t-2 border-b-2 border-[#8A1C14]"></div>
            </div>
          ) : provinces.length > 0 ? (
            /* Bento/Grid style display of provinces */
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {provinces.map((prov) => {
                const count = Math.floor(Math.random() * 20) + 5; // Visual count
                return (
                  <div 
                    onClick={() => handleProvinceClick(prov)}
                    key={prov.id}
                    className="relative h-[220px] rounded-2xl overflow-hidden group shadow-sm cursor-pointer transition-all duration-300 hover:-translate-y-1 hover:shadow-md"
                  >
                    <img 
                      src={getProvinceImage(prov.name)} 
                      alt={prov.name} 
                      className="absolute inset-0 w-full h-full object-cover transition-transform duration-500 ease-in-out group-hover:scale-105" 
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent flex flex-col justify-end p-5 z-10">
                      <h2 className="text-xl font-bold text-white font-serif">{prov.name}</h2>
                      {prov.alternate_name && (
                        <p className="text-[10px] text-white/70 font-sans tracking-wide truncate">{prov.alternate_name}</p>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="text-center py-20 bg-white rounded-3xl border border-neutral-100">
              <p className="text-neutral-400 text-sm">Tidak ditemukan provinsi dengan kata kunci tersebut.</p>
            </div>
          )}
        </div>
      )}

      {/* 6. FOOTER */}
      <footer className="bg-[#EFE7E0] px-6 md:px-12 py-8 text-[11px] font-sans text-[#736461] mt-20">
        <div className="max-w-6xl mx-auto flex flex-col md:flex-row justify-between items-start gap-6">
          <div className="max-w-xs">
            <span className="font-serif font-bold text-sm text-[#8A1C14] block mb-1">Khas Nusantara</span>
            <p className="leading-relaxed text-neutral-500">
              Merayakan Warisan Kuliner Indonesia. Temukan cita rasa otentik dari Sabang hingga Merauke.
            </p>
          </div>
          <div className="flex gap-12">
            <div className="flex flex-col gap-1.5">
              <span className="font-bold text-[#2C1B18] mb-0.5">Platform</span>
              <a href="#" className="hover:text-[#8A1C14]">Tentang Kami</a>
              <a href="#" className="hover:text-[#8A1C14]">Hubungi Dukungan</a>
            </div>
            <div className="flex flex-col gap-1.5">
              <span className="font-bold text-[#2C1B18] mb-0.5">Legal</span>
              <a href="#" className="hover:text-[#8A1C14]">Syarat Ketentuan</a>
              <a href="#" className="hover:text-[#8A1C14]">Kebijakan Privasi</a>
            </div>
          </div>
        </div>
      </footer>

    </div>
  );
}

export default Eksplorasi;