import { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import logoImg from '../assets/logo.png'; 
import foodImg from '../assets/Food.jpg'; 
import { FiArrowLeft, FiMapPin, FiClock, FiCheck, FiGlobe, FiHeart } from 'react-icons/fi';
import { api } from '../services/api';
import { getImageUrl } from '../utils/imageHelper';

function getYoutubeEmbed(url) {
  if (!url) return null;
  let videoId = '';
  try {
    if (url.includes('youtu.be/')) {
      videoId = url.split('youtu.be/')[1]?.split('?')[0];
    } else if (url.includes('v=')) {
      videoId = url.split('v=')[1]?.split('&')[0];
    } else if (url.includes('embed/')) {
      videoId = url.split('embed/')[1]?.split('?')[0];
    }
    return videoId ? `https://www.youtube.com/embed/${videoId}` : null;
  } catch (e) {
    console.error('Error parsing youtube link', e);
    return null;
  }
}

function parseIngredients(text) {
  if (!text) return [];
  // Split by comma
  return text.split(',').map(item => item.trim()).filter(Boolean);
}

function parseSteps(text) {
  if (!text) return [];
  // Split by dot followed by space or newline
  return text.split(/\.(?:\s+|$)/).map(item => item.trim()).filter(item => item.length > 2);
}

function DetailResep() {
  const { id } = useParams(); 
  const navigate = useNavigate();
  const [food, setFood] = useState(null);
  const [lang, setLang] = useState('id'); // 'id' or 'en'
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState(null);

  useEffect(() => {
    // Parse user
    const savedUser = JSON.parse(localStorage.getItem('user') || '{}');
    setUser(savedUser);
  }, []);

  useEffect(() => {
    const loadFoodDetail = async () => {
      setLoading(true);
      try {
        const data = await api.getFoodDetail(id, lang);
        setFood(data);
      } catch (err) {
        console.error('Error loading food detail', err);
        setFood(null);
      } finally {
        setLoading(false);
      }
    };

    loadFoodDetail();
  }, [id, lang]);

  // Loading state
  if (loading) {
    return (
      <div className="min-h-screen bg-[#FDF8F5] flex flex-col items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-[#8A1C14] mb-4"></div>
        <p className="text-sm text-[#736461]">Memuat resep warisan...</p>
      </div>
    );
  }

  // Tampilan jika Resep Tidak Ditemukan
  if (!food) {
    return (
      <div className="min-h-screen bg-[#FDF8F5] flex flex-col items-center justify-center text-center p-6 font-sans">
        <h2 className="text-2xl font-serif font-bold text-[#2C1B18] mb-2">Resep Tidak Ditemukan</h2>
        <p className="text-sm text-[#736461] mb-6">Maaf, menu resep dengan ID "{id}" belum tersedia dalam database kami.</p>
        <Link to="/beranda" className="flex items-center gap-2 bg-[#8A1C14] text-white px-5 py-2.5 rounded-full font-semibold text-sm hover:bg-[#721610] transition-colors">
          <FiArrowLeft /> Kembali ke Beranda
        </Link>
      </div>
    );
  }

  const ingredientsList = parseIngredients(food.ingredients);
  const stepsList = parseSteps(food.recipe);
  const embedUrl = getYoutubeEmbed(food.youtube_link);
  const cookTime = food.id % 3 === 0 ? '1.5 Jam' : food.id % 2 === 0 ? '45 Menit' : '2 Jam';

  return (
    <div className="min-h-screen bg-[#FDF8F5] antialiased text-[#2C1B18]">
      
      {/* NAVBAR (Konsisten dengan Beranda) */}
      <nav className="bg-[#FDF8F5] border-b border-neutral-100 sticky top-0 z-50 px-6 md:px-12 py-4 flex items-center justify-between">
        <div className="flex items-center">
          <Link to="/beranda">
            <img src={logoImg} alt="Logo Khas Nusantara" className="h-10 w-auto object-contain" />
          </Link>
        </div>
        <div className="hidden md:flex items-center gap-8 font-sans text-sm font-medium">
          <Link to="/beranda" className="text-[#736461] hover:text-[#8A1C14] transition-colors">Beranda</Link>
          <Link to="/eksplorasi" className="text-[#736461] hover:text-[#8A1C14] transition-colors">Eksplorasi</Link>
          <Link to="/favorit" className="text-[#736461] hover:text-[#8A1C14] transition-colors">Favorit</Link>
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

      {/* UTAMA CONTAINER */}
      <div className="max-w-5xl mx-auto px-4 md:px-8 py-6 space-y-8">
        
        {/* Tombol Back & Language Switcher */}
        <div className="flex justify-between items-center">
          <Link to="/beranda" className="inline-flex items-center gap-2 text-sm font-bold text-[#736461] hover:text-[#8A1C14] transition-colors font-sans">
            <FiArrowLeft size={16} /> Kembali ke Beranda
          </Link>

          {/* Premium Language Selector */}
          <div className="flex bg-white border border-neutral-200 rounded-full p-1 shadow-sm font-sans">
            <button 
              onClick={() => setLang('id')}
              className={`px-4 py-1.5 rounded-full text-xs font-bold transition-all flex items-center gap-1 ${lang === 'id' ? 'bg-[#8A1C14] text-white' : 'text-neutral-500 hover:text-[#8A1C14]'}`}
            >
              Indonesia
            </button>
            <button 
              onClick={() => setLang('en')}
              className={`px-4 py-1.5 rounded-full text-xs font-bold transition-all flex items-center gap-1 ${lang === 'en' ? 'bg-[#8A1C14] text-white' : 'text-neutral-500 hover:text-[#8A1C14]'}`}
            >
              English
            </button>
          </div>
        </div>

        {/* HERO IMAGE SECTION */}
        <div className="relative h-[300px] md:h-[420px] rounded-[2.5rem] overflow-hidden shadow-md">
          <img 
            src={getImageUrl(food.image)} 
            alt={food.name} 
            className="w-full h-full object-cover"
            onError={(e) => { e.target.src = foodImg; }}
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/20 to-transparent" />
          
          {/* Badge Lokasi Melayang */}
          <div className="absolute top-6 left-6 bg-white/90 backdrop-blur-md text-[#2C1B18] text-xs font-bold px-4 py-2 rounded-full flex items-center gap-1.5 shadow-md font-sans">
            <FiMapPin className="text-[#8A1C14]" size={14} />
            {food.province?.name || 'Nusantara'}
          </div>
        </div>

        {/* INFO BAR & JUDUL UTAMA */}
        <div className="bg-white rounded-3xl p-6 md:p-8 border border-neutral-100 shadow-sm flex flex-col md:flex-row justify-between items-start md:items-center gap-4 font-sans">
          <div>
            <h1 className="text-3xl md:text-4xl font-serif font-bold text-[#2C1B18] tracking-tight">
              {food.name}
            </h1>
            <p className="text-sm text-[#736461] mt-1">
              {lang === 'id' ? `Kuliner Istimewa khas ${food.province?.name || 'Nusantara'}` : `Authentic dish from ${food.province?.name || 'Nusantara'}`}
            </p>
          </div>
          
          {/* Durasi & Porsi Info */}
          <div className="flex items-center gap-6 text-sm text-[#736461] font-medium bg-[#FDF8F5] p-3 rounded-2xl border border-neutral-100">
            <div className="flex items-center gap-2">
              <FiClock className="text-[#8A1C14]" size={16} />
              <span>{cookTime}</span>
            </div>
            <div className="h-4 w-px bg-neutral-200" />
            <div>
              <span>{lang === 'id' ? '4-6 Porsi' : '4-6 Servings'}</span>
            </div>
            <div className="h-4 w-px bg-neutral-200" />
            <div className="flex items-center gap-2 text-red-500 font-semibold">
              <FiHeart className="fill-red-500" size={16} />
              <span>{food.favorites_count || 0} {lang === 'id' ? 'Favorit' : 'Favorites'}</span>
            </div>
          </div>
        </div>

        {/* GRID LAYOUT: KIRI (WARISAN & LANGKAH) & KANAN (BAHAN) */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          
          {/* SISI KIRI: Kolom Lebar (2/3 Grid) */}
          <div className="md:col-span-2 space-y-8">
            {/* Cerita Warisan */}
            <div className="bg-white rounded-3xl p-6 md:p-8 border border-neutral-100 shadow-sm space-y-3">
              <h3 className="text-xl font-serif font-bold text-[#2C1B18]">
                {lang === 'id' ? 'Cerita Warisan' : 'Heritage Story'}
              </h3>
              <p className="text-sm text-[#736461] font-sans leading-relaxed font-light">
                {food.description || (lang === 'id' ? 'Cerita warisan tidak tersedia.' : 'Heritage description not available.')}
              </p>
            </div>

            {/* Langkah Memasak */}
            <div className="bg-white rounded-3xl p-6 md:p-8 border border-neutral-100 shadow-sm space-y-6">
              <h3 className="text-xl font-serif font-bold text-[#2C1B18]">
                {lang === 'id' ? 'Langkah Memasak' : 'Cooking Instructions'}
              </h3>
              {stepsList.length > 0 ? (
                <div className="space-y-6">
                  {stepsList.map((step, index) => (
                    <div key={index} className="flex gap-4 items-start">
                      <div className="flex-shrink-0 w-8 h-8 rounded-xl bg-[#8A1C14]/10 text-[#8A1C14] font-bold text-sm flex items-center justify-center font-sans">
                        {index + 1}
                      </div>
                      <p className="text-sm text-[#2C1B18] font-sans leading-relaxed pt-0.5">
                        {step}.
                      </p>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-sm text-[#736461] font-sans">
                  {lang === 'id' ? 'Langkah memasak tidak tersedia.' : 'Cooking instructions not available.'}
                </p>
              )}
            </div>

            {/* Video Youtube Embed */}
            {embedUrl && (
              <div className="bg-white rounded-3xl p-6 md:p-8 border border-neutral-100 shadow-sm space-y-4">
                <h3 className="text-xl font-serif font-bold text-[#2C1B18]">
                  {lang === 'id' ? 'Video Tutorial Memasak' : 'Video Tutorial'}
                </h3>
                <div className="relative pb-[56.25%] h-0 rounded-2xl overflow-hidden shadow-sm">
                  <iframe 
                    className="absolute top-0 left-0 w-full h-full"
                    src={embedUrl}
                    title="YouTube video player"
                    frameBorder="0"
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                    allowFullScreen
                  ></iframe>
                </div>
              </div>
            )}
          </div>

          {/* SISI KANAN: Kolom Bahan-Bahan (1/3 Grid) */}
          <div className="bg-white rounded-3xl p-6 md:p-8 border border-neutral-100 shadow-sm h-fit space-y-6">
            <h3 className="text-xl font-serif font-bold text-[#2C1B18]">
              {lang === 'id' ? 'Bahan-Bahan' : 'Ingredients'}
            </h3>
            {ingredientsList.length > 0 ? (
              <ul className="space-y-3.5">
                {ingredientsList.map((bahan, index) => (
                  <li key={index} className="flex items-start gap-3 text-sm text-[#736461] font-sans">
                    <span className="mt-0.5 flex-shrink-0 text-emerald-600">
                      <FiCheck size={16} />
                    </span>
                    <span>{bahan}</span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-sm text-[#736461] font-sans">
                {lang === 'id' ? 'Bahan-bahan tidak tersedia.' : 'Ingredients list not available.'}
              </p>
            )}
          </div>

        </div>

      </div>

      {/* FOOTER */}
      <footer className="bg-[#F5EFEA] border-t border-neutral-200/60 mt-20 px-6 md:px-12 py-8 text-xs font-sans text-[#736461]">
        <div className="max-w-5xl mx-auto flex flex-col md:flex-row justify-between items-center gap-4">
          <div>
            <span className="font-serif font-bold text-sm text-[#2C1B18] block mb-1">Khas Nusantara</span>
            <p>© 2026 Khas Nusantara. Hak Cipta Dilindungi.</p>
          </div>
          <div className="flex flex-wrap gap-6 font-medium text-neutral-600">
            <a href="#" className="hover:text-[#8A1C14] transition-colors">Tentang Kami</a>
            <a href="#" className="hover:text-[#8A1C14] transition-colors">Syarat Ketentuan</a>
            <a href="#" className="hover:text-[#8A1C14] transition-colors">Kebijakan Privasi</a>
          </div>
        </div>
      </footer>

    </div>
  );
}

export default DetailResep;