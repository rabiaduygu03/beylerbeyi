import React, { useEffect, useMemo, useState } from 'react';
import { Toaster, toast } from 'react-hot-toast';

import B2BCampaignSlider from './components/B2BCampaignSlider';
import B2BAnnouncementPopup from './components/B2BAnnouncementPopup';
import DamageReportPage from './DamageReportPage';
import BrandMark from './components/BrandMark';
import CatalogPage from './components/CatalogPage';
import CheckoutPage from './components/CheckoutPage';
import OrdersPage from './components/OrdersPage';
import AdminPage from './components/AdminPage';
import CariDashboardPage from './components/CariDashboardPage';

import { formatCurrency } from './utils/formatters';
import { restaurantImages } from './constants/images';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5136/api';
const ORDERS_KEY = 'beylerbeyi-orders';
const DAMAGE_REPORTS_KEY = 'beylerbeyi-damage-reports';
const BASE_BALANCE = 15450;

function App() {
  const handleLogoutAndRedirect = () => {
    try {
      localStorage.removeItem('token');
      localStorage.removeItem('beylerbeyi-orders');
      localStorage.clear();
      sessionStorage.clear();
    } catch (_e) {
      // ignore
    }

    setToken('');
    setProducts([]);
    setCart([]);
    setEditingOrderId(null);
    setActivePage('catalog');

    window.location.assign('/login');
  };

  const [token, setToken] = useState(localStorage.getItem('token') || '');
  const [username, setUsername] = useState('rabia');
  const [password, setPassword] = useState('');
  const [products, setProducts] = useState([]);
  const [cart, setCart] = useState([]);
  const [orders, setOrders] = useState([]);
  const [damageReports, setDamageReports] = useState([]);
  const [editingOrderId, setEditingOrderId] = useState(null);
  const [activePage, setActivePage] = useState('catalog');
  const [searchTerm, setSearchTerm] = useState('');
  const [activeCategory, setActiveCategory] = useState('Tümü');

  const decodeJwtRole = (jwt) => {
    try {
      const parts = String(jwt).split('.');
      if (parts.length < 2) return null;
      const payload = parts[1].replace(/-/g, '+').replace(/_/g, '/');
      const json = decodeURIComponent(
        atob(payload)
          .split('')
          .map((c) => `%${c.charCodeAt(0).toString(16).padStart(2, '0')}`)
          .join(''),
      );
      const obj = JSON.parse(json);
      return obj.role || null;
    } catch (_e) {
      return null;
    }
  };

  const userRole = decodeJwtRole(token);
  const isAdmin = userRole === 'Admin';

  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');


  useEffect(() => {
    const IDLE_MS = 15 * 60 * 1000; // 15 dakika

    const getLastActivityTs = () => {
      const raw = sessionStorage.getItem('lastActivityAt');
      const n = raw ? Number(raw) : NaN;
      return Number.isFinite(n) ? n : 0;
    };

    const setLastActivityTs = () => {
      sessionStorage.setItem('lastActivityAt', String(Date.now()));
    };

    const lastActivityAt = getLastActivityTs();
    if (token && lastActivityAt && Date.now() - lastActivityAt > IDLE_MS) {
      handleLogoutAndRedirect();
      return;
    }

    if (!token) return;

    setLastActivityTs();

    const events = ['mousemove', 'keydown', 'click', 'scroll', 'touchstart'];
    const markActivity = () => setLastActivityTs();

    events.forEach((ev) => window.addEventListener(ev, markActivity, { passive: true }));

    const timerId = window.setInterval(() => {
      const ts = getLastActivityTs();
      if (!ts) return;
      if (Date.now() - ts > IDLE_MS) {
        handleLogoutAndRedirect();
      }
    }, 10 * 1000);

    return () => {
      events.forEach((ev) => window.removeEventListener(ev, markActivity));
      window.clearInterval(timerId);
    };
  }, [token]);

  const fetchProducts = React.useCallback(() => {
    if (!token) return;

    setIsLoading(true);
    setErrorMessage('');

    fetch(`${API_URL}/products`, {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then(async (res) => {
        if (res.status === 401) {
          handleLogout();
          throw new Error('Oturum yok/401. Lütfen giriş yapın.');
        }

        // JSON bekliyoruz ama bazen HTML (örn. 401 sayfası) gelebiliyor.
        if (!res.ok) {
          const text = await res.text().catch(() => '');
          throw new Error(`Ürün listesi alınamadı (HTTP ${res.status}).`);
        }

        return res.json();
      })
      .then((data) => setProducts(data))
      .catch((err) => setErrorMessage(err.message))
      .finally(() => setIsLoading(false));
  }, [token]);

  useEffect(() => {
    fetchProducts();
  }, [fetchProducts]);

  const fetchOrders = React.useCallback(() => {
    if (!token) return;

    fetch(`${API_URL}/orders`, {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then((res) => {
        if (!res.ok) throw new Error('Sipariş listesi alınamadı.');
        return res.json();
      })
      .then((data) => setOrders(data))
      .catch((err) => console.error('Sipariş getirme hatası:', err));
  }, [token]);

  useEffect(() => {
    fetchOrders();
  }, [fetchOrders]);

  const fetchDamageReports = React.useCallback(() => {
    if (!token) return;

    fetch(`${API_URL}/damageReports`, {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then((res) => {
        if (!res.ok) throw new Error('Hasar bildirimleri listesi alınamadı.');
        return res.json();
      })
      .then((data) => setDamageReports(data))
      .catch((err) => console.error('Hasar raporu getirme hatası:', err));
  }, [token]);

  useEffect(() => {
    fetchDamageReports();
  }, [fetchDamageReports]);

  const categories = useMemo(() => {
    return ['Tümü', ...new Set(products.map((product) => product.category))];
  }, [products]);

  const filteredProducts = useMemo(() => {
    return products.filter((product) => {
      const matchesCategory =
        activeCategory === 'Tümü' || product.category === activeCategory;
      const matchesSearch = product.name
        .toLocaleLowerCase('tr-TR')
        .includes(searchTerm.toLocaleLowerCase('tr-TR'));

      return matchesCategory && matchesSearch;
    });
  }, [activeCategory, products, searchTerm]);

  const activeOrders = orders.filter((order) => order.status !== 'İptal edildi');
  const cartTotal = cart.reduce(
    (total, item) => total + item.price * item.quantity,
    0,
  );
  const cartQuantity = cart.reduce((total, item) => total + item.quantity, 0);
  const confirmedRevenue = activeOrders.reduce(
    (total, order) => total + order.total,
    0,
  );
  const remainingBalance = BASE_BALANCE - confirmedRevenue - cartTotal;

  const topProducts = useMemo(() => {
    const productMap = new Map();

    activeOrders.forEach((order) => {
      order.items.forEach((item) => {
        const current = productMap.get(item.id) || {
          name: item.name,
          quantity: 0,
          revenue: 0,
        };

        productMap.set(item.id, {
          ...current,
          quantity: current.quantity + item.quantity,
          revenue: current.revenue + item.quantity * item.price,
        });
      });
    });

    return [...productMap.values()]
      .sort((first, second) => second.quantity - first.quantity)
      .slice(0, 4);
  }, [activeOrders]);

  const handleLogin = (e) => {
    e.preventDefault();
    setIsLoading(true);
    setErrorMessage('');

    fetch(`${API_URL}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username, password }),
    })
      .then(async (res) => {
        const data = await res.json();

        if (!res.ok) {
          throw new Error(data.message || 'Giriş başarısız.');
        }

        return data;
      })
      .then((data) => {
        localStorage.setItem('token', data.token);
        setToken(data.token);
        setPassword('');
      })
      .catch((err) => setErrorMessage(err.message))
      .finally(() => setIsLoading(false));
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    setToken('');
    setProducts([]);
    setCart([]);
    setEditingOrderId(null);
    setActivePage('catalog');
  };

  const addToCart = (product, quantityToAdd = 1) => {
    fetch(`${API_URL}/Cart/Add`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({
        productId: product.id,
        quantity: quantityToAdd,
      }),
    })
      .then((res) => {
        if (!res.ok) {
          throw new Error('API sepete ekleme hatası.');
        }
        return res.json();
      })
      .then((data) => {
        console.log('Sepete ekleme API yanıtı:', data);
        
        // Sadece API başarılı olduğunda sepeti güncelle ve yeşil toast göster
        setCart((items) => {
          const existingItem = items.find((item) => item.id === product.id);

          if (existingItem) {
            const next = items.map((item) =>
              item.id === product.id
                ? { ...item, quantity: item.quantity + quantityToAdd }
                : item,
            );

            return next;
          }

          return [...items, { ...product, quantity: quantityToAdd }];
        });
      })
      .catch((err) => {
        console.error('Sepete ekleme API hatası:', err);
      });
  };

  const changeQuantity = (productId, amount) => {
    setCart((items) =>
      items.map((item) =>
        item.id === productId
          ? { ...item, quantity: Math.max(1, item.quantity + amount) }
          : item,
      ),
    );
  };

  const openCheckout = () => {
    if (!cart.length) return;
    setActivePage('checkout');
  };

  const submitOrder = () => {
    if (!cart.length) return;

    const payload = {
      totalAmount: cartTotal,
      items: cart.map((item) => ({
        productId: item.id,
        quantity: item.quantity,
        unitPrice: item.price,
      })),
    };

    fetch(`${API_URL}/orders`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify(payload),
    })
      .then(async (res) => {
        if (!res.ok) {
          const errText = await res.text().catch(() => '');
          throw new Error(errText || 'Sipariş gönderilirken sunucuda bir hata oluştu.');
        }
        return res.json();
      })
      .then(() => {
        toast.success('Sipariş başarıyla oluşturuldu');
        setCart([]);
        setEditingOrderId(null);
        if (fetchOrders) fetchOrders();
        if (fetchProducts) fetchProducts();
        setActivePage('orders');
      })
      .catch((err) => {
        console.error('Sipariş oluşturma hatası:', err);
        toast.error(err.message || 'Sipariş gönderilemedi.');
      });
  };

  const editOrder = (order) => {
    if (order.status === 'İptal edildi') return;
    setCart(order.items);
    setEditingOrderId(order.id);
    setActivePage('checkout');
  };

  const cancelOrder = (orderId) => {
    setOrders((currentOrders) =>
      currentOrders.map((order) =>
        order.id === orderId
          ? {
              ...order,
              status: 'İptal edildi',
              updatedAt: new Date().toISOString(),
            }
          : order,
      ),
    );
  };

  const cancelEdit = () => {
    setCart([]);
    setEditingOrderId(null);
    setActivePage('catalog');
  };

  if (!token) {
    return (
      <main className="min-h-screen bg-[#fff7f2] text-[#111111]">
        <section className="grid min-h-screen lg:grid-cols-[1.1fr_0.9fr]">
          <div className="relative flex min-h-[360px] items-end overflow-hidden bg-[#111111] px-8 py-10 text-white lg:min-h-screen lg:px-14">
            <img
              src={restaurantImages.hero}
              alt="Tatlı sunumu"
              className="absolute inset-0 h-full w-full object-cover opacity-80"
            />
            <div className="absolute inset-0 bg-[linear-gradient(90deg,rgba(17,17,17,0.95),rgba(17,17,17,0.6))]" />
            <div className="relative max-w-xl">
              <div className="mb-7 inline-flex rounded-full bg-white/95 p-3 text-[#111111] shadow-lg">
                <BrandMark />
              </div>
              <p className="mb-3 text-sm font-semibold uppercase tracking-[0.24em] text-red-200">
                Beylerbeyi Profiterol
              </p>

              <h1 className="text-4xl font-black leading-tight sm:text-5xl">
                Tatlı siparişlerini hızlı, temiz ve düzenli yönet.
              </h1>
              <p className="mt-4 max-w-lg text-base leading-7 text-white/85">
                Ürünleri keşfet, sepete ekle, siparişi onayla ve satış raporlarını
                tek ekranda takip et.
              </p>
            </div>
          </div>

          <div className="flex items-center justify-center px-5 py-10">
            <form
              onSubmit={handleLogin}
              className="w-full max-w-[420px] rounded-2xl border border-neutral-200 bg-white p-7 shadow-[0_20px_50px_rgba(0,0,0,0.08)]"
            >
              <div className="mb-7">
                <p className="text-sm font-semibold text-red-600">Güvenli giriş</p>
                <h2 className="mt-2 text-2xl font-black text-[#111111]">
                  Müşteri ve yönetim paneli
                </h2>
              </div>

              <label className="mb-4 block">
                <span className="mb-2 block text-sm font-semibold text-neutral-700">
                  Kullanıcı adı
                </span>
                <input
                  type="text"
                  required
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  className="h-12 w-full rounded-md border border-neutral-300 px-4 text-sm outline-none transition focus:border-red-600 focus:ring-4 focus:ring-red-100"
                  placeholder="rabia"
                />
              </label>

              <label className="mb-5 block">
                <span className="mb-2 block text-sm font-semibold text-neutral-700">
                  Şifre
                </span>
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="h-12 w-full rounded-md border border-neutral-300 px-4 text-sm outline-none transition focus:border-red-600 focus:ring-4 focus:ring-red-100"
                  placeholder="123456"
                />
              </label>

              {errorMessage && (
                <p className="mb-4 rounded-md bg-red-50 px-3 py-2 text-sm font-medium text-red-700">
                  {errorMessage}
                </p>
              )}

              <button
                type="submit"
                disabled={isLoading}
                className="h-12 w-full rounded-md bg-red-600 text-sm font-bold text-white transition hover:bg-red-700 disabled:cursor-not-allowed disabled:bg-neutral-400"
              >
                {isLoading ? 'Kontrol ediliyor' : 'Giriş yap'}
              </button>
            </form>
          </div>
        </section>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[#fff7f2] text-[#111111]">
      <Toaster position="top-right" toastOptions={{
        duration: 2500,
        style: { background: '#166534', color: '#fff' },
      }} />
      <header className="sticky top-0 z-30 border-b border-neutral-200 bg-white/95 px-4 py-3 backdrop-blur">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3">
          <div 
            onClick={() => {
              console.log('Logo clicked! Navigating to catalog...');
              setActivePage('catalog');
            }} 
            className="cursor-pointer select-none hover:opacity-80 active:opacity-70 transition-opacity"
          >
            <BrandMark onClick={() => setActivePage('catalog')} />
          </div>

          <nav className="flex flex-wrap items-center gap-2">
            {[
              ['catalog', 'Katalog'],
              ['cari', 'Cari Hareketler'],
              ['orders', 'Siparişler'],
              ['damage-report', 'Hasar Bildirimi'],
              ['admin', 'Yönetim'],
            ].map(([page, label]) => {
              if (page === 'admin' && !isAdmin) return null;

              return (
                <button
                  key={page}
                  onClick={() => setActivePage(page)}
                  className={`h-10 rounded-md px-4 text-sm font-bold transition ${
                    activePage === page
                      ? 'bg-neutral-950 text-white'
                      : 'border border-neutral-300 bg-white text-neutral-700 hover:bg-neutral-100'
                  }`}
                >
                  {label}
                </button>
              );
            })}
            <button
              onClick={handleLogout}
              className="h-10 rounded-md border border-neutral-300 px-4 text-sm font-bold text-neutral-700 transition hover:bg-neutral-100"
            >
              Çıkış
            </button>
          </nav>
        </div>
      </header>

      <div className="mx-auto max-w-7xl px-4 py-6">
        <B2BAnnouncementPopup variant="auto" />

        {activePage === 'catalog' && (
          <>
            <div className="mb-6">
              <B2BCampaignSlider />
            </div>
            <CatalogPage
              activeCategory={activeCategory}
              addToCart={addToCart}
              cart={cart}
              cartQuantity={cartQuantity}
              cartTotal={cartTotal}
              categories={categories}
              changeQuantity={changeQuantity}
              errorMessage={errorMessage}
              filteredProducts={filteredProducts}
              isLoading={isLoading}
              openCheckout={openCheckout}
              searchTerm={searchTerm}
              setActiveCategory={setActiveCategory}
              setCart={setCart}
              setSearchTerm={setSearchTerm}
            />
          </>
        )}

        {activePage === 'cari' && (
          <CariDashboardPage
            remainingBalance={remainingBalance}
            confirmedRevenue={confirmedRevenue}
            orders={orders}
          />
        )}

        {activePage === 'damage-report' && (
          <DamageReportPage
            products={products}
            reports={damageReports}
            fetchDamageReports={fetchDamageReports}
            token={token}
            API_URL={API_URL}
          />
        )}

        {activePage === 'checkout' && (
          <CheckoutPage
            cart={cart}
            cartQuantity={cartQuantity}
            cartTotal={cartTotal}
            changeQuantity={changeQuantity}
            editingOrderId={editingOrderId}
            setActivePage={setActivePage}
            submitOrder={submitOrder}
            cancelEdit={cancelEdit}
          />
        )}

        {activePage === 'orders' && (
          <OrdersPage
            cancelOrder={cancelOrder}
            editOrder={editOrder}
            orders={orders}
            setActivePage={setActivePage}
          />
        )}

        {activePage === 'admin' && isAdmin && (
          <AdminPage
            activeOrders={activeOrders}
            canceledOrders={orders.filter(
              (order) => order.status === 'İptal edildi',
            )}
            confirmedRevenue={confirmedRevenue}
            products={products}
            topProducts={topProducts}
            orders={orders}
            damageReports={damageReports}
            fetchDamageReports={fetchDamageReports}
            fetchProducts={fetchProducts}
            token={token}
            API_URL={API_URL}
          />
        )}
      </div>
    </main>
  );
}

export default App;
