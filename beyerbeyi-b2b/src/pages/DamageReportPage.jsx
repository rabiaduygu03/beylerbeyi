import React, { useState, useEffect } from 'react';
import { useShop } from '../context/ShopContext';
import { getDamageReports, createDamageReport } from '../services/damageReportService';
import { toast } from 'react-hot-toast';

export default function DamageReportPage() {
  const { products } = useShop();
  const [reports, setReports] = useState([]);
  
  const fetchDamageReports = async () => {
    try {
      const data = await getDamageReports();
      setReports(data);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchDamageReports();
  }, []);

  const [formData, setFormData] = useState({
    productId: '',
    quantity: '',
    reason: 'Nakliye Hasarı',
    notes: '',
    imageName: ''
  });

  const reasons = [
    'Nakliye Hasarı',
    'Üretim Hatası',
    'Son Kullanma Tarihi (SKT)',
    'Eksik Ürün Çıktı',
    'Diğer'
  ];

  const handleFileChange = (e) => {
    if (e.target.files && e.target.files[0]) {
      setFormData({ ...formData, imageName: e.target.files[0].name });
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.productId || !formData.quantity || formData.quantity <= 0) {
      toast.error('Lütfen geçerli bir ürün ve miktar seçiniz.');
      return;
    }

    try {
      await createDamageReport(JSON.stringify({
        productId: parseInt(formData.productId, 10),
        quantity: parseInt(formData.quantity, 10),
        reason: formData.reason,
        notes: formData.notes || null,
        imageName: formData.imageName || null
      }));
      
      toast.success('Hasar bildirimi başarıyla oluşturuldu.');
      fetchDamageReports();
      setFormData({
        productId: '',
        quantity: '',
        reason: 'Nakliye Hasarı',
        notes: '',
        imageName: ''
      });
    } catch (err) {
      console.error(err);
      toast.error('Hasar bildirimi gönderilemedi.');
    }
  };

  const formatDate = (isoString) => {
    const d = new Date(isoString);
    return d.toLocaleDateString('tr-TR', { day: '2-digit', month: 'short', year: 'numeric' });
  };

  return (
    <div className="space-y-6">
      {/* Form Section */}
      <section className="rounded-2xl border border-neutral-200 bg-white p-6 shadow-sm">
        <div className="mb-6">
          <h2 className="text-xl font-black text-[#111111]">Yeni Fire / Hasar Bildirimi</h2>
          <p className="mt-1 text-sm font-medium text-neutral-500">
            Lütfen hasarlı veya fire olan ürünlerinizi sisteme bildirin. İnceleme sonrası onaylanacaktır.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="grid gap-6 sm:grid-cols-2">
          {/* Ürün Seçimi */}
          <div className="flex flex-col gap-2">
            <label className="text-xs font-bold uppercase tracking-wider text-neutral-500">Ürün Seçimi</label>
            <select
              value={formData.productId}
              onChange={(e) => setFormData({ ...formData, productId: e.target.value })}
              className="h-11 rounded-md border border-neutral-300 bg-neutral-50 px-3 text-sm font-semibold outline-none transition focus:border-red-600 focus:bg-white focus:ring-4 focus:ring-red-100"
              required
            >
              <option value="" disabled>Lütfen ürün seçin...</option>
              {products?.map((p) => (
                <option key={p.id} value={p.id}>{p.name}</option>
              ))}
            </select>
          </div>

          {/* Fire Miktarı */}
          <div className="flex flex-col gap-2">
            <label className="text-xs font-bold uppercase tracking-wider text-neutral-500">Fire Miktarı (Koli/Kutu)</label>
            <input
              type="number"
              min="1"
              value={formData.quantity}
              onChange={(e) => setFormData({ ...formData, quantity: e.target.value })}
              className="h-11 rounded-md border border-neutral-300 bg-neutral-50 px-3 text-sm font-semibold outline-none transition focus:border-red-600 focus:bg-white focus:ring-4 focus:ring-red-100"
              placeholder="Örn: 5"
              required
            />
          </div>

          {/* Fire Nedeni */}
          <div className="flex flex-col gap-2">
            <label className="text-xs font-bold uppercase tracking-wider text-neutral-500">Hasar Nedeni</label>
            <select
              value={formData.reason}
              onChange={(e) => setFormData({ ...formData, reason: e.target.value })}
              className="h-11 rounded-md border border-neutral-300 bg-neutral-50 px-3 text-sm font-semibold outline-none transition focus:border-red-600 focus:bg-white focus:ring-4 focus:ring-red-100"
            >
              {reasons.map((r) => (
                <option key={r} value={r}>{r}</option>
              ))}
            </select>
          </div>

          {/* Fotoğraf Yükleme */}
          <div className="flex flex-col gap-2">
            <label className="text-xs font-bold uppercase tracking-wider text-neutral-500">Hasar Görseli (İsteğe Bağlı)</label>
            <div className="relative flex h-11 w-full items-center justify-center rounded-md border border-dashed border-neutral-400 bg-neutral-50 hover:bg-neutral-100 transition cursor-pointer">
              <input
                type="file"
                accept="image/*"
                onChange={handleFileChange}
                className="absolute inset-0 h-full w-full opacity-0 cursor-pointer"
              />
              <span className="text-sm font-semibold text-neutral-600">
                {formData.imageName ? formData.imageName : 'Fotoğraf Seç veya Sürükle'}
              </span>
            </div>
          </div>

          {/* Ek Açıklama */}
          <div className="flex flex-col gap-2 sm:col-span-2">
            <label className="text-xs font-bold uppercase tracking-wider text-neutral-500">Açıklama / Notlar</label>
            <textarea
              rows="3"
              value={formData.notes}
              onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
              className="rounded-md border border-neutral-300 bg-neutral-50 p-3 text-sm font-semibold outline-none transition focus:border-red-600 focus:bg-white focus:ring-4 focus:ring-red-100"
              placeholder="Sorunu kısaca detaylandırabilirsiniz..."
            ></textarea>
          </div>

          {/* Gönder Butonu */}
          <div className="sm:col-span-2 flex justify-end pt-2">
            <button
              type="submit"
              className="h-12 w-full rounded-md bg-[#111111] px-8 text-sm font-bold text-white transition hover:bg-red-700 sm:w-auto"
            >
              Bildirimi Gönder
            </button>
          </div>
        </form>
      </section>

      {/* Tablo Section */}
      <section className="rounded-2xl border border-neutral-200 bg-white shadow-sm overflow-hidden">
        <div className="border-b border-neutral-200 px-6 py-5 bg-[#fff7f2]">
          <h3 className="text-lg font-black text-[#111111]">Geçmiş Bildirimlerim</h3>
        </div>
        
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm text-neutral-600">
            <thead className="bg-neutral-50 text-xs uppercase text-neutral-700">
              <tr>
                <th scope="col" className="px-6 py-4 font-bold">Kayıt No</th>
                <th scope="col" className="px-6 py-4 font-bold">Tarih</th>
                <th scope="col" className="px-6 py-4 font-bold">Ürün</th>
                <th scope="col" className="px-6 py-4 font-bold text-center">Miktar</th>
                <th scope="col" className="px-6 py-4 font-bold">Neden</th>
                <th scope="col" className="px-6 py-4 font-bold text-center">Durum</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-200">
              {reports.length === 0 ? (
                <tr>
                  <td colSpan="6" className="px-6 py-12 text-center">
                    <p className="text-base font-bold text-neutral-800">Henüz hiç bildirim oluşturmadınız.</p>
                    <p className="mt-1 text-sm text-neutral-500">Fire ve hasar girişleriniz burada listelenecektir.</p>
                  </td>
                </tr>
              ) : (
                reports.map((report) => (
                  <tr key={report.id} className="transition-colors hover:bg-neutral-50">
                    <td className="px-6 py-4 font-bold text-[#111111]">{report.id}</td>
                    <td className="px-6 py-4 font-medium">{formatDate(report.date)}</td>
                    <td className="px-6 py-4 font-bold text-[#111111]">{report.productName}</td>
                    <td className="px-6 py-4 text-center font-black text-red-600">{report.quantity}</td>
                    <td className="px-6 py-4 font-medium">{report.reason}</td>
                    <td className="px-6 py-4 text-center">
                      <span className="inline-flex items-center rounded-full bg-amber-100 px-2.5 py-0.5 text-xs font-bold text-amber-800">
                        {report.status}
                      </span>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
