import { useState } from 'react';

function AdminResep() {
  // 1. State untuk mengontrol muncul/hilangnya Modal
  const [isModalOpen, setIsModalOpen] = useState(false);

  const dataResep = [
    { id: 1, judul: 'Rendang Daging Sapi', provinsi: 'Sumatera Barat', kategori: 'Hidangan Utama', status: 'Diterbitkan', tanggal: '12 Okt 2026' },
    { id: 2, judul: 'Coto Makassar', provinsi: 'Sulawesi Selatan', kategori: 'Hidangan Utama', status: 'Diterbitkan', tanggal: '10 Okt 2026' },
    { id: 3, judul: 'Klepon Gula Aren', provinsi: 'Jawa Tengah', kategori: 'Jajanan', status: 'Draf', tanggal: '08 Okt 2026' },
  ];

  return (
    <div className="space-y-6 relative">
      <div className="flex justify-between items-end">
        <div>
          <h1 className="text-3xl font-serif font-bold text-[#2C1B18]">Manajemen Resep</h1>
          <p className="text-sm text-[#736461] mt-1">Kelola dan perbarui koleksi resep Nusantara.</p>
        </div>
        {/* 2. Tombol untuk membuka Modal */}
        <button 
          onClick={() => setIsModalOpen(true)}
          className="bg-[#8A1C14] text-white px-5 py-2 rounded-xl text-sm font-semibold hover:bg-[#721610] transition"
        >
          + Tambah Resep Baru
        </button>
      </div>

      <div className="bg-white rounded-2xl border border-[#E8DFD8] overflow-hidden shadow-sm">
        <div className="p-4 border-b border-[#E8DFD8] flex gap-4">
          <input type="text" placeholder="Cari resep..." className="px-4 py-2 bg-[#FDF8F5] border border-[#E8DFD8] rounded-lg text-sm w-1/3 outline-none focus:border-[#8A1C14]" />
        </div>
        <table className="w-full text-left text-sm">
          <thead className="bg-[#F6EFE9] text-[#736461] text-xs uppercase tracking-wider">
            <tr>
              <th className="px-6 py-4 font-semibold">Judul Resep</th>
              <th className="px-6 py-4 font-semibold">Provinsi</th>
              <th className="px-6 py-4 font-semibold">Kategori</th>
              <th className="px-6 py-4 font-semibold">Status</th>
              <th className="px-6 py-4 font-semibold">Aksi</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#E8DFD8]">
            {dataResep.map((item) => (
              <tr key={item.id} className="hover:bg-[#FDF8F5] transition">
                <td className="px-6 py-4 font-medium text-[#2C1B18]">{item.judul}</td>
                <td className="px-6 py-4 text-[#736461]">{item.provinsi}</td>
                <td className="px-6 py-4 text-[#736461]">{item.kategori}</td>
                <td className="px-6 py-4">
                  <span className={`px-2 py-1 rounded text-xs font-semibold ${item.status === 'Diterbitkan' ? 'bg-green-100 text-green-700' : 'bg-orange-100 text-orange-700'}`}>
                    {item.status}
                  </span>
                </td>
                <td className="px-6 py-4 text-[#8A1C14] font-bold cursor-pointer hover:underline">Edit</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* ==============================
          3. KOMPONEN POP-UP MODAL 
          ============================== */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm px-4">
          <div className="bg-white rounded-3xl w-full max-w-lg shadow-2xl overflow-hidden">
            
            {/* Header Modal */}
            <div className="bg-[#F6EFE9] px-6 py-4 border-b border-[#E8DFD8] flex justify-between items-center">
              <h2 className="text-lg font-serif font-bold text-[#2C1B18]">Tambah Resep Baru</h2>
              <button 
                onClick={() => setIsModalOpen(false)}
                className="text-gray-400 hover:text-red-500 font-bold text-xl transition"
              >
                ✕
              </button>
            </div>

            {/* Isi Form Modal */}
            <div className="p-6 space-y-4">
              <div>
                <label className="block text-xs font-bold text-[#736461] uppercase tracking-wider mb-1.5">Judul Resep</label>
                <input type="text" placeholder="Contoh: Nasi Goreng Kampung" className="w-full px-4 py-2.5 bg-[#FDF8F5] border border-[#E8DFD8] rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#8A1C14]" />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-[#736461] uppercase tracking-wider mb-1.5">Provinsi</label>
                  <select className="w-full px-4 py-2.5 bg-[#FDF8F5] border border-[#E8DFD8] rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#8A1C14]">
                    <option>Sumatera Barat</option>
                    <option>Jawa Tengah</option>
                    <option>Sulawesi Selatan</option>
                    <option>Bali</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold text-[#736461] uppercase tracking-wider mb-1.5">Kategori</label>
                  <select className="w-full px-4 py-2.5 bg-[#FDF8F5] border border-[#E8DFD8] rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#8A1C14]">
                    <option>Hidangan Utama</option>
                    <option>Jajanan / Kue</option>
                    <option>Minuman</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-[#736461] uppercase tracking-wider mb-1.5">Deskripsi Singkat</label>
                <textarea rows="3" placeholder="Tuliskan cerita singkat tentang resep ini..." className="w-full px-4 py-2.5 bg-[#FDF8F5] border border-[#E8DFD8] rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#8A1C14]"></textarea>
              </div>
            </div>

            {/* Footer Modal (Tombol) */}
            <div className="px-6 py-4 bg-gray-50 border-t border-gray-100 flex justify-end gap-3">
              <button 
                onClick={() => setIsModalOpen(false)}
                className="px-5 py-2 rounded-xl text-sm font-semibold text-[#736461] bg-white border border-gray-200 hover:bg-gray-100 transition"
              >
                Batal
              </button>
              <button 
                onClick={() => {
                  alert("Simulasi: Resep berhasil disimpan!");
                  setIsModalOpen(false);
                }}
                className="px-5 py-2 rounded-xl text-sm font-semibold text-white bg-[#8A1C14] hover:bg-[#721610] transition"
              >
                Simpan Resep
              </button>
            </div>

          </div>
        </div>
      )}

    </div>
  );
}

export default AdminResep;