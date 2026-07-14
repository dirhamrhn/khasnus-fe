import { useState, useEffect } from 'react';
import { api } from '../../../services/api';

function getProvinceImage(name) {
  // Beautiful landscape fallback mapping or check if image is URL
  return 'https://images.unsplash.com/photo-1501179691627-eeaa65ea017c?w=600&auto=format&fit=crop&q=60';
}

function AdminWilayah() {
  const [provinces, setProvinces] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  
  // Modal & Form states
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingProvince, setEditingProvince] = useState(null);
  const [formData, setFormData] = useState({
    name: '',
    alternate_name: '',
    image: ''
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
    fetchProvinces();
  }, []);

  const fetchProvinces = async () => {
    setLoading(true);
    try {
      // Direct array from GET /provinces
      const data = await api.getProvinces();
      setProvinces(data);
    } catch (err) {
      console.error('Error fetching admin provinces list', err);
    } finally {
      setLoading(false);
    }
  };

  const handleOpenAddModal = () => {
    setEditingProvince(null);
    setFormData({
      name: '',
      alternate_name: '',
      image: ''
    });
    setError('');
    setIsModalOpen(true);
  };

  const handleOpenEditModal = (prov) => {
    setEditingProvince(prov);
    setFormData({
      name: prov.name || '',
      alternate_name: prov.alternate_name || '',
      image: prov.image || ''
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
      if (editingProvince) {
        // Edit flow
        await api.adminUpdateProvince(editingProvince.id, formData);
        alert('Provinsi berhasil diperbarui!');
      } else {
        // Add flow
        await api.adminCreateProvince(formData);
        alert('Provinsi baru berhasil ditambahkan!');
      }
      setIsModalOpen(false);
      fetchProvinces();
    } catch (err) {
      console.error(err);
      const msg = err.response?.data?.message || 'Gagal menyimpan provinsi. Periksa data inputan Anda.';
      setError(msg);
    }
  };

  const handleDeleteProvince = async (id, name) => {
    if (window.confirm(`Apakah Anda yakin ingin menghapus wilayah "${name}"? Seluruh hidangan dalam wilayah ini mungkin juga akan terpengaruh.`)) {
      try {
        await api.adminDeleteProvince(id);
        alert('Provinsi berhasil dihapus!');
        fetchProvinces();
      } catch (err) {
        console.error('Delete error', err);
        alert('Gagal menghapus provinsi.');
      }
    }
  };

  const filteredProvinces = provinces.filter(prov =>
    prov.name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
    prov.alternate_name?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="space-y-6 font-sans">
      <div className="flex flex-col sm:flex-row sm:justify-between sm:items-end gap-4">
        <div>
          <h1 className="text-3xl font-serif font-bold text-[#2C1B18]">Kelola Eksplorasi Provinsi</h1>
          <p className="text-sm text-[#736461] mt-1">Atur sorotan wilayah dan deskripsi nama untuk setiap provinsi di Indonesia.</p>
        </div>
        <div className="flex gap-3">
          <input 
            type="text"
            placeholder="Cari provinsi..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="px-4 py-2 border border-[#E8DFD8] rounded-xl text-xs bg-[#FDF8F5] focus:outline-none focus:border-[#8A1C14] text-neutral-800"
          />
          <button 
            onClick={handleOpenAddModal}
            className="bg-[#8A1C14] text-white px-5 py-2.5 rounded-xl text-xs font-semibold hover:bg-[#721610] transition shadow-md whitespace-nowrap"
          >
            + Tambah Provinsi
          </button>
        </div>
      </div>

      {loading ? (
        <div className="flex justify-center items-center py-20">
          <div className="animate-spin rounded-full h-10 w-10 border-t-2 border-b-2 border-[#8A1C14]"></div>
        </div>
      ) : filteredProvinces.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {filteredProvinces.map((wilayah) => {
            const hasUrlImage = wilayah.image && (wilayah.image.startsWith('http') || wilayah.image.endsWith('.jpg') || wilayah.image.endsWith('.png'));
            const displayImage = hasUrlImage ? (wilayah.image.startsWith('http') ? wilayah.image : `http://localhost:8000/storage/${wilayah.image.trim()}`) : getProvinceImage(wilayah.name);

            return (
              <div key={wilayah.id} className="bg-white p-5 rounded-2xl border border-[#E8DFD8] shadow-sm hover:shadow-md transition flex flex-col justify-between min-h-[220px]">
                <div>
                  <div className="h-32 bg-gray-200 rounded-xl mb-4 overflow-hidden">
                    <img 
                      src={displayImage} 
                      alt={wilayah.name} 
                      className="w-full h-full object-cover"
                      onError={(e) => {
                        e.target.src = getProvinceImage(wilayah.name);
                      }}
                    />
                  </div>
                  <h3 className="text-lg font-serif font-bold text-[#2C1B18] mb-1">{wilayah.name}</h3>
                  <p className="text-xs text-[#736461] leading-relaxed italic truncate">
                    {wilayah.alternate_name || 'Tidak ada nama alternatif.'}
                  </p>
                </div>
                
                <div className="mt-4 pt-4 border-t border-[#E8DFD8] flex justify-end gap-3 font-semibold text-xs">
                  <button 
                    onClick={() => handleOpenEditModal(wilayah)}
                    className="text-[#8A1C14] hover:underline"
                  >
                    Edit Data
                  </button>
                  <button 
                    onClick={() => handleDeleteProvince(wilayah.id, wilayah.name)}
                    className="text-red-600 hover:underline"
                  >
                    Hapus
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="text-center py-20 bg-white rounded-2xl border border-[#E8DFD8]">
          <p className="text-neutral-400 text-sm">Tidak ada wilayah provinsi terdaftar.</p>
        </div>
      )}

      {/* POP-UP MODAL ADD/EDIT PROVINCE */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm px-4">
          <div className="bg-white rounded-3xl w-full max-w-md shadow-2xl overflow-hidden">
            
            {/* Header Modal */}
            <div className="bg-[#F6EFE9] px-6 py-4 border-b border-[#E8DFD8] flex justify-between items-center">
              <h2 className="text-lg font-serif font-bold text-[#2C1B18]">
                {editingProvince ? 'Edit Wilayah Provinsi' : 'Tambah Provinsi Baru'}
              </h2>
              <button 
                onClick={() => setIsModalOpen(false)}
                className="text-gray-400 hover:text-red-500 font-bold text-xl transition"
              >
                ✕
              </button>
            </div>

            {/* Error box */}
            {error && (
              <div className="bg-red-50 text-red-600 text-xs px-6 py-3 border-b border-red-100">
                {error}
              </div>
            )}

            {/* Form */}
            <form onSubmit={handleFormSubmit} className="p-6 space-y-4 text-sm">
              <div>
                <label className="block text-xs font-bold text-[#736461] uppercase tracking-wider mb-1.5">Nama Provinsi (Wajib)</label>
                <input 
                  type="text" 
                  name="name"
                  required
                  value={formData.name}
                  onChange={handleInputChange}
                  placeholder="Contoh: Jawa Barat" 
                  className="w-full px-4 py-2.5 bg-[#FDF8F5] border border-[#E8DFD8] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#8A1C14] text-neutral-800" 
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-[#736461] uppercase tracking-wider mb-1.5">Nama Alternatif (Wajib)</label>
                <input 
                  type="text" 
                  name="alternate_name"
                  required
                  value={formData.alternate_name}
                  onChange={handleInputChange}
                  placeholder="Contoh: Jabar, Parahyangan" 
                  className="w-full px-4 py-2.5 bg-[#FDF8F5] border border-[#E8DFD8] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#8A1C14] text-neutral-800" 
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-[#736461] uppercase tracking-wider mb-1.5">Gambar (Wajib)</label>
                <div className="space-y-2">
                  <input 
                    type="text" 
                    name="image"
                    required
                    value={formData.image}
                    onChange={handleInputChange}
                    placeholder="Contoh: jabar.jpg atau http://..." 
                    className="w-full px-4 py-2.5 bg-[#FDF8F5] border border-[#E8DFD8] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#8A1C14] text-neutral-800 text-xs" 
                  />
                  <div className="flex items-center gap-3">
                    <input 
                      type="file" 
                      accept="image/*"
                      onChange={handleImageUpload}
                      className="hidden" 
                      id="upload-prov-file"
                    />
                    <label 
                      htmlFor="upload-prov-file"
                      className="bg-white border border-[#E8DFD8] text-xs font-semibold px-4 py-2 rounded-xl text-[#736461] cursor-pointer hover:bg-neutral-50 hover:text-[#8A1C14] transition shadow-sm inline-block"
                    >
                      {uploading ? 'Mengunggah...' : 'Pilih Gambar dari Komputer'}
                    </label>
                    {formData.image && (
                      <span className="text-[10px] text-green-600 font-mono font-bold truncate max-w-[200px]">
                        ✓ Terpilih: {formData.image.split('/').pop()}
                      </span>
                    )}
                  </div>
                </div>
              </div>

              {/* Footer Buttons */}
              <div className="pt-4 border-t border-gray-100 flex justify-end gap-3">
                <button 
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-5 py-2.5 rounded-xl font-semibold text-[#736461] bg-white border border-gray-200 hover:bg-gray-100 transition"
                >
                  Batal
                </button>
                <button 
                  type="submit"
                  className="px-5 py-2.5 rounded-xl font-semibold text-white bg-[#8A1C14] hover:bg-[#721610] transition shadow-md"
                >
                  {editingProvince ? 'Simpan Perubahan' : 'Simpan Provinsi'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}

export default AdminWilayah;