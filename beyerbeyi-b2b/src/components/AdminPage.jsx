import React from 'react';
import { toast } from 'react-hot-toast';
import ReportCard from './ReportCard';
import { formatCurrency } from '../utils/formatters';

export default function AdminPage({
  activeOrders,
  canceledOrders,
  confirmedRevenue,
  products,
  topProducts,
  orders,
  damageReports,
  fetchDamageReports,
  fetchProducts,
  token,
  API_URL,
}) {
  const averageOrder = activeOrders.length
    ? confirmedRevenue / activeOrders.length
    : 0;
  const totalBoxes = activeOrders.reduce(
    (total, order) => total + order.quantity,
    0,
  );
  const latestDamageReports = damageReports?.slice(0, 5) || [];
  const formatDate = (dateString) =>
    new Date(dateString).toLocaleDateString('tr-TR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
    });

  const handleUpdateDamageReportStatus = (reportId, status) => {
    fetch(`${API_URL}/damageReports/${reportId}/status`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ status }),
    })
      .then(async (res) => {
        if (!res.ok) {
          const errText = await res.text().catch(() => '');
          throw new Error(errText || 'Hasar bildirim durumu güncellenemedi.');
        }
        return res.json();
      })
      .then(() => {
        toast.success(`Hasar bildirimi ${status.toLowerCase()} olarak güncellendi.`);
        if (fetchDamageReports) fetchDamageReports();
      })
      .catch((err) => {
        console.error('Hasar raporu durum güncelleme hatası:', err);
        toast.error(err.message || 'Durum güncellenemedi.');
      });
  };

  const [formData, setFormData] = React.useState({
    name: '',
    category: '',
    price: '',
    stock: '',
    unit: 'Adet',
    description: '',
    imageUrl: '',
  });
  const [editingProductId, setEditingProductId] = React.useState(null);
  const [isSubmitting, setIsSubmitting] = React.useState(false);

  const resetForm = () => {
    setEditingProductId(null);
    setFormData({
      name: '',
      category: '',
      price: '',
      stock: '',
      unit: 'Adet',
      description: '',
      imageUrl: '',
    });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!formData.name || !formData.category || !formData.price || !formData.stock) {
      toast.error('Lütfen zorunlu alanları doldurun.');
      return;
    }

    const method = editingProductId ? 'PUT' : 'POST';
    const endpoint = editingProductId
      ? `${API_URL}/products/${editingProductId}`
      : `${API_URL}/products`;

    setIsSubmitting(true);
    fetch(endpoint, {
      method,
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({
        name: formData.name,
        category: formData.category,
        price: Number(formData.price),
        stock: parseInt(formData.stock, 10),
        unit: formData.unit,
        description: formData.description || null,
        imageUrl: formData.imageUrl || null,
      }),
    })
      .then(async (res) => {
        if (!res.ok) {
          const errData = await res.json().catch(() => ({}));
          throw new Error(errData.message || 'Ürün kaydı sırasında bir hata oluştu.');
        }
        return res.json();
      })
      .then((data) => {
        toast.success(
          editingProductId
            ? 'Ürün başarıyla güncellendi!'
            : 'Yeni ürün başarıyla veritabanına eklendi!'
        );
        resetForm();
        if (fetchProducts) fetchProducts();
      })
      .catch((err) => {
        console.error('Ürün kaydetme hatası:', err);
        toast.error(err.message || 'Sunucu ile iletişim kurulamadı.');
      })
      .finally(() => setIsSubmitting(false));
  };

  const handleEditProduct = (product) => {
    setEditingProductId(product.id);
    setFormData({
      name: product.name || '',
      category: product.category || '',
      price: product.price ?? '',
      stock: product.stock ?? '',
      unit: product.unit || 'Adet',
      description: product.description || '',
      imageUrl: product.imageUrl || '',
    });
  };

  const handleCancelEdit = () => {
    resetForm();
  };

  const handleDeleteProduct = (productId) => {
    if (!window.confirm('Bu ürünü silmek istediğinize emin misiniz?')) return;

    fetch(`${API_URL}/products/${productId}`, {
      method: 'DELETE',
      headers: {
        Authorization: `Bearer ${token}`,
      },
    })
      .then(async (res) => {
        if (!res.ok) {
          const errData = await res.json().catch(() => ({}));
          throw new Error(errData.message || 'Ürün silinirken bir hata oluştu.');
        }
        toast.success('Ürün başarıyla silindi!');
        resetForm();
        if (fetchProducts) fetchProducts();
      })
      .catch((err) => {
        console.error('Ürün silme hatası:', err);
        toast.error(err.message || 'Ürün silinemedi.');
      });
  };

  return (
    <section className="space-y-6">
      <div>
        <p className="text-sm font-bold uppercase tracking-[0.18em] text-emerald-700">
          Mağaza yönetimi
        </p>
        <h2 className="mt-2 text-3xl font-black">
          Finansal durum ve raporlama
        </h2>
      </div>

      <div className="grid gap-4 md:grid-cols-4">
        <ReportCard title="Toplam ciro" value={formatCurrency(confirmedRevenue)} />
        <ReportCard title="Aktif sipariş" value={activeOrders.length} />
        <ReportCard title="İptal sipariş" value={canceledOrders.length} />
        <ReportCard title="Ortalama sepet" value={formatCurrency(averageOrder)} />
      </div>

      <div className="grid gap-6 lg:grid-cols-[1fr_360px]">
        <div className="rounded-lg border border-neutral-200 bg-white p-5 shadow-sm">
          <h3 className="text-lg font-black">Ürün performansı</h3>
          <div className="mt-4 space-y-3">
            {topProducts.length === 0 ? (
              <p className="rounded-md bg-neutral-50 p-4 text-sm font-medium text-neutral-500">
                Rapor için onaylanmış sipariş bekleniyor.
              </p>
            ) : (
              topProducts.map((product) => (
                <div
                   key={product.name}
                  className="flex items-center justify-between rounded-md border border-neutral-200 p-3"
                >
                  <div>
                    <p className="font-black">{product.name}</p>
                    <p className="text-sm font-semibold text-neutral-500">
                      {product.quantity} kutu satıldı
                    </p>
                  </div>
                  <p className="font-black text-emerald-700">
                    {formatCurrency(product.revenue)}
                  </p>
                </div>
              ))
            )}
          </div>
        </div>

        <div className="space-y-6">
          <div className="rounded-lg border border-neutral-200 bg-white p-5 shadow-sm">
            <h3 className="text-lg font-black">Stok ve operasyon</h3>
            <div className="mt-4 space-y-3 text-sm font-bold">
              <div className="flex justify-between">
                <span className="text-neutral-500">Katalogdaki ürün</span>
                <span>{products.length}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-neutral-500">Siparişlenen kutu</span>
                <span>{totalBoxes}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-neutral-500">Tahsil edilecek</span>
                <span>{formatCurrency(confirmedRevenue)}</span>
              </div>
              <div className="flex justify-between border-t border-neutral-200 pt-3">
                <span className="text-neutral-500">Rapor durumu</span>
                <span>Güncel</span>
              </div>
            </div>
          </div>

          <div className="rounded-lg border border-neutral-200 bg-white p-5 shadow-sm">
            <h3 className="text-lg font-black border-b border-neutral-100 pb-2 text-neutral-800">
              Yeni Ürün Ekle
            </h3>
            <form onSubmit={handleSubmit} className="mt-4 space-y-3.5 text-sm font-semibold">
              <div>
                <label className="block text-xs font-bold text-neutral-500 uppercase tracking-wider mb-1">
                  Ürün Adı *
                </label>
                <input
                  type="text"
                  required
                  placeholder="Örn: Fıstıklı Baklava"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="w-full h-10 rounded border border-neutral-300 bg-neutral-50 px-3 font-normal outline-none transition focus:border-red-600 focus:bg-white"
                />
              </div>
              
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-neutral-500 uppercase tracking-wider mb-1">
                    Kategori *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="Örn: Şerbetli Tatlı"
                    value={formData.category}
                    onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                    className="w-full h-10 rounded border border-neutral-300 bg-neutral-50 px-3 font-normal outline-none transition focus:border-red-600 focus:bg-white"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-neutral-500 uppercase tracking-wider mb-1">
                    Birim *
                  </label>
                  <select
                    value={formData.unit}
                    onChange={(e) => setFormData({ ...formData, unit: e.target.value })}
                    className="w-full h-10 rounded border border-neutral-300 bg-neutral-50 px-3 font-normal outline-none transition focus:border-red-600 focus:bg-white"
                  >
                    <option value="Adet">Adet</option>
                    <option value="Kutu">Kutu</option>
                    <option value="Set">Set</option>
                    <option value="Kg">Kg</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-neutral-500 uppercase tracking-wider mb-1">
                    Fiyat * (₺)
                  </label>
                  <input
                    type="number"
                    required
                    min="0"
                    step="0.01"
                    placeholder="0.00"
                    value={formData.price}
                    onChange={(e) => setFormData({ ...formData, price: e.target.value })}
                    className="w-full h-10 rounded border border-neutral-300 bg-neutral-50 px-3 font-normal outline-none transition focus:border-red-600 focus:bg-white"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-neutral-500 uppercase tracking-wider mb-1">
                    Stok *
                  </label>
                  <input
                    type="number"
                    required
                    min="0"
                    placeholder="100"
                    value={formData.stock}
                    onChange={(e) => setFormData({ ...formData, stock: e.target.value })}
                    className="w-full h-10 rounded border border-neutral-300 bg-neutral-50 px-3 font-normal outline-none transition focus:border-red-600 focus:bg-white"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-neutral-500 uppercase tracking-wider mb-1">
                  Açıklama
                </label>
                <textarea
                  placeholder="Ürün detay açıklaması..."
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  className="w-full h-16 rounded border border-neutral-300 bg-neutral-50 p-2.5 font-normal outline-none transition focus:border-red-600 focus:bg-white resize-none"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-neutral-500 uppercase tracking-wider mb-1">
                  Ürün Görseli (Dosya Yükle)
                </label>
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) => {
                    if (e.target.files && e.target.files[0]) {
                      const file = e.target.files[0];
                      const uploadData = new FormData();
                      uploadData.append('file', file);

                      const toastId = toast.loading('Görsel sunucuya yükleniyor...');
                      fetch(`${API_URL}/products/upload`, {
                        method: 'POST',
                        headers: {
                          Authorization: `Bearer ${token}`,
                        },
                        body: uploadData,
                      })
                        .then((res) => {
                          toast.dismiss(toastId);
                          if (!res.ok) throw new Error('Resim yüklenemedi.');
                          return res.json();
                        })
                        .then((data) => {
                          toast.success('Görsel başarıyla yüklendi!');
                          setFormData((prev) => ({ ...prev, imageUrl: data.imageUrl }));
                        })
                        .catch((err) => {
                          toast.dismiss(toastId);
                          console.error(err);
                          toast.error('Görsel yüklenirken bir hata oluştu.');
                        });
                    }
                  }}
                  className="w-full h-10 rounded border border-neutral-300 bg-neutral-50 px-3 font-normal outline-none transition focus:border-red-600 focus:bg-white pt-1.5"
                />
                {formData.imageUrl && (
                  <p className="mt-1 text-xs text-neutral-500 truncate">
                    Yüklenen Görsel: <span className="font-semibold">{formData.imageUrl}</span>
                  </p>
                )}
              </div>

              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full h-11 bg-red-600 hover:bg-red-700 active:bg-red-800 disabled:bg-neutral-300 text-white font-bold rounded-lg transition shadow hover:shadow-md cursor-pointer mt-2"
              >
                {isSubmitting ? 'Kaydediliyor...' : 'Ürünü Veritabanına Ekle'}
              </button>
            </form>
          </div>
        </div>
      </div>

      <div className="rounded-lg border border-neutral-200 bg-white p-5 shadow-sm">
        <div className="mb-4 flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
          <div>
            <h3 className="text-lg font-black">Mevcut Ürünler</h3>
            <p className="text-sm text-neutral-500">
              Buradan ürünleri düzenleyebilir veya silebilirsiniz.
            </p>
          </div>
          {editingProductId && (
            <button
              type="button"
              onClick={handleCancelEdit}
              className="inline-flex items-center rounded-md border border-neutral-300 bg-white px-4 py-2 text-sm font-bold text-neutral-700 transition hover:bg-neutral-50"
            >
              Düzenlemeyi İptal Et
            </button>
          )}
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm text-neutral-600">
            <thead className="bg-[#f9fafb] text-xs uppercase text-neutral-700">
              <tr>
                <th className="px-4 py-3 font-semibold">Ürün</th>
                <th className="px-4 py-3 font-semibold">Kategori</th>
                <th className="px-4 py-3 font-semibold text-right">Fiyat</th>
                <th className="px-4 py-3 font-semibold text-center">Stok</th>
                <th className="px-4 py-3 font-semibold text-right">İşlem</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-200">
              {products.length === 0 ? (
                <tr>
                  <td colSpan="5" className="px-4 py-8 text-center text-sm text-neutral-500">
                    Mevcut ürün bulunamadı.
                  </td>
                </tr>
              ) : (
                products.map((product) => (
                  <tr key={product.id} className="hover:bg-neutral-50">
                    <td className="px-4 py-3 font-semibold text-neutral-900">
                      {product.name}
                    </td>
                    <td className="px-4 py-3 text-neutral-500">{product.category}</td>
                    <td className="px-4 py-3 text-right font-black text-red-600">
                      {formatCurrency(product.price)}
                    </td>
                    <td className="px-4 py-3 text-center text-neutral-700">{product.stock}</td>
                    <td className="px-4 py-3 text-right">
                      <div className="flex justify-end gap-2">
                        <button
                          type="button"
                          onClick={() => handleEditProduct(product)}
                          className="rounded-md border border-neutral-300 bg-white px-3 py-1 text-xs font-bold text-neutral-700 transition hover:bg-neutral-50"
                        >
                          ✏️ Düzenle
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteProduct(product.id)}
                          className="rounded-md border border-red-200 bg-red-50 px-3 py-1 text-xs font-bold text-red-700 transition hover:bg-red-100"
                        >
                          🗑️ Sil
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      <div className="rounded-lg border border-neutral-200 bg-white p-5 shadow-sm">
        <div className="mb-4 flex items-center justify-between">
          <div>
            <h3 className="text-lg font-black">Hasar / Fire Bildirimleri</h3>
            <p className="text-sm text-neutral-500">
              Hasar bildirimleriniz yönetim panelinde burada görünür.
            </p>
          </div>
          <span className="rounded-full bg-amber-100 px-3 py-1 text-xs font-semibold text-amber-800">
            Toplam {damageReports?.length || 0} adet
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm text-neutral-600">
            <thead className="bg-[#f9fafb] text-xs uppercase text-neutral-700">
              <tr>
                <th className="px-4 py-3 font-semibold">Bildirim No</th>
                <th className="px-4 py-3 font-semibold">Ürün</th>
                <th className="px-4 py-3 font-semibold text-center">Miktar</th>
                <th className="px-4 py-3 font-semibold">Neden</th>
                <th className="px-4 py-3 font-semibold">Durum</th>
                <th className="px-4 py-3 font-semibold text-right">Tarih</th>
                <th className="px-4 py-3 font-semibold text-right">Aksiyon</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-200">
              {damageReports?.length === 0 ? (
                <tr>
                  <td colSpan="7" className="px-4 py-8 text-center text-sm text-neutral-500">
                    Henüz hasar/fire bildirimi bulunmuyor.
                  </td>
                </tr>
              ) : (
                latestDamageReports.map((report) => (
                  <tr key={report.id} className="hover:bg-neutral-50">
                    <td className="px-4 py-3 font-semibold text-neutral-900">{report.id}</td>
                    <td className="px-4 py-3 text-neutral-700">{report.productName}</td>
                    <td className="px-4 py-3 text-center text-neutral-700">{report.quantity}</td>
                    <td className="px-4 py-3 text-neutral-700">{report.reason}</td>
                    <td className="px-4 py-3 text-neutral-700">{report.status}</td>
                    <td className="px-4 py-3 text-right text-neutral-500">{formatDate(report.date)}</td>
                    <td className="px-4 py-3 text-right">
                      {report.status === 'Bekliyor' ? (
                        <div className="flex justify-end gap-2">
                          <button
                            type="button"
                            onClick={() => handleUpdateDamageReportStatus(report.id, 'Onaylandı')}
                            className="rounded-md bg-emerald-600 px-3 py-1 text-xs font-bold text-white transition hover:bg-emerald-700"
                          >
                            Onayla
                          </button>
                          <button
                            type="button"
                            onClick={() => handleUpdateDamageReportStatus(report.id, 'Reddedildi')}
                            className="rounded-md bg-red-600 px-3 py-1 text-xs font-bold text-white transition hover:bg-red-700"
                          >
                            Reddet
                          </button>
                        </div>
                      ) : (
                        <span className="inline-flex items-center rounded-full bg-neutral-100 px-2.5 py-0.5 text-xs font-semibold text-neutral-700">
                          {report.status}
                        </span>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
}
