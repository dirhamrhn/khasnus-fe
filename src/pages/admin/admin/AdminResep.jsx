import { useState, useEffect } from 'react';
import { api } from '../../../services/api';

function AdminResep() {
  const [foods, setFoods] = useState([]);
  const [provinces, setProvinces] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(true);
  
  // Modal & Form States
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingFood, setEditingFood] = useState(null); // null means adding new food
  const [formData, setFormData] = useState({
    province_id: '',
    name: '',
    description: '',
    description_en: '',
    ingredients: '',
    ingredients_en: '',
    recipe: '',
    recipe_en: '',
    image: '',
    youtube_link: ''
  });
  const [error, setError] = useState('');
  const [uploading, setUploading] = useState(false);

  const handleImageUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    setUploading(true);
    setError('');
    try {
      const result = await api.adminUploadImage(file);
      if (result.status && result.path) {
        setFormData(prev => ({
          ...prev,
          image: result.path
        }));
      } else {
        setError('Gagal mengunggah gambar.');
      }
    } catch (err) {
      console.error(err);
      setError('Gagal mengunggah gambar. Pastikan ukuran file < 5MB dan formatnya gambar.');
    } finally {
      setUploading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    setLoading(true);
    try {
      const foodsData = await api.adminGetFoods();
      setFoods(foodsData);
      
      const provincesData = await api.getProvinces();
      setProvinces(provincesData);
    } catch (err) {
      console.error('Error loading Admin Foods data', err);
    } finally {
      setLoading(false);
    }
  };

  const handleOpenAddModal = () => {
    setEditingFood(null);
    setFormData({
      province_id: provinces[0]?.id || '',
      name: '',
      description: '',
      description_en: '',
      ingredients: '',
      ingredients_en: '',
      recipe: '',
      recipe_en: '',
      image: '',
      youtube_link: ''
    });
    setError('');
    setIsModalOpen(true);
  };

  const handleOpenEditModal = (food) => {
    setEditingFood(food);
    setFormData({
      province_id: food.province_id || '',
      name: food.name || '',
      description: food.description || '',
      description_en: food.description_en || '',
      ingredients: food.ingredients || '',
      ingredients_en: food.ingredients_en || '',
      recipe: food.recipe || '',
      recipe_en: food.recipe_en || '',
      image: food.image ? food.image.trim() : '',
      youtube_link: food.youtube_link || ''
    });
    setError('');
    setIsModalOpen(true);
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleFormSubmit = async (e) => {
    e.preventDefault();
    setError('');
    
    try {
      if (editingFood) {
        // Edit flow
        await api.adminUpdateFood(editingFood.id, formData);
        alert('Makanan khas berhasil diperbarui!');
      } else {
        // Add flow
        await api.adminCreateFood(formData);
        alert('Makanan khas baru berhasil ditambahkan!');
      }
      setIsModalOpen(false);
      fetchData();
    } catch (err) {
      console.error(err);
      const msg = err.response?.data?.message || 'Gagal menyimpan makanan khas. Periksa inputan Anda.';
      setError(msg);
    }
  };

  const handleDeleteFood = async (id, name) => {
    if (window.confirm(`Apakah Anda yakin ingin menghapus "${name}"?`)) {
      try {
        await api.adminDeleteFood(id);
        alert('Makanan khas berhasil dihapus!');
        fetchData();
      } catch (err) {
        console.error('Delete error', err);
        alert('Gagal menghapus makanan khas.');
      }
    }
  };

  // Filter foods by search query
  const filteredFoods = foods.filter(food => 
    food.name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
    food.province?.name?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="space-y-6 relative font-sans">
      <div className="flex justify-between items-end">
        <div>
          <h1 className="text-3xl font-serif font-bold text-[#2C1B18]">Manajemen Resep &amp; Makanan</h1>
          <p className="text-sm text-[#736461] mt-1">Kelola dan perbarui koleksi makanan khas dan resep Nusantara.</p>
        </div>
        <button 
          onClick={handleOpenAddModal}
          className="bg-[#8A1C14] text-white px-5 py-2.5 rounded-xl text-sm font-semibold hover:bg-[#721610] transition shadow-md"
        >
          + Tambah Resep Baru
        </button>
      </div>

      <div className="bg-white rounded-2xl border border-[#E8DFD8] overflow-hidden shadow-sm">
        <div className="p-4 border-b border-[#E8DFD8] flex gap-4">
          <input 
            type="text" 
            placeholder="Cari makanan khas atau provinsi..." 
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="px-4 py-2 bg-[#FDF8F5] border border-[#E8DFD8] rounded-lg text-sm w-1/3 outline-none focus:border-[#8A1C14] text-neutral-800" 
          />
        </div>

        {loading ? (
          <div className="flex justify-center items-center py-20">
            <div className="animate-spin rounded-full h-10 w-10 border-t-2 border-b-2 border-[#8A1C14]"></div>
          </div>
        ) : filteredFoods.length > 0 ? (
          <table className="w-full text-left text-sm">
            <thead className="bg-[#F6EFE9] text-[#736461] text-xs uppercase tracking-wider">
              <tr>
                <th className="px-6 py-4 font-semibold">Nama Hidangan</th>
                <th className="px-6 py-4 font-semibold">Provinsi Asal</th>
                <th className="px-6 py-4 font-semibold">Gambar</th>
                <th className="px-6 py-4 font-semibold">Tautan Youtube</th>
                <th className="px-6 py-4 font-semibold text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E8DFD8]">
              {filteredFoods.map((item) => (
                <tr key={item.id} className="hover:bg-[#FDF8F5] transition">
                  <td className="px-6 py-4 font-medium text-[#2C1B18]">{item.name}</td>
                  <td className="px-6 py-4 text-[#736461]">{item.province?.name || 'Nusantara'}</td>
                  <td className="px-6 py-4 text-xs font-mono text-gray-400 truncate max-w-[150px]">{item.image}</td>
                  <td className="px-6 py-4 text-xs text-blue-500 truncate max-w-[150px]">
                    {item.youtube_link ? (
                      <a href={item.youtube_link} target="_blank" rel="noopener noreferrer" className="hover:underline">
                        {item.youtube_link}
                      </a>
                    ) : (
                      <span className="text-gray-300">-</span>
                    )}
                  </td>
                  <td className="px-6 py-4 text-right font-semibold space-x-3">
                    <button 
                      onClick={() => handleOpenEditModal(item)}
                      className="text-[#8A1C14] hover:underline"
                    >
                      Edit
                    </button>
                    <button 
                      onClick={() => handleDeleteFood(item.id, item.name)}
                      className="text-red-600 hover:underline"
                    >
                      Hapus
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : (
          <div className="text-center py-20">
            <p className="text-neutral-400 text-sm">Tidak ada resep/makanan yang cocok.</p>
          </div>
        )}
      </div>

      {/* POP-UP MODAL ADD/EDIT FOOD */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm px-4 overflow-y-auto py-10">
          <div className="bg-white rounded-3xl w-full max-w-2xl shadow-2xl overflow-hidden my-auto max-h-[90vh] flex flex-col">
            
            {/* Header Modal */}
            <div className="bg-[#F6EFE9] px-6 py-4 border-b border-[#E8DFD8] flex justify-between items-center">
              <h2 className="text-lg font-serif font-bold text-[#2C1B18]">
                {editingFood ? `Edit Hidangan: ${editingFood.name}` : 'Tambah Makanan Khas Baru'}
              </h2>
              <button 
                onClick={() => setIsModalOpen(false)}
                className="text-gray-400 hover:text-red-500 font-bold text-xl transition"
              >
                ✕
              </button>
            </div>

            {/* Error Message Box */}
            {error && (
              <div className="bg-red-50 text-red-600 text-xs px-6 py-3 border-b border-red-100">
                {error}
              </div>
            )}

            {/* Isi Form Modal */}
            <form onSubmit={handleFormSubmit} className="flex-grow overflow-y-auto p-6 space-y-4 text-sm">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-[#736461] uppercase tracking-wider mb-1.5">Nama Hidangan (Wajib)</label>
                  <input 
                    type="text" 
                    name="name"
                    required
                    value={formData.name}
                    onChange={handleInputChange}
                    placeholder="Contoh: Mie Aceh Spesial" 
                    className="w-full px-4 py-2.5 bg-[#FDF8F5] border border-[#E8DFD8] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#8A1C14] text-neutral-800" 
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-[#736461] uppercase tracking-wider mb-1.5">Provinsi Asal (Wajib)</label>
                  <select 
                    name="province_id"
                    required
                    value={formData.province_id}
                    onChange={handleInputChange}
                    className="w-full px-4 py-2.5 bg-[#FDF8F5] border border-[#E8DFD8] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#8A1C14] text-neutral-800"
                  >
                    {provinces.map((prov) => (
                      <option key={prov.id} value={prov.id}>
                        {prov.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-[#736461] uppercase tracking-wider mb-1.5">Gambar (Wajib)</label>
                  <div className="space-y-2">
                    <input 
                      type="text" 
                      name="image"
                      required
                      value={formData.image}
                      onChange={handleInputChange}
                      placeholder="Contoh: mie_aceh.jpg atau http://..." 
                      className="w-full px-4 py-2.5 bg-[#FDF8F5] border border-[#E8DFD8] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#8A1C14] text-neutral-800 text-xs" 
                    />
                    <div className="flex items-center gap-3">
                      <input 
                        type="file" 
                        accept="image/*"
                        onChange={handleImageUpload}
                        className="hidden" 
                        id="upload-food-file"
                      />
                      <label 
                        htmlFor="upload-food-file"
                        className="bg-white border border-[#E8DFD8] text-xs font-semibold px-4 py-2 rounded-xl text-[#736461] cursor-pointer hover:bg-neutral-50 hover:text-[#8A1C14] transition shadow-sm inline-block"
                      >
                        {uploading ? 'Mengunggah...' : 'Pilih Gambar dari Komputer'}
                      </label>
                      {formData.image && (
                        <span className="text-[10px] text-green-600 font-mono font-bold truncate max-w-[150px]">
                          ✓ Terpilih: {formData.image.split('/').pop()}
                        </span>
                      )}
                    </div>
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-bold text-[#736461] uppercase tracking-wider mb-1.5">Tautan Video Youtube (Opsional)</label>
                  <input 
                    type="text" 
                    name="youtube_link"
                    value={formData.youtube_link}
                    onChange={handleInputChange}
                    placeholder="https://youtube.com/watch?v=..." 
                    className="w-full px-4 py-2.5 bg-[#FDF8F5] border border-[#E8DFD8] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#8A1C14] text-neutral-800" 
                  />
                </div>
              </div>

              <hr className="border-neutral-100 my-2" />

              <div>
                <label className="block text-xs font-bold text-[#736461] uppercase tracking-wider mb-1.5">Deskripsi / Cerita Warisan (Wajib)</label>
                <textarea 
                  name="description"
                  required
                  rows="3" 
                  value={formData.description}
                  onChange={handleInputChange}
                  placeholder="Tuliskan sejarah, makna, atau deskripsi rasa..." 
                  className="w-full px-4 py-2.5 bg-[#FDF8F5] border border-[#E8DFD8] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#8A1C14] text-neutral-800"
                ></textarea>
              </div>

              <div>
                <label className="block text-xs font-bold text-[#736461] uppercase tracking-wider mb-1.5">Deskripsi (Bahasa Inggris - Opsional)</label>
                <textarea 
                  name="description_en"
                  rows="3" 
                  value={formData.description_en}
                  onChange={handleInputChange}
                  placeholder="English translation of the description..." 
                  className="w-full px-4 py-2.5 bg-[#FDF8F5] border border-[#E8DFD8] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#8A1C14] text-neutral-800"
                ></textarea>
              </div>

              <hr className="border-neutral-100 my-2" />

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-[#736461] uppercase tracking-wider mb-1.5">Bahan-Bahan (Wajib - Pisahkan dengan Koma)</label>
                  <textarea 
                    name="ingredients"
                    required
                    rows="3"
                    value={formData.ingredients}
                    onChange={handleInputChange}
                    placeholder="Bawang merah, bawang putih, santan kental, cabai keriting..." 
                    className="w-full px-4 py-2.5 bg-[#FDF8F5] border border-[#E8DFD8] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#8A1C14] text-neutral-800"
                  ></textarea>
                </div>
                <div>
                  <label className="block text-xs font-bold text-[#736461] uppercase tracking-wider mb-1.5">Bahan-Bahan (Bahasa Inggris - Opsional)</label>
                  <textarea 
                    name="ingredients_en"
                    rows="3"
                    value={formData.ingredients_en}
                    onChange={handleInputChange}
                    placeholder="Shallots, garlic, thick coconut milk, curly red chili..." 
                    className="w-full px-4 py-2.5 bg-[#FDF8F5] border border-[#E8DFD8] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#8A1C14] text-neutral-800"
                  ></textarea>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-[#736461] uppercase tracking-wider mb-1.5">Langkah Memasak (Wajib)</label>
                  <textarea 
                    name="recipe"
                    required
                    rows="3"
                    value={formData.recipe}
                    onChange={handleInputChange}
                    placeholder="Tumis bumbu halus. Masukkan daging. Tuang santan..." 
                    className="w-full px-4 py-2.5 bg-[#FDF8F5] border border-[#E8DFD8] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#8A1C14] text-neutral-800"
                  ></textarea>
                </div>
                <div>
                  <label className="block text-xs font-bold text-[#736461] uppercase tracking-wider mb-1.5">Langkah Memasak (Bahasa Inggris - Opsional)</label>
                  <textarea 
                    name="recipe_en"
                    rows="3"
                    value={formData.recipe_en}
                    onChange={handleInputChange}
                    placeholder="Sauté blended spices. Add meat. Pour coconut milk..." 
                    className="w-full px-4 py-2.5 bg-[#FDF8F5] border border-[#E8DFD8] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#8A1C14] text-neutral-800"
                  ></textarea>
                </div>
              </div>

              {/* Footer Modal (Tombol) */}
              <div className="pt-4 border-t border-gray-100 flex justify-end gap-3">
                <button 
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-5 py-2.5 rounded-xl text-sm font-semibold text-[#736461] bg-white border border-gray-200 hover:bg-gray-100 transition"
                >
                  Batal
                </button>
                <button 
                  type="submit"
                  className="px-5 py-2.5 rounded-xl text-sm font-semibold text-white bg-[#8A1C14] hover:bg-[#721610] transition shadow-md"
                >
                  {editingFood ? 'Perbarui Hidangan' : 'Simpan Hidangan'}
                </button>
              </div>
            </form>

          </div>
        </div>
      )}

    </div>
  );
}

export default AdminResep;