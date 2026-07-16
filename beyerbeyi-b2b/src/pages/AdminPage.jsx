import React, { useState, useEffect } from 'react';
import { toast } from 'react-hot-toast';
import { useNavigate } from 'react-router-dom';
import ReportCard from '../components/common/ReportCard';
import { formatCurrency, formatDate } from '../utils/formatters';
import AdminLayout from '../layouts/AdminLayout';
import { useAuth } from '../context/AuthContext';
import { useShop } from '../context/ShopContext';
import { getDamageReports } from '../services/damageReportService';
import { API_URL } from '../services/api';

export default function AdminPage() {
  const { token, logout } = useAuth();
  const { products, orders, fetchProducts, fetchOrders } = useShop();
  const navigate = useNavigate();

  const [damageReports, setDamageReports] = useState([]);
  
  const fetchDamageReports = async () => {
    try {
      const data = await getDamageReports();
      setDamageReports(data);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchDamageReports();
  }, []);

  const activeOrders = orders.filter((order) => order.status !== 'İptal edildi');
  const canceledOrders = orders.filter((order) => order.status === 'İptal edildi');
  const confirmedRevenue = activeOrders.reduce((total, order) => total + (order.totalAmount || order.total || 0), 0);
  
  const topProducts = React.useMemo(() => {
    const productMap = new Map();
    activeOrders.forEach((order) => {
      (order.items || []).forEach((item) => {
        const current = productMap.get(item.productId || item.id) || { name: item.name, quantity: 0, revenue: 0 };
        productMap.set(item.productId || item.id, { ...current, quantity: current.quantity + item.quantity, revenue: current.revenue + (item.quantity * item.price) });
      });
    });
    return [...productMap.values()].sort((a, b) => b.quantity - a.quantity).slice(0, 4);
  }, [activeOrders]);
  const [activeTab, setActiveTab] = useState('overview');
  const [selectedOrderDetails, setSelectedOrderDetails] = useState(null);
  const [modalPendingStatus, setModalPendingStatus] = useState('');
  
  // Product Form State
  const [formData, setFormData] = useState({
    name: '',
    category: '',
    price: '',
    stock: '',
    unit: 'Adet',
    description: '',
    imageUrl: '',
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [editingProductId, setEditingProductId] = useState(null);

  // User Form State
  const [users, setUsers] = useState([]);
  const [isUserModalOpen, setIsUserModalOpen] = useState(false);
  const [editingUserId, setEditingUserId] = useState(null);
  const [userFormData, setUserFormData] = useState({
    username: '',
    email: '',
    password: '',
    firstName: '',
    lastName: '',
    phoneNumber: '',
    branchCode: '',
    role: 'Bayi'
  });

  const averageOrder = activeOrders.length
    ? confirmedRevenue / activeOrders.length
    : 0;
  const totalBoxes = activeOrders.reduce(
    (total, order) => total + (order.items?.reduce((sum, item) => sum + item.quantity, 0) || 0),
    0,
  );

  const latestDamageReports = damageReports
    ? [...damageReports].sort((a, b) => new Date(b.date) - new Date(a.date)).slice(0, 5)
    : [];

  const fetchAdminUsers = React.useCallback(() => {
    fetch(`${API_URL}/admin/users`, {
      headers: { Authorization: `Bearer ${token}` }
    })
      .then(res => res.json())
      .then(data => setUsers(data))
      .catch(err => console.error('Users fetch error:', err));
  }, [API_URL, token]);

  React.useEffect(() => {
    if (activeTab === 'users') {
      fetchAdminUsers();
    }
  }, [activeTab, fetchAdminUsers]);

  const handleUpdateDamageReportStatus = (id, newStatus) => {
    fetch(`${API_URL}/damageReports/${id}/status`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ status: newStatus }),
    })
      .then((res) => {
        if (!res.ok) throw new Error('Durum güncellenemedi.');
        toast.success(`Bildirim durumu ${newStatus} olarak güncellendi.`);
        if (fetchDamageReports) fetchDamageReports();
      })
      .catch((err) => {
        console.error('Status update error:', err);
        toast.error(err.message || 'Bir hata oluştu.');
      });
  };

  const handleEditProduct = (product) => {
    setFormData({
      name: product.name,
      category: product.category,
      price: product.price,
      stock: product.stock,
      unit: product.unit || 'Adet',
      description: product.description || '',
      imageUrl: product.imageUrl || '',
    });
    setEditingProductId(product.id);
  };

  const handleCancelEdit = () => {
    resetForm();
  };

  const resetForm = () => {
    setFormData({
      name: '',
      category: '',
      price: '',
      stock: '',
      unit: 'Adet',
      description: '',
      imageUrl: '',
    });
    setEditingProductId(null);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setIsSubmitting(true);

    const payload = {
      name: formData.name,
      category: formData.category,
      price: parseFloat(formData.price),
      stock: parseInt(formData.stock, 10),
      unit: formData.unit,
      description: formData.description,
      imageUrl: formData.imageUrl,
    };

    const isUpdate = !!editingProductId;
    const url = isUpdate
      ? `${API_URL}/products/${editingProductId}`
      : `${API_URL}/products`;
    const method = isUpdate ? 'PUT' : 'POST';

    const toastId = toast.loading(
      isUpdate ? 'Ürün güncelleniyor...' : 'Ürün ekleniyor...',
    );

    fetch(url, {
      method,
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify(payload),
    })
      .then(async (res) => {
        toast.dismiss(toastId);
        if (!res.ok) {
          const errData = await res.json().catch(() => ({}));
          throw new Error(errData.message || 'İşlem başarısız oldu.');
        }
        toast.success(
          isUpdate ? 'Ürün başarıyla güncellendi!' : 'Ürün başarıyla eklendi!',
        );
        resetForm();
        if (fetchProducts) fetchProducts();
      })
      .catch((err) => {
        toast.dismiss(toastId);
        console.error('Ürün işlem hatası:', err);
        toast.error(err.message || 'Bir hata oluştu.');
      })
      .finally(() => {
        setIsSubmitting(false);
      });
  };

  const handleDeleteProduct = (productId) => {
    const isConfirmed = window.confirm(
      'Bu ürünü tamamen silmek istediğinize emin misiniz? (Bağlı siparişler etkilenebilir)',
    );
    if (!isConfirmed) return;

    fetch(`${API_URL}/products/${productId}`, {
      method: 'DELETE',
      headers: {
        Authorization: `Bearer ${token}`,
      },
    })
      .then((res) => {
        if (!res.ok) throw new Error('Silme işlemi başarısız oldu.');
        toast.success('Ürün başarıyla silindi.');
        resetForm();
        if (fetchProducts) fetchProducts();
      })
      .catch((err) => {
        console.error('Ürün silme hatası:', err);
        toast.error(err.message || 'Ürün silinemedi.');
      });
  };

  const renderOverview = () => (
    <div className="space-y-6">
      <div className="grid gap-4 md:grid-cols-4">
        <ReportCard title="Toplam Tahsilat" value={formatCurrency(confirmedRevenue)} />
        <ReportCard title="Aktif Sipariş" value={activeOrders.length} />
        <ReportCard title="İptal Sipariş" value={canceledOrders.length} />
        <ReportCard title="Ortalama Sepet" value={formatCurrency(averageOrder)} />
      </div>

      <div className="grid gap-6 lg:grid-cols-[1fr_360px]">
        <div className="rounded-3xl border border-white/60 bg-white/70 backdrop-blur-xl p-8 shadow-soft">
          <h3 className="text-lg font-black">En Çok Satan Ürünler</h3>
          <div className="mt-4 space-y-3">
            {topProducts.length === 0 ? (
              <p className="rounded-xl bg-neutral-50/50 p-6 text-center text-sm font-bold text-neutral-400 border border-dashed border-neutral-200">
                Rapor için onaylanmış sipariş bekleniyor.
              </p>
            ) : (
              topProducts.map((product) => (
                <div
                   key={product.name}
                  className="flex items-center justify-between rounded-2xl border border-neutral-100 bg-white/50 p-4 transition-all hover:bg-white hover:shadow-sm"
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
          <div className="rounded-3xl border border-white/60 bg-white/70 backdrop-blur-xl p-8 shadow-soft">
            <h3 className="text-lg font-black">Stok ve Operasyon Özeti</h3>
            <div className="mt-4 space-y-3 text-sm font-bold">
              <div className="flex justify-between">
                <span className="text-neutral-500">Katalogdaki ürün</span>
                <span>{products.length}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-neutral-500">Bekleyen kutu</span>
                <span>{totalBoxes}</span>
              </div>
              <div className="flex items-center justify-between rounded-2xl bg-brand-50 p-4">
                <span className="text-sm font-bold text-brand-700">Bekleyen Hasar Bildirimi</span>
                <span className="text-xl font-black text-brand-600">
                  {latestDamageReports.filter((r) => r.status === 'İnceleniyor').length}
                </span>
              </div>
              <div className="flex justify-between border-t border-neutral-200 pt-3">
                <span className="text-neutral-500">Rapor durumu</span>
                <span className="text-emerald-600">Güncel ✅</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );

  const renderOrders = () => (
    <div className="rounded-3xl border border-white/60 bg-white/70 backdrop-blur-xl shadow-soft overflow-hidden flex flex-col">
      <div className="p-5 border-b border-neutral-200 bg-neutral-50 flex items-center justify-between">
        <div>
          <h3 className="text-lg font-black">Tüm Bayi Siparişleri</h3>
          <p className="text-sm text-neutral-500">
            Sipariş durumlarını anlık güncelleyebilirsiniz.
          </p>
        </div>
        <div className="text-sm font-bold bg-white border border-neutral-200 rounded px-3 py-1">
          Toplam: {orders.length}
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left text-sm text-neutral-600">
          <thead className="bg-[#f9fafb] text-xs uppercase text-neutral-700">
            <tr>
              <th className="px-6 py-4 font-semibold">Sipariş No</th>
              <th className="px-6 py-4 font-semibold">Bayi (Şube)</th>
              <th className="px-6 py-4 font-semibold">Tarih</th>
              <th className="px-6 py-4 font-semibold text-right">Tutar</th>
              <th className="px-6 py-4 font-semibold text-center">Durum</th>
              <th className="px-6 py-4 font-semibold text-right">Aksiyon</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-neutral-200">
            {orders.length === 0 ? (
              <tr>
                <td colSpan="6" className="px-6 py-12 text-center text-sm text-neutral-500">
                  Henüz sipariş bulunmuyor.
                </td>
              </tr>
            ) : (
              orders.map((order) => (
                <tr key={order.id} className="hover:bg-neutral-50 transition-colors">
                  <td className="px-6 py-4 font-bold text-neutral-900">{order.orderNumber || order.id}</td>
                  <td className="px-6 py-4 text-neutral-700">
                    <span className="font-semibold block text-neutral-900">{order.dealerName || "Bilinmiyor"}</span>
                    <span className="text-xs text-neutral-500 font-medium">{order.branchCode || ""}</span>
                  </td>
                  <td className="px-6 py-4 text-neutral-500 font-medium">{formatDate(order.orderDate || order.createdAt)}</td>
                  <td className="px-6 py-4 text-right font-black text-red-600">{formatCurrency(order.totalAmount || order.total)}</td>
                  <td className="px-6 py-4 text-center">
                    <select
                      value={order.status}
                      onChange={(e) => {
                        const newStatus = e.target.value;
                        const isConfirmed = window.confirm(`Sipariş durumunu "${newStatus}" olarak değiştirmek istediğinize emin misiniz?`);
                        if (!isConfirmed) return;

                        fetch(`${API_URL}/admin/orders/${order.id}/status`, {
                          method: 'PUT',
                          headers: {
                            'Content-Type': 'application/json',
                            Authorization: `Bearer ${token}`,
                          },
                          body: JSON.stringify({ status: newStatus }),
                        })
                          .then((res) => {
                            if (!res.ok) throw new Error('Durum güncellenemedi');
                            toast.success('Sipariş durumu güncellendi');
                            if (fetchOrders) fetchOrders();
                          })
                          .catch((err) => toast.error(err.message));
                      }}
                      className="rounded border border-neutral-300 bg-white px-2 py-1 text-xs font-bold outline-none transition focus:border-red-600 focus:ring-2 focus:ring-red-100"
                    >
                      <option value="Bekliyor">Bekliyor</option>
                      <option value="Onaylandı">Onaylandı</option>
                      <option value="Hazırlanıyor">Hazırlanıyor</option>
                      <option value="Yola Çıktı">Yola Çıktı</option>
                      <option value="Teslim Edildi">Teslim Edildi</option>
                      <option value="İptal edildi">İptal edildi</option>
                    </select>
                  </td>
                  <td className="px-6 py-4 text-right">
                    <button
                      type="button"
                      onClick={() => {
                        setSelectedOrderDetails(order);
                        setModalPendingStatus(order.status);
                      }}
                      className="rounded border border-neutral-300 bg-white px-3 py-1.5 text-xs font-bold text-neutral-700 shadow-sm transition hover:bg-neutral-50"
                    >
                      Detayları Gör
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );

  const renderProducts = () => (
    <div className="grid gap-6 lg:grid-cols-[1fr_360px]">
      <div className="rounded-xl border border-neutral-200 bg-white shadow-sm flex flex-col overflow-hidden">
        <div className="mb-4 flex flex-col gap-3 p-5 pb-0 md:flex-row md:items-center md:justify-between">
          <div>
            <h3 className="text-lg font-black">Mevcut Ürünler</h3>
            <p className="text-sm text-neutral-500">
              Kataloğunuzdaki ürünleri düzenleyebilir veya silebilirsiniz.
            </p>
          </div>
        </div>

        <div className="overflow-x-auto flex-1 mt-2">
          <table className="w-full text-left text-sm text-neutral-600">
            <thead className="bg-[#f9fafb] text-xs uppercase text-neutral-700">
              <tr>
                <th className="px-6 py-3 font-semibold">Ürün</th>
                <th className="px-6 py-3 font-semibold">Kategori</th>
                <th className="px-6 py-3 font-semibold text-right">Fiyat</th>
                <th className="px-6 py-3 font-semibold text-center">Stok</th>
                <th className="px-6 py-3 font-semibold text-right">İşlem</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-200">
              {products.length === 0 ? (
                <tr>
                  <td colSpan="5" className="px-6 py-8 text-center text-sm text-neutral-500">
                    Mevcut ürün bulunamadı.
                  </td>
                </tr>
              ) : (
                products.map((product) => (
                  <tr key={product.id} className="hover:bg-neutral-50 transition-colors">
                    <td className="px-6 py-4 font-bold text-neutral-900">
                      {product.name}
                    </td>
                    <td className="px-6 py-4 text-neutral-500 font-medium">{product.category}</td>
                    <td className="px-6 py-4 text-right font-black text-red-600">
                      {formatCurrency(product.price)}
                    </td>
                    <td className="px-6 py-4 text-center font-bold text-neutral-700">{product.stock}</td>
                    <td className="px-6 py-4 text-right">
                      <div className="flex justify-end gap-2">
                        <button
                          type="button"
                          onClick={() => handleEditProduct(product)}
                          className="rounded border border-neutral-300 bg-white px-3 py-1 text-xs font-bold text-neutral-700 transition hover:bg-neutral-50"
                        >
                          ✏️ Düzenle
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteProduct(product.id)}
                          className="rounded border border-red-200 bg-red-50 px-3 py-1 text-xs font-bold text-red-700 transition hover:bg-red-100"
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

      <div className="rounded-xl border border-neutral-200 bg-white shadow-sm flex flex-col h-fit">
        <div className="border-b border-neutral-100 p-5 pb-4">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-black text-neutral-800">
                {editingProductId ? 'Ürünü Düzenle' : 'Yeni Ürün Ekle'}
              </h3>
              {editingProductId && (
                <button
                  type="button"
                  onClick={handleCancelEdit}
                  className="text-xs font-bold text-red-600 hover:underline"
                >
                  İptal Et
                </button>
              )}
            </div>
        </div>
        <form onSubmit={handleSubmit} className="p-5 space-y-4 text-sm font-semibold">
          <div>
            <label className="block text-xs font-bold text-neutral-500 uppercase tracking-wider mb-1.5">
              Ürün Adı *
            </label>
            <input
              type="text"
              required
              placeholder="Örn: Fıstıklı Baklava"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              className="w-full h-10 rounded border border-neutral-300 bg-neutral-50 px-3 font-medium outline-none transition focus:border-red-600 focus:bg-white"
            />
          </div>
          
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold text-neutral-500 uppercase tracking-wider mb-1.5">
                Kategori *
              </label>
              <input
                type="text"
                required
                placeholder="Örn: Şerbetli Tatlı"
                value={formData.category}
                onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                className="w-full h-10 rounded border border-neutral-300 bg-neutral-50 px-3 font-medium outline-none transition focus:border-red-600 focus:bg-white"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-neutral-500 uppercase tracking-wider mb-1.5">
                Birim *
              </label>
              <select
                value={formData.unit}
                onChange={(e) => setFormData({ ...formData, unit: e.target.value })}
                className="w-full h-10 rounded border border-neutral-300 bg-neutral-50 px-3 font-medium outline-none transition focus:border-red-600 focus:bg-white"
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
              <label className="block text-xs font-bold text-neutral-500 uppercase tracking-wider mb-1.5">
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
                className="w-full h-10 rounded border border-neutral-300 bg-neutral-50 px-3 font-medium outline-none transition focus:border-red-600 focus:bg-white"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-neutral-500 uppercase tracking-wider mb-1.5">
                Stok *
              </label>
              <input
                type="number"
                required
                min="0"
                placeholder="100"
                value={formData.stock}
                onChange={(e) => setFormData({ ...formData, stock: e.target.value })}
                className="w-full h-10 rounded border border-neutral-300 bg-neutral-50 px-3 font-medium outline-none transition focus:border-red-600 focus:bg-white"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-neutral-500 uppercase tracking-wider mb-1.5">
              Ürün Görseli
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
              className="w-full text-xs file:mr-4 file:py-2 file:px-4 file:rounded file:border-0 file:text-xs file:font-semibold file:bg-neutral-100 file:text-neutral-700 hover:file:bg-neutral-200 cursor-pointer"
            />
          </div>

          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full h-12 bg-red-600 hover:bg-red-700 active:bg-red-800 disabled:bg-neutral-300 text-white font-black rounded-lg transition shadow-md hover:shadow-lg cursor-pointer mt-4"
          >
            {isSubmitting ? 'Kaydediliyor...' : editingProductId ? 'Değişiklikleri Kaydet' : 'Ürünü Ekle'}
          </button>
        </form>
      </div>
    </div>
  );

  const renderDamageReports = () => (
    <div className="rounded-xl border border-neutral-200 bg-white shadow-sm overflow-hidden flex flex-col">
      <div className="p-5 border-b border-neutral-200 bg-neutral-50 flex items-center justify-between">
        <div>
          <h3 className="text-lg font-black">Hasar / Fire Bildirimleri</h3>
          <p className="text-sm text-neutral-500">
            Şubelerden gelen iade ve hasar bildirimlerini değerlendirin.
          </p>
        </div>
        <span className="rounded bg-amber-100 px-3 py-1 text-xs font-bold text-amber-800 border border-amber-200">
          Toplam {damageReports?.length || 0} Bildirim
        </span>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left text-sm text-neutral-600">
          <thead className="bg-[#f9fafb] text-xs uppercase text-neutral-700">
            <tr>
              <th className="px-6 py-4 font-semibold">Bildirim No</th>
              <th className="px-6 py-4 font-semibold">Ürün</th>
              <th className="px-6 py-4 font-semibold text-center">Miktar</th>
              <th className="px-6 py-4 font-semibold">Neden</th>
              <th className="px-6 py-4 font-semibold text-center">Durum</th>
              <th className="px-6 py-4 font-semibold text-right">Tarih</th>
              <th className="px-6 py-4 font-semibold text-right">Aksiyon</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-neutral-200">
            {damageReports?.length === 0 ? (
              <tr>
                <td colSpan="7" className="px-6 py-12 text-center text-sm text-neutral-500">
                  Henüz hasar/fire bildirimi bulunmuyor.
                </td>
              </tr>
            ) : (
              latestDamageReports.map((report) => (
                <tr key={report.id} className="hover:bg-neutral-50 transition-colors">
                  <td className="px-6 py-4 font-bold text-neutral-900">{report.id}</td>
                  <td className="px-6 py-4 font-medium text-neutral-700">{report.productName}</td>
                  <td className="px-6 py-4 text-center font-bold text-neutral-700">{report.quantity}</td>
                  <td className="px-6 py-4 text-neutral-700 italic">{report.reason}</td>
                  <td className="px-6 py-4 text-center">
                    <span className={`inline-flex items-center rounded-full px-2.5 py-1 text-xs font-bold ${
                      report.status === 'Bekliyor' ? 'bg-amber-100 text-amber-800' :
                      report.status === 'Onaylandı' ? 'bg-emerald-100 text-emerald-800' :
                      'bg-red-100 text-red-800'
                    }`}>
                      {report.status}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-right text-neutral-500 font-medium">{formatDate(report.date)}</td>
                  <td className="px-6 py-4 text-right">
                    {report.status === 'Bekliyor' ? (
                      <div className="flex justify-end gap-2">
                        <button
                          type="button"
                          onClick={() => handleUpdateDamageReportStatus(report.id, 'Onaylandı')}
                          className="rounded border border-emerald-600 bg-emerald-600 px-3 py-1.5 text-xs font-bold text-white transition hover:bg-emerald-700 shadow-sm"
                        >
                          Onayla
                        </button>
                        <button
                          type="button"
                          onClick={() => handleUpdateDamageReportStatus(report.id, 'Reddedildi')}
                          className="rounded border border-red-600 bg-red-600 px-3 py-1.5 text-xs font-bold text-white transition hover:bg-red-700 shadow-sm"
                        >
                          Reddet
                        </button>
                      </div>
                    ) : (
                       <span className="text-neutral-400 font-medium text-xs">Tamamlandı</span>
                    )}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );

  const renderOrderDetailsModal = () => {
    if (!selectedOrderDetails) return null;
    const { orderNumber, id, dealerName, branchCode, items, totalAmount, total } = selectedOrderDetails;
    
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
        <div className="w-full max-w-lg rounded-xl bg-white shadow-2xl overflow-hidden flex flex-col">
          <div className="flex items-center justify-between border-b border-neutral-200 bg-neutral-50 px-6 py-4">
            <div>
              <h3 className="text-lg font-black text-neutral-900">Sipariş Detayı: {orderNumber || id}</h3>
              <p className="text-sm font-medium text-neutral-500">{dealerName || 'Bilinmiyor'} ({branchCode || ''})</p>
            </div>
            <button
              onClick={() => setSelectedOrderDetails(null)}
              className="rounded-full p-2 text-neutral-400 hover:bg-neutral-200 hover:text-neutral-600 transition"
            >
              ✕
            </button>
          </div>
          <div className="p-6 max-h-[60vh] overflow-y-auto">
            <div className="space-y-3">
              {items.map((item, idx) => (
                <div key={idx} className="flex items-center justify-between rounded-lg border border-neutral-100 bg-neutral-50 p-3">
                  <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-md bg-neutral-200 font-black text-neutral-600">
                      {item.quantity}x
                    </div>
                    <p className="font-bold text-neutral-800">{item.name}</p>
                  </div>
                  <p className="font-black text-neutral-700">{formatCurrency(item.price * item.quantity)}</p>
                </div>
              ))}
            </div>
          </div>
          <div className="border-t border-neutral-200 bg-neutral-50 px-6 py-4 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <span className="font-bold text-neutral-600 uppercase tracking-wider text-xs">Durum:</span>
              <div className="flex items-center gap-2">
                <select
                  value={modalPendingStatus}
                  onChange={(e) => setModalPendingStatus(e.target.value)}
                  className="rounded border border-neutral-300 bg-white px-2 py-1 text-xs font-bold outline-none transition focus:border-red-600 focus:ring-2 focus:ring-red-100"
                >
                  <option value="Bekliyor">Bekliyor</option>
                  <option value="Onaylandı">Onaylandı</option>
                  <option value="Hazırlanıyor">Hazırlanıyor</option>
                  <option value="Yola Çıktı">Yola Çıktı</option>
                  <option value="Teslim Edildi">Teslim Edildi</option>
                  <option value="İptal edildi">İptal edildi</option>
                </select>
                {modalPendingStatus !== selectedOrderDetails.status && (
                  <button
                    onClick={() => {
                      fetch(`${API_URL}/admin/orders/${selectedOrderDetails.id}/status`, {
                        method: 'PUT',
                        headers: {
                          'Content-Type': 'application/json',
                          Authorization: `Bearer ${token}`,
                        },
                        body: JSON.stringify({ status: modalPendingStatus }),
                      })
                        .then((res) => {
                          if (!res.ok) throw new Error('Durum güncellenemedi');
                          toast.success('Sipariş durumu güncellendi');
                          setSelectedOrderDetails({ ...selectedOrderDetails, status: modalPendingStatus });
                          if (fetchOrders) fetchOrders();
                        })
                        .catch((err) => toast.error(err.message));
                    }}
                    className="rounded bg-emerald-600 px-3 py-1 text-xs font-bold text-white shadow-sm transition hover:bg-emerald-700"
                  >
                    Onayla
                  </button>
                )}
              </div>
            </div>
            <div className="text-right">
              <span className="font-bold text-neutral-600 uppercase tracking-wider text-xs block mb-1">Toplam Tutar</span>
              <span className="text-xl font-black text-red-600">{formatCurrency(totalAmount || total)}</span>
            </div>
          </div>
        </div>
      </div>
    );
  };

  const handleUserSubmit = (e) => {
    e.preventDefault();
    const url = editingUserId 
      ? `${API_URL}/admin/users/${editingUserId}`
      : `${API_URL}/admin/users`;
    
    const method = editingUserId ? 'PUT' : 'POST';

    fetch(url, {
      method,
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify(userFormData),
    })
      .then(res => {
        if (!res.ok) throw new Error('Kullanıcı kaydedilemedi.');
        toast.success(editingUserId ? 'Kullanıcı güncellendi.' : 'Yeni kullanıcı oluşturuldu.');
        setIsUserModalOpen(false);
        fetchAdminUsers();
      })
      .catch(err => toast.error(err.message));
  };

  const handleDeleteUser = (id) => {
    if (!window.confirm('Bu kullanıcıyı sistemden silmek istediğinize emin misiniz?')) return;
    
    fetch(`${API_URL}/admin/users/${id}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${token}` }
    })
      .then(res => {
        if (!res.ok) throw new Error('Kullanıcı silinemedi. (Admin olabilir)');
        toast.success('Kullanıcı silindi.');
        fetchAdminUsers();
      })
      .catch(err => toast.error(err.message));
  };

  const renderUsers = () => (
    <div className="rounded-xl border border-neutral-200 bg-white shadow-sm overflow-hidden flex flex-col">
      <div className="p-5 border-b border-neutral-200 bg-neutral-50 flex items-center justify-between">
        <div>
          <h3 className="text-lg font-black">Bayi (Şube) Yönetimi</h3>
          <p className="text-sm text-neutral-500">Sisteme kayıtlı bayileri buradan yönetebilirsiniz.</p>
        </div>
        <button
          onClick={() => {
            setEditingUserId(null);
            setUserFormData({ username: '', email: '', password: '', firstName: '', lastName: '', phoneNumber: '', branchCode: '', role: 'Bayi' });
            setIsUserModalOpen(true);
          }}
          className="rounded-lg bg-red-600 px-4 py-2 text-sm font-bold text-white shadow-sm transition hover:bg-red-700"
        >
          + Yeni Bayi Ekle
        </button>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-left text-sm text-neutral-600">
          <thead className="bg-[#f9fafb] text-xs uppercase text-neutral-700">
            <tr>
              <th className="px-6 py-4 font-semibold">Bayi Adı</th>
              <th className="px-6 py-4 font-semibold">Kullanıcı Adı</th>
              <th className="px-6 py-4 font-semibold">Şube Kodu</th>
              <th className="px-6 py-4 font-semibold">Rol</th>
              <th className="px-6 py-4 font-semibold text-right">Aksiyon</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-neutral-200">
            {users.map(u => (
              <tr key={u.id} className="hover:bg-neutral-50">
                <td className="px-6 py-4 font-bold text-neutral-900">{u.firstName} {u.lastName}</td>
                <td className="px-6 py-4 text-neutral-500">{u.username}</td>
                <td className="px-6 py-4 text-neutral-500">{u.branchCode}</td>
                <td className="px-6 py-4">
                  <span className={`px-2 py-1 text-xs font-bold rounded ${u.role === 'Admin' ? 'bg-purple-100 text-purple-700' : 'bg-blue-100 text-blue-700'}`}>
                    {u.role}
                  </span>
                </td>
                <td className="px-6 py-4 text-right space-x-2">
                  <button
                    onClick={() => {
                      setEditingUserId(u.id);
                      setUserFormData({ ...u, password: '' });
                      setIsUserModalOpen(true);
                    }}
                    className="text-emerald-600 font-bold hover:underline"
                  >
                    Düzenle
                  </button>
                  {u.role !== 'Admin' && (
                    <button
                      onClick={() => handleDeleteUser(u.id)}
                      className="text-red-600 font-bold hover:underline"
                    >
                      Sil
                    </button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );

  const renderUserModal = () => {
    if (!isUserModalOpen) return null;
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm">
        <div className="w-full max-w-md rounded-xl bg-white shadow-xl overflow-hidden">
          <div className="flex items-center justify-between border-b border-neutral-200 bg-neutral-50 px-6 py-4">
            <h3 className="text-lg font-black">{editingUserId ? 'Bayiyi Düzenle' : 'Yeni Bayi Ekle'}</h3>
            <button onClick={() => setIsUserModalOpen(false)} className="text-neutral-400 hover:text-neutral-600 font-bold">✕</button>
          </div>
          <form onSubmit={handleUserSubmit} className="p-6 space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="mb-1 block text-xs font-bold text-neutral-600">Ad</label>
                <input required value={userFormData.firstName} onChange={(e) => setUserFormData({...userFormData, firstName: e.target.value})} className="w-full rounded border px-3 py-2 text-sm outline-none focus:border-red-600" />
              </div>
              <div>
                <label className="mb-1 block text-xs font-bold text-neutral-600">Soyad</label>
                <input required value={userFormData.lastName} onChange={(e) => setUserFormData({...userFormData, lastName: e.target.value})} className="w-full rounded border px-3 py-2 text-sm outline-none focus:border-red-600" />
              </div>
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold text-neutral-600">Kullanıcı Adı</label>
              <input required value={userFormData.username} onChange={(e) => setUserFormData({...userFormData, username: e.target.value})} className="w-full rounded border px-3 py-2 text-sm outline-none focus:border-red-600" />
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold text-neutral-600">Şifre {editingUserId && <span className="text-neutral-400 font-normal">(Değiştirmek istemiyorsanız boş bırakın)</span>}</label>
              <input type="password" required={!editingUserId} value={userFormData.password} onChange={(e) => setUserFormData({...userFormData, password: e.target.value})} className="w-full rounded border px-3 py-2 text-sm outline-none focus:border-red-600" />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="mb-1 block text-xs font-bold text-neutral-600">Şube Kodu</label>
                <input required value={userFormData.branchCode} onChange={(e) => setUserFormData({...userFormData, branchCode: e.target.value})} className="w-full rounded border px-3 py-2 text-sm outline-none focus:border-red-600" />
              </div>
              <div>
                <label className="mb-1 block text-xs font-bold text-neutral-600">Telefon</label>
                <input required value={userFormData.phoneNumber} onChange={(e) => setUserFormData({...userFormData, phoneNumber: e.target.value})} className="w-full rounded border px-3 py-2 text-sm outline-none focus:border-red-600" />
              </div>
            </div>
            <button type="submit" className="w-full rounded-lg bg-neutral-900 py-3 text-sm font-bold text-white transition hover:bg-neutral-800">
              {editingUserId ? 'Güncelle' : 'Kaydet'}
            </button>
          </form>
        </div>
      </div>
    );
  };

  return (
    <AdminLayout
      onLogout={() => {
        logout();
        navigate('/login');
      }}
      onExit={() => {
        navigate('/');
      }}
      activeTab={activeTab}
      setActiveTab={setActiveTab}
    >
      {activeTab === 'overview' && renderOverview()}
      {activeTab === 'orders' && renderOrders()}
      {activeTab === 'products' && renderProducts()}
      {activeTab === 'damage-reports' && renderDamageReports()}
      {activeTab === 'users' && renderUsers()}
      
      {renderOrderDetailsModal()}
      {renderUserModal()}
    </AdminLayout>
  );
}
