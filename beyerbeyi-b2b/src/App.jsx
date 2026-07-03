import React, { useEffect, useMemo, useState } from 'react';
import { Toaster, toast } from 'react-hot-toast';

import B2BCampaignSlider from './components/B2BCampaignSlider';
import B2BAnnouncementPopup from './components/B2BAnnouncementPopup';
import DamageReportPage from './DamageReportPage';


// lucide-react henüz projeye eklenmediği için kaldırıldı.
// İkonlar (amerkan-500) yerine inline SVG kullanıyoruz.



const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5136/api';
const ORDERS_KEY = 'beylerbeyi-orders';
const BASE_BALANCE = 15450;

const restaurantImages = {
  hero: 'https://images.deliveryhero.io/image/fd-tr/LH/qgfy-hero.jpg?width=900&height=675&quality=75',
  listing:
    'https://images.deliveryhero.io/image/fd-tr/LH/qgfy-listing.jpg?width=900&height=675&quality=75',
  logo: 'https://images.deliveryhero.io/image/fd-tr/tr-logos/cx9kk-logo.jpg?width=240&height=240',
  fallbackProduct:
    '/src/assets/product-fallback.jpg',
};

const productImageByName = {
  'Klasik Profiterol (500 gr.)':
    'https://images.deliveryhero.io/image/fd-tr/Products/1000344445.jpg',
  'Klasik Profiterol (750 gr.)':
    'https://images.deliveryhero.io/image/fd-tr/Products/1000344445.jpg',
  'Klasik Profiterol (1 kg.)':
    'https://images.deliveryhero.io/image/fd-tr/Products/1000344445.jpg',
  'Antep Fıstıklı Profiterol':
    'https://images.deliveryhero.io/image/fd-tr/Products/1000542312.jpg',
  'Klasik Çikolatalı Ekler':
    'https://images.deliveryhero.io/image/fd-tr/Products/1000344450.jpg',
  'Karamelli Trileçe':
    'https://images.deliveryhero.io/image/fd-tr/Products/1000298814.jpg',
  'Güveçte Fırın Sütlaç':
    'https://images.deliveryhero.io/image/fd-tr/Products/1000155662.jpg',
  'Bask Cheesecake':
    'https://images.deliveryhero.io/image/fd-tr/Products/1000612445.jpg',
  'Sizdirmaz Profiterol Kabi':
    'https://cdn.dsmcdn.com/ty414/product/media/images/20220430/16/100147634/464871032/1/1_org_zoom.jpg',
  'Beylerbeyi Baskili Tasima Poseti':
    'https://ideacdn.net/idea/cw/86/myassets/products/847/beyaz-kraft-kagit-canta-1.jpg',
  'Karton Dis Paket Kutusu':
    'https://www.ambalajcim.com.tr/Resimler/Urunler/40X30X30-KARTON-KOLI-164_1.jpg',
  'Kagit Kasik ve Pecete Seti':
    'https://cdn.dsmcdn.com/ty511/product/media/images/20220818/14/161821035/545731835/1/1_org_zoom.jpg',
  'Soguk Zincir Tasima Cantasi':
    'https://cdn.dsmcdn.com/ty814/product/media/images/20230405/11/319597787/901030050/1/1_org_zoom.jpg',
  'Beylerbeyi Urun Etiketi':
    'https://www.odakbarkod.com/wp-content/uploads/2019/04/Bask%C4%B1l%C4%B1-Karton-Etiket.jpg',
};

const placeholderImageByCategory = {
  Profiterol:
    'https://images.deliveryhero.io/image/fd-tr/Products/1000344445.jpg',
  'Sutlu Tatli':
    'https://images.deliveryhero.io/image/fd-tr/Products/1000612445.jpg',
  'Bayi Malzemesi':
    'https://cdn.pixabay.com/photo/2017/08/13/18/43/box-2638166_1280.png',
};

const getProductCardImage = (product) => {
  // 1) API’de varsa direkt bunu kullan
  if (product.imageUrl) return product.imageUrl;
  if (product.ImageUrl) return product.ImageUrl;

  // 2) Name->Image mapping
  const mapped = productImageByName[product.name];
  if (mapped) return mapped;

  // 3) Category->placeholder
  const byCat = placeholderImageByCategory[product.category];
  if (byCat) return byCat;

  // 4) En son fallback
  return restaurantImages.listing || restaurantImages.fallbackProduct;
};






const formatCurrency = (value) =>
  new Intl.NumberFormat('tr-TR', {
    style: 'currency',
    currency: 'TRY',
    maximumFractionDigits: 0,
  }).format(value);

const formatDate = (value) =>
  new Intl.DateTimeFormat('tr-TR', {
    day: '2-digit',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit',
  }).format(new Date(value));

function BrandMark({ compact = false }) {
  return (
    <div className="flex items-center gap-3">
      <div className="grid h-12 w-12 place-items-center rounded-full border border-neutral-200 bg-white shadow-sm">
        <img
          src={restaurantImages.logo}
          alt="Beylerbeyi amblemi"
          className="h-10 w-10 rounded-full object-cover"
          onError={(e) => {
            e.currentTarget.onerror = null;
            e.currentTarget.src = restaurantImages.fallbackProduct;
          }}
        />
      </div>
      {!compact && (
        <div>
          <p className="text-xl font-black leading-5 text-[#111111]">Beylerbeyi Profiterol</p>
        </div>
      )}
    </div>
  );
}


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
  const [orders, setOrders] = useState(() => {
    const savedOrders = localStorage.getItem(ORDERS_KEY);
    return savedOrders ? JSON.parse(savedOrders) : [];
  });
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
    localStorage.setItem(ORDERS_KEY, JSON.stringify(orders));
  }, [orders]);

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

  useEffect(() => {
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
    setCart((items) => {

      const existingItem = items.find((item) => item.id === product.id);

      if (existingItem) {
        const next = items.map((item) =>
          item.id === product.id
            ? { ...item, quantity: item.quantity + quantityToAdd }
            : item,
        );

        toast.success('Ürün sepete eklendi!');
        return next;
      }

      toast.success('Ürün sepete eklendi!');
      return [...items, { ...product, quantity: quantityToAdd }];
    });
  };

  const changeQuantity = (productId, amount) => {
    setCart((items) =>
      items
        .map((item) =>
          item.id === productId
            ? { ...item, quantity: item.quantity + amount }
            : item,
        )
        .filter((item) => item.quantity > 0),
    );
  };

  const openCheckout = () => {
    if (!cart.length) return;
    setActivePage('checkout');
  };

  const submitOrder = () => {
    if (!cart.length) return;

    if (editingOrderId) {
      setOrders((currentOrders) =>
        currentOrders.map((order) =>
          order.id === editingOrderId
            ? {
                ...order,
                items: cart,
                total: cartTotal,
                quantity: cartQuantity,
                status: 'Revize edildi',
                updatedAt: new Date().toISOString(),
              }
            : order,
        ),
      );
    } else {
      // Stoktan düşme (local, demo panel)
      setProducts((currentProducts) => {
        const byId = new Map(currentProducts.map((p) => [p.id, { ...p }]));

        cart.forEach((item) => {
          const p = byId.get(item.id);
          if (!p) return;
          p.stock = Math.max(0, Number(p.stock) - item.quantity);
        });

        return Array.from(byId.values());
      });

      const newOrder = {
        id: `BB-${String(Date.now()).slice(-6)}`,
        items: cart,
        total: cartTotal,
        quantity: cartQuantity,
        status: 'Onaylandı',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };

      setOrders((currentOrders) => [newOrder, ...currentOrders]);
    }

    setCart([]);
    setEditingOrderId(null);
    setActivePage('orders');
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
          <BrandMark />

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

      <B2BAnnouncementPopup />

      <B2BCampaignSlider />

      <section className="border-b border-red-900/30 bg-gradient-to-r from-[#4a1515] to-[#7c2323]">

        <div className="mx-auto grid max-w-7xl gap-6 px-4 py-7 text-white lg:grid-cols-[1fr_520px]">
          <div>
            <p className="text-sm font-semibold uppercase tracking-[0.22em] text-red-200">
              Beylerbeyi Profiterol
            </p>

            <h2 className="mt-3 max-w-3xl text-3xl font-black leading-tight sm:text-4xl">
              Bayi ürünlerini hızlıca listele, sepete ekle ve siparişi yönet.
            </h2>

          </div>

          <div className="grid grid-cols-2 gap-4 text-[#111111]">
            <Metric
              iconSvg={
                <svg viewBox="0 0 24 24" fill="none" className="h-5 w-5 text-amber-500" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M21 12h-9" />
                  <path d="M21 6h-9" />
                  <path d="M21 18h-9" />
                  <path d="M3 7h2" />
                  <path d="M3 12h2" />
                  <path d="M3 17h2" />
                </svg>
              }
              title="Kalan bakiye"
              value={formatCurrency(remainingBalance)}
            />
            <Metric
              iconSvg={
                <svg viewBox="0 0 24 24" fill="none" className="h-5 w-5 text-amber-500" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M6 6h15l-1.5 9h-12z" />
                  <path d="M6 6 5 3H2" />
                  <path d="M9 21a1 1 0 1 0 0-2" />
                  <path d="M18 21a1 1 0 1 0 0-2" />
                </svg>
              }
              title="Sepet"
              value={formatCurrency(cartTotal)}
            />
            <Metric
              iconSvg={
                <svg viewBox="0 0 24 24" fill="none" className="h-5 w-5 text-amber-500" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M20 6 9 17l-5-5" />
                </svg>
              }
              title="Onaylı sipariş"
              value={activeOrders.length}
            />
            <Metric
              iconSvg={
                <svg viewBox="0 0 24 24" fill="none" className="h-5 w-5 text-amber-500" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M3 17l6-6 4 4 7-7" />
                  <path d="M14 7h7v7" />
                </svg>
              }
              title="Harcama"
              value={formatCurrency(confirmedRevenue)}
            />
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-7xl px-4 py-6">
        {activePage === 'catalog' && (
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
        )}

        {activePage === 'cari' && (
          <CariDashboardPage
            remainingBalance={remainingBalance}
            confirmedRevenue={confirmedRevenue}
            orders={orders}
          />
        )}

        {activePage === 'damage-report' && (
          <DamageReportPage products={products} />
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
          />
        )}
      </div>
    </main>
  );
}

function Metric({ iconSvg, title, value }) {
  return (
    <div className="rounded-xl bg-white/80 ring-1 ring-neutral-200 p-3.5 sm:p-4 shadow-sm backdrop-blur transition-all duration-300 hover:shadow-md min-w-0">
      <div className="flex items-center gap-3">
        <div className="grid h-10 w-10 shrink-0 place-items-center rounded-md bg-[#fff7f2] ring-1 ring-amber-100">
          {iconSvg}
        </div>
        <div className="min-w-0 flex-1">
          <p className="text-[10px] sm:text-xs font-bold uppercase tracking-[0.1em] sm:tracking-[0.18em] text-neutral-500 whitespace-normal leading-tight">
            {title}
          </p>
          <p className="mt-1 text-base sm:text-lg md:text-xl lg:text-2xl font-black text-neutral-900 leading-tight">
            {value}
          </p>
        </div>
      </div>
    </div>
  );
}



function CatalogPage({
  activeCategory,
  addToCart,
  cart,
  cartQuantity,
  cartTotal,
  categories,
  changeQuantity,
  errorMessage,
  filteredProducts,
  isLoading,
  openCheckout,
  searchTerm,
  setActiveCategory,
  setCart,
  setSearchTerm,
}) {
  const [quantities, setQuantities] = React.useState({});

  const handleQuantityChange = (id, val) => {
    if (val === '' || /^[0-9\b]+$/.test(val)) {
      setQuantities((prev) => ({ ...prev, [id]: val }));
    }
  };

  const handleBulkAdd = (product) => {
    const qty = parseInt(quantities[product.id], 10) || 1;
    if (qty > 0) {
      addToCart(product, qty);
      setQuantities((prev) => ({ ...prev, [product.id]: '' }));
    }
  };

  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_360px]">
      <section>
        <div className="mb-5 rounded-2xl border border-red-100 bg-white p-4 shadow-sm">
          <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
            <div>
              <p className="text-sm font-semibold uppercase tracking-[0.2em] text-red-600">
                Toptan Sipariş Formu
              </p>
              <h3 className="mt-1 text-xl font-black text-[#111111]">
                Hızlı Sipariş Tablosu
              </h3>
            </div>
            <input
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="h-10 w-full rounded-md border border-neutral-300 bg-[#fff7f2] px-4 text-sm outline-none transition focus:border-red-600 focus:ring-4 focus:ring-red-100 md:w-72"
              placeholder="Ürün kodu veya adı ara..."
            />
          </div>

          <div className="mt-4 flex min-w-0 flex-1 gap-2 overflow-x-auto pb-1">
            {categories.map((category) => (
              <button
                key={category}
                onClick={() => setActiveCategory(category)}
                className={`h-10 shrink-0 rounded-full px-4 text-sm font-bold transition ${
                  activeCategory === category
                    ? 'bg-[#111111] text-white'
                    : 'border border-neutral-300 bg-white text-neutral-700 hover:bg-neutral-100'
                }`}
              >
                {category}
              </button>
            ))}
          </div>
        </div>

        {errorMessage && (
          <p className="mb-5 rounded-md bg-red-50 px-4 py-3 text-sm font-semibold text-red-700">
            {errorMessage}
          </p>
        )}

        {isLoading ? (
          <div className="rounded-2xl border border-neutral-200 bg-white p-8 text-sm font-semibold text-neutral-600 shadow-sm">
            Katalog yükleniyor...
          </div>
        ) : (
          <div className="overflow-hidden rounded-xl border border-neutral-200 bg-white shadow-sm">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm text-neutral-600">
                <thead className="bg-[#fff7f2] text-xs uppercase text-neutral-700">
                  <tr>
                    <th scope="col" className="px-4 py-4 font-bold">Ürün Bilgisi</th>
                    <th scope="col" className="px-4 py-4 font-bold text-center">Stok</th>
                    <th scope="col" className="px-4 py-4 font-bold text-right">Koli Fiyatı</th>
                    <th scope="col" className="px-4 py-4 font-bold text-center w-40">Miktar (Koli)</th>
                    <th scope="col" className="px-4 py-4 font-bold text-right w-28">İşlem</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-neutral-200">
                  {filteredProducts.map((product) => {
                    // Varsayılan koli içi adet: API'den gelmediyse 10 adet varsayıyoruz.
                    const boxSize = product.boxSize || 10;
                    const boxPrice = product.price * boxSize;

                    return (
                      <tr key={product.id} className="transition-colors hover:bg-neutral-50">
                        <td className="px-4 py-3">
                          <div className="flex items-center gap-3">
                            <img
                              src={getProductCardImage(product)}
                              alt={product.name}
                              className="h-12 w-12 rounded-md object-cover ring-1 ring-neutral-200"
                              onError={(e) => {
                                e.currentTarget.onerror = null;
                                e.currentTarget.src = restaurantImages.fallbackProduct;
                              }}
                            />
                            <div>
                              <p className="font-bold text-[#111111]">{product.name}</p>
                              <div className="flex items-center gap-2 mt-0.5">
                                <span className="inline-block rounded bg-neutral-100 px-1.5 py-0.5 text-[10px] font-semibold uppercase text-neutral-500">
                                  {product.category}
                                </span>
                                <span className="text-xs text-neutral-500">
                                  Koli İçi: {boxSize} Adet
                                </span>
                              </div>
                            </div>
                          </div>
                        </td>
                        <td className="px-4 py-3 text-center">
                          <span className={`inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium ${product.stock > 0 ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
                            {product.stock > 0 ? `${product.stock} Koli` : 'Tükendi'}
                          </span>
                        </td>
                        <td className="px-4 py-3 text-right">
                          <p className="font-bold text-red-600">{formatCurrency(boxPrice)}</p>
                          <p className="text-[10px] text-neutral-500 line-through">Birim: {formatCurrency(product.price)}</p>
                        </td>
                        <td className="px-4 py-3 text-center">
                          <div className="flex justify-center">
                            <input
                              type="text"
                              value={quantities[product.id] !== undefined ? quantities[product.id] : '1'}
                              onChange={(e) => handleQuantityChange(product.id, e.target.value)}
                              disabled={product.stock <= 0}
                              className="h-9 w-20 rounded-md border border-neutral-300 px-2 text-center text-sm font-bold outline-none transition focus:border-red-600 focus:ring-2 focus:ring-red-100 disabled:bg-neutral-100 disabled:text-neutral-400"
                              placeholder="0"
                            />
                          </div>
                        </td>
                        <td className="px-4 py-3 text-right">
                          <button
                            onClick={() => handleBulkAdd(product)}
                            disabled={product.stock <= 0}
                            className="h-9 w-full rounded bg-[#111111] px-3 text-xs font-bold text-white transition hover:bg-red-600 disabled:cursor-not-allowed disabled:bg-neutral-300"
                          >
                            Ekle
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                  {filteredProducts.length === 0 && (
                    <tr>
                      <td colSpan="5" className="px-4 py-8 text-center text-sm text-neutral-500">
                        Arama kriterlerine uygun ürün bulunamadı.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </section>

          <CartPanel
            cart={cart}
            cartQuantity={cartQuantity}
            cartTotal={cartTotal}
            changeQuantity={changeQuantity}
            openCheckout={openCheckout}
            setCart={setCart}
          />
    </div>
  );
}

function CartPanel({
  cart,
  cartQuantity,
  cartTotal,
  changeQuantity,
  openCheckout,
  setCart,
}) {
  const isEmpty = !cart?.length;

  const computedSubTotal = cart?.reduce(
    (sum, item) => sum + Number(item.price) * Number(item.quantity),
    0,
  );

  const computedTotal = computedSubTotal;

  return (
    <aside className="h-fit rounded-lg border border-neutral-200 bg-white p-5 shadow-sm lg:sticky lg:top-24">
      <div className="mb-5 flex items-center justify-between">
        <div>
          <h2 className="text-lg font-black">Sipariş sepeti</h2>
          <p className="text-sm font-medium text-neutral-500">
            {isEmpty ? 'Henüz ürün eklenmedi' : `${cartQuantity} ürün seçildi`}
          </p>
        </div>
        {!isEmpty && (
          <button
            onClick={() => setCart([])}
            className="text-sm font-bold text-red-600 hover:text-red-700"
          >
            Temizle
          </button>
        )}
      </div>

      {isEmpty ? (
        <div className="rounded-md bg-neutral-50 p-5 text-sm font-medium text-neutral-500">
          Sepet Boş
        </div>
      ) : (
        <OrderItems items={cart} changeQuantity={changeQuantity} editable />
      )}

      <div className="mt-5 border-t border-neutral-200 pt-5">
        <div className="mb-2 flex justify-between text-sm font-bold text-neutral-600">
          <span>Ara toplam</span>
          <span>{formatCurrency(computedSubTotal)}</span>
        </div>
        <div className="mb-5 flex justify-between text-lg font-black">
          <span>Genel toplam</span>
          <span>{formatCurrency(computedTotal)}</span>
        </div>

        <button
          onClick={openCheckout}
          disabled={isEmpty}
          className={`h-12 w-full rounded-md text-sm font-black transition ${
            isEmpty
              ? 'cursor-not-allowed bg-neutral-300 text-neutral-500'
              : 'bg-emerald-700 text-white hover:bg-emerald-800'
          }`}
        >
          Sepeti onay sayfasına götür
        </button>
      </div>
    </aside>
  );
}

function CheckoutPage({
  cart,
  cartQuantity,
  cartTotal,
  changeQuantity,
  editingOrderId,
  setActivePage,
  submitOrder,
  cancelEdit,
}) {
  if (!cart.length) {
    return (
      <EmptyState
        title="Onaylanacak sepet yok"
        description="Katalogdan mevcut ürünleri seçerek yeni sipariş oluşturabilirsiniz."
        actionLabel="Kataloğa dön"
        onAction={() => setActivePage('catalog')}
      />
    );
  }

  return (
    <section className="grid gap-6 lg:grid-cols-[1fr_360px]">
      <div className="rounded-lg border border-neutral-200 bg-white p-6 shadow-sm">
        <p className="text-sm font-bold uppercase tracking-[0.18em] text-emerald-700">
          {editingOrderId ? 'Sipariş revizyonu' : 'Sipariş onayı'}
        </p>
        <h2 className="mt-2 text-3xl font-black">
          Son kontrolü yapıp siparişi kesinleştir.
        </h2>
        <p className="mt-3 max-w-2xl text-sm font-medium leading-6 text-neutral-600">
          Bu sayfada ürün miktarlarını son kez düzeltebilir, ardından siparişi
          onaylayabilirsiniz. Onaylanan siparişler daha sonra Siparişler
          ekranından revize veya iptal edilebilir.
        </p>

        <div className="mt-6">
          <OrderItems items={cart} changeQuantity={changeQuantity} editable />
        </div>
      </div>

      <aside className="h-fit rounded-lg border border-neutral-200 bg-white p-5 shadow-sm">
        <h3 className="text-lg font-black">Onay özeti</h3>
        <div className="mt-5 space-y-3 text-sm font-bold">
          <div className="flex justify-between">
            <span className="text-neutral-500">Ürün adedi</span>
            <span>{cartQuantity} kutu</span>
          </div>
          <div className="flex justify-between">
            <span className="text-neutral-500">Ara toplam</span>
            <span>{formatCurrency(cartTotal)}</span>
          </div>
          <div className="flex justify-between border-t border-neutral-200 pt-3 text-lg font-black">
            <span>Genel toplam</span>
            <span>{formatCurrency(cartTotal)}</span>
          </div>
        </div>

        <button
          onClick={submitOrder}
          className="mt-6 h-12 w-full rounded-md bg-emerald-700 text-sm font-black text-white transition hover:bg-emerald-800"
        >
          {editingOrderId ? 'Revizyonu kaydet' : 'Sepeti onayla'}
        </button>
        <button
          onClick={editingOrderId ? cancelEdit : () => setActivePage('catalog')}
          className="mt-2 h-11 w-full rounded-md border border-neutral-300 text-sm font-black text-neutral-700 transition hover:bg-neutral-100"
        >
          {editingOrderId ? 'Revizyonu bırak' : 'Kataloğa dön'}
        </button>
      </aside>
    </section>
  );
}

function OrdersPage({ cancelOrder, editOrder, orders, setActivePage }) {
  if (!orders.length) {
    return (
      <EmptyState
        title="Henüz sipariş yok"
        description="İlk siparişinizi oluşturduğunuzda onay, iptal ve revizyon işlemleri burada görünecek."
        actionLabel="Kataloğa git"
        onAction={() => setActivePage('catalog')}
      />
    );
  }

  return (
    <section className="space-y-4">
      <div>
        <p className="text-sm font-bold uppercase tracking-[0.18em] text-emerald-700">
          Sipariş operasyonu
        </p>
        <h2 className="mt-2 text-3xl font-black">Onaylanan siparişler</h2>
      </div>

      {orders.map((order) => (
        <article
          key={order.id}
          className="rounded-lg border border-neutral-200 bg-white p-5 shadow-sm"
        >
          <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h3 className="text-xl font-black">{order.id}</h3>
                <span
                  className={`rounded-md px-2.5 py-1 text-xs font-black ${
                    order.status === 'İptal edildi'
                      ? 'bg-red-50 text-red-700'
                      : 'bg-emerald-50 text-emerald-800'
                  }`}
                >
                  {order.status}
                </span>
              </div>
              <p className="mt-1 text-sm font-semibold text-neutral-500">
                Oluşturma: {formatDate(order.createdAt)} · Güncelleme:{' '}
                {formatDate(order.updatedAt)}
              </p>
            </div>

            <div className="text-left md:text-right">
              <p className="text-2xl font-black">{formatCurrency(order.total)}</p>
              <p className="text-sm font-semibold text-neutral-500">
                {order.quantity} kutu
              </p>
            </div>
          </div>

          <div className="mt-5">
            <OrderItems items={order.items} />
          </div>

          <div className="mt-5 flex flex-wrap gap-2 border-t border-neutral-200 pt-4">
            <button
              onClick={() => editOrder(order)}
              disabled={order.status === 'İptal edildi'}
              className="h-10 rounded-md bg-neutral-950 px-4 text-sm font-black text-white transition hover:bg-emerald-800 disabled:cursor-not-allowed disabled:bg-neutral-300"
            >
              Siparişi düzelt
            </button>
            <button
              onClick={() => {
                const ok = window.confirm('Siparişi iptal etmeyi onaylıyor musunuz?');
                if (!ok) return;
                cancelOrder(order.id);
              }}
              disabled={order.status === 'İptal edildi'}
              className="h-10 rounded-md border border-red-200 px-4 text-sm font-black text-red-700 transition hover:bg-red-50 disabled:cursor-not-allowed disabled:border-neutral-200 disabled:text-neutral-400"
            >
              Siparişi iptal et
            </button>
          </div>
        </article>
      ))}
    </section>
  );
}

function AdminPage({
  activeOrders,
  canceledOrders,
  confirmedRevenue,
  products,
  topProducts,
}) {
  const averageOrder = activeOrders.length
    ? confirmedRevenue / activeOrders.length
    : 0;
  const totalBoxes = activeOrders.reduce(
    (total, order) => total + order.quantity,
    0,
  );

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
      </div>
    </section>
  );
}

function ReportCard({ title, value }) {
  return (
    <div className="rounded-lg border border-neutral-200 bg-white p-5 shadow-sm">
      <p className="text-sm font-bold text-neutral-500">{title}</p>
      <p className="mt-2 text-2xl font-black">{value}</p>
    </div>
  );
}

function OrderItems({ changeQuantity, editable = false, items }) {
  if (!items.length) {
    return (
      <div className="rounded-md bg-neutral-50 p-5 text-sm font-medium text-neutral-500">
        Henüz ürün eklenmedi.
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {items.map((item) => (
        <div key={item.id} className="rounded-md border border-neutral-200 p-3">
          <div className="flex justify-between gap-3">
            <div>
              <p className="font-black leading-5">{item.name}</p>
              <p className="mt-1 text-sm font-semibold text-neutral-500">
                {formatCurrency(item.price)} / kutu
              </p>
            </div>
            <p className="font-black">
              {formatCurrency(item.price * item.quantity)}
            </p>
          </div>

          <div className="mt-3 flex items-center justify-between">
            {editable ? (
              <div className="flex h-9 items-center rounded-md border border-neutral-300">
                <button
                  onClick={() => changeQuantity(item.id, -1)}
                  className="h-9 w-9 text-lg font-black text-neutral-700 hover:bg-neutral-100"
                  aria-label={`${item.name} miktar azalt`}
                >
                  -
                </button>
                <span className="w-10 text-center text-sm font-black">
                  {item.quantity}
                </span>
                <button
                  onClick={() => changeQuantity(item.id, 1)}
                  className="h-9 w-9 text-lg font-black text-neutral-700 hover:bg-neutral-100"
                  aria-label={`${item.name} miktar artır`}
                >
                  +
                </button>
              </div>
            ) : (
              <span className="text-sm font-semibold text-neutral-500">
                {item.quantity} kutu
              </span>
            )}
            <span className="text-sm font-semibold text-neutral-500">
              {item.category}
            </span>
          </div>
        </div>
      ))}
    </div>
  );
}

function EmptyState({ actionLabel, description, onAction, title }) {
  return (
    <section className="rounded-lg border border-neutral-200 bg-white p-8 text-center shadow-sm">
      <h2 className="text-2xl font-black">{title}</h2>
      <p className="mx-auto mt-3 max-w-xl text-sm font-medium leading-6 text-neutral-600">
        {description}
      </p>
      <button
        onClick={onAction}
        className="mt-6 h-11 rounded-md bg-neutral-950 px-5 text-sm font-black text-white transition hover:bg-emerald-800"
      >
        {actionLabel}
      </button>
    </section>
  );
}

function CariDashboardPage({ remainingBalance, confirmedRevenue, orders }) {
  // Bakiye ve Limit hesaplamaları (Mevcut BASE_BALANCE baz alınmıştır)
  const creditLimit = 15450;

  // --- Bakiye Yükleme (Mock) state ---
  const [balanceTab, setBalanceTab] = useState('eft');

  // UI: Cari Hesap içindeki ödeme/bakiye yükleme panelini aç/kapa
  const [isPaymentFormOpen, setIsPaymentFormOpen] = useState(false);
  const [eftForm, setEftForm] = useState({
    senderName: '',
    bank: 'Isbankası',
    amount: '',
    description: '',
    receiptFile: null,
  });
  const [cardForm, setCardForm] = useState({
    cardHolder: '',
    cardNumber: '',
    exp: '',
    cvv: '',
  });

  const handleBalanceSubmit = (e) => {
    e.preventDefault();

    if (balanceTab === 'eft') {
      console.log('[Mock] Havale/EFT bildirimi payload:', {
        ...eftForm,
        receiptFile: eftForm.receiptFile ? eftForm.receiptFile.name : null,
        amount: eftForm.amount ? Number(eftForm.amount) : null,
      });
      toast.success('İşlem başarıyla alındı');
      setEftForm({
        senderName: '',
        bank: 'Isbankası',
        amount: '',
        description: '',
        receiptFile: null,
      });
      return;
    }

    console.log('[Mock] Kredi kartı ödeme payload:', {
      ...cardForm,
    });
    toast.success('İşlem başarıyla alındı');
    setCardForm({ cardHolder: '', cardNumber: '', exp: '', cvv: '' });
  };

  const totalDebt = creditLimit - remainingBalance;
  const limitUsagePercent = Math.min((totalDebt / creditLimit) * 100, 100);

  // Extre görünümünü gerçekçi kılmak için sahte (mock) ödeme bildirimleri
  const dummyPayments = [
    { id: 'PAY-001', date: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString(), description: 'Banka Havalesi', amount: 3500, type: 'payment' },
    { id: 'PAY-002', date: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000).toISOString(), description: 'EFT - Kısmi Ödeme', amount: 2000, type: 'payment' }
  ];

  // Siparişleri borç işlemi olarak listeye ekle
  const orderTransactions = orders.filter(o => o.status !== 'İptal edildi').map(o => ({
    id: o.id,
    date: o.createdAt,
    description: `Toptan Sipariş (${o.quantity} Koli)`,
    amount: o.total,
    type: 'order'
  }));

  // Tüm hareketleri tarihe göre sırala
  const transactions = [...dummyPayments, ...orderTransactions].sort((a, b) => new Date(b.date) - new Date(a.date));

  return (
    <div className="space-y-6">
      <div className="mb-5 rounded-2xl border border-red-100 bg-white p-6 shadow-sm">
        <h2 className="text-xl font-black text-[#111111]">Cari Hesap Özeti</h2>
        <p className="mt-1 text-sm font-medium text-neutral-500">Mevcut kredi limitinizi ve bakiye durumunuzu buradan anlık takip edebilirsiniz.</p>
        
        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
           <div className="rounded-xl border border-neutral-200 bg-[#fff7f2] p-4 ring-1 ring-amber-100">
             <p className="text-[10px] font-bold uppercase tracking-wider text-neutral-500">Güncel Borç Bakiye</p>
             <p className="mt-1 text-2xl font-black text-red-600">{formatCurrency(totalDebt)}</p>
           </div>
           <div className="rounded-xl border border-neutral-200 bg-neutral-50 p-4">
             <p className="text-[10px] font-bold uppercase tracking-wider text-neutral-500">Tanımlı Kredi Limiti</p>
             <p className="mt-1 text-2xl font-black text-neutral-900">{formatCurrency(creditLimit)}</p>
           </div>
           <div className="rounded-xl border border-neutral-200 bg-neutral-50 p-4">
             <p className="text-[10px] font-bold uppercase tracking-wider text-neutral-500">Kullanılabilir Bakiye</p>
             <p className="mt-1 text-2xl font-black text-emerald-600">{formatCurrency(remainingBalance)}</p>
           </div>
           <div className="flex flex-col justify-center">
             <button
               type="button"
               onClick={() => {
                 setBalanceTab('eft');
                 setIsPaymentFormOpen(true);
               }}
               className="h-full min-h-[60px] w-full rounded-xl bg-[#111111] text-sm font-bold text-white transition hover:bg-emerald-600 shadow-md hover:shadow-lg"
             >
               Bakiye Yükle / Bildirim Yap
             </button>
           </div>
        </div>

        <div className="mt-8">
          <div className="flex justify-between text-sm font-bold mb-2">
            <span className="text-neutral-700">Kredi Limiti Kullanım Oranı</span>
            <span className="text-neutral-900">{limitUsagePercent.toFixed(1)}%</span>
          </div>
          <div className="h-3 w-full rounded-full bg-neutral-200 overflow-hidden">
            <div className={`h-full rounded-full transition-all duration-1000 ${limitUsagePercent > 80 ? 'bg-red-600' : 'bg-emerald-500'}`} style={{ width: `${limitUsagePercent}%` }}></div>
          </div>
          {limitUsagePercent > 80 && (
            <p className="mt-2 text-xs font-semibold text-red-600">Uyarı: Kredi limitinizin %80'inden fazlasını kullandınız. Lütfen ödeme planınızı kontrol edin.</p>
          )}
        </div>
      </div>

      <div className="rounded-2xl border border-red-100 bg-white shadow-sm overflow-hidden">
        <div className="border-b border-red-100 px-6 py-4 bg-[#111111]">
          <h3 className="text-lg font-black text-white">Bakiye Yükleme</h3>
          <p className="mt-1 text-sm text-white/80">
            Havale/EFT veya Kredi Kartı ile mock ödeme bildirimi.
          </p>
        </div>

        <div className="p-6">
          <div className="mb-5 flex gap-2">
            <button
              type="button"
              onClick={() => setBalanceTab('eft')}
              className={`h-10 rounded-md px-4 text-sm font-bold transition ${
                balanceTab === 'eft'
                  ? 'bg-[#111111] text-white'
                  : 'border border-neutral-300 bg-white text-neutral-700 hover:bg-neutral-100'
              }`}
            >
              Havale / EFT Bildirimi
            </button>
            <button
              type="button"
              onClick={() => setBalanceTab('card')}
              className={`h-10 rounded-md px-4 text-sm font-bold transition ${
                balanceTab === 'card'
                  ? 'bg-[#111111] text-white'
                  : 'border border-neutral-300 bg-white text-neutral-700 hover:bg-neutral-100'
              }`}
            >
              Kredi Kartı ile Öde
            </button>
          </div>

          {balanceTab === 'eft' && (
            <form onSubmit={handleBalanceSubmit} className="space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <label className="block">
                  <span className="mb-2 block text-sm font-semibold text-neutral-700">
                    Gönderen Adı/Unvanı
                  </span>
                  <input
                    value={eftForm.senderName}
                    onChange={(e) =>
                      setEftForm((p) => ({ ...p, senderName: e.target.value }))
                    }
                    className="h-11 w-full rounded-md border border-neutral-300 bg-[#fff7f2] px-4 text-sm outline-none transition focus:border-red-600 focus:ring-4 focus:ring-red-100"
                    placeholder="Örn: Rabia Şahin"
                    required
                  />
                </label>

                <label className="block">
                  <span className="mb-2 block text-sm font-semibold text-neutral-700">
                    Gönderilen Banka
                  </span>
                  <select
                    value={eftForm.bank}
                    onChange={(e) =>
                      setEftForm((p) => ({ ...p, bank: e.target.value }))
                    }
                    className="h-11 w-full rounded-md border border-neutral-300 bg-[#fff7f2] px-4 text-sm outline-none transition focus:border-red-600 focus:ring-4 focus:ring-red-100"
                    required
                  >
                    <option>Isbankası</option>
                    <option>Garanti BBVA</option>
                    <option>Akbank</option>
                    <option>Yapı Kredi</option>
                    <option>Halkbank</option>
                  </select>
                </label>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <label className="block">
                  <span className="mb-2 block text-sm font-semibold text-neutral-700">
                    Tutar
                  </span>
                  <input
                    type="number"
                    min={0}
                    step="0.01"
                    value={eftForm.amount}
                    onChange={(e) =>
                      setEftForm((p) => ({ ...p, amount: e.target.value }))
                    }
                    className="h-11 w-full rounded-md border border-neutral-300 bg-[#fff7f2] px-4 text-sm outline-none transition focus:border-red-600 focus:ring-4 focus:ring-red-100"
                    placeholder="0"
                    required
                  />
                </label>

                <label className="block">
                  <span className="mb-2 block text-sm font-semibold text-neutral-700">
                    Dekont Yükleme
                  </span>
                  <input
                    type="file"
                    accept="image/*,application/pdf"
                    onChange={(e) =>
                      setEftForm((p) => ({
                        ...p,
                        receiptFile: e.target.files?.[0] || null,
                      }))
                    }
                    className="block w-full text-sm"
                  />
                </label>
              </div>

              <label className="block">
                <span className="mb-2 block text-sm font-semibold text-neutral-700">
                  Açıklama
                </span>
                <input
                  value={eftForm.description}
                  onChange={(e) =>
                    setEftForm((p) => ({ ...p, description: e.target.value }))
                  }
                  className="h-11 w-full rounded-md border border-neutral-300 bg-[#fff7f2] px-4 text-sm outline-none transition focus:border-red-600 focus:ring-4 focus:ring-red-100"
                  placeholder="Örn: Mayıs bakiyesi"
                  required
                />
              </label>

              <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
                <button
                  type="submit"
                  className="h-12 flex-1 rounded-md bg-[#111111] text-sm font-black text-white transition hover:bg-emerald-700"
                >
                  Bildirimi Gönder
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setEftForm({
                      senderName: '',
                      bank: 'Isbankası',
                      amount: '',
                      description: '',
                      receiptFile: null,
                    });
                  }}
                  className="h-12 flex-1 rounded-md border border-neutral-300 text-sm font-black text-neutral-700 transition hover:bg-neutral-100"
                >
                  Temizle
                </button>
              </div>
            </form>
          )}

          {balanceTab === 'card' && (
            <form onSubmit={handleBalanceSubmit} className="space-y-4">
              <div className="rounded-2xl border border-neutral-200 bg-gradient-to-br from-[#fff7f2] to-white p-5 shadow-sm">
                <div className="mb-4 flex items-center justify-between">
                  <div>
                    <p className="text-sm font-bold text-neutral-700">Sanal POS</p>
                    <p className="text-xs font-semibold text-neutral-500">Mock kart formu</p>
                  </div>
                  <div className="text-right">
                    <p className="text-xs font-bold uppercase tracking-wider text-neutral-500">Bakiye</p>
                    <p className="text-xl font-black text-[#111111]">{formatCurrency(totalDebt)}</p>
                  </div>
                </div>

                <div className="space-y-4">
                  <label className="block">
                    <span className="mb-2 block text-sm font-semibold text-neutral-700">
                      Kart Üzerindeki İsim
                    </span>
                    <input
                      value={cardForm.cardHolder}
                      onChange={(e) =>
                        setCardForm((p) => ({
                          ...p,
                          cardHolder: e.target.value,
                        }))
                      }
                      className="h-11 w-full rounded-md border border-neutral-300 bg-white px-4 text-sm outline-none transition focus:border-red-600 focus:ring-4 focus:ring-red-100"
                      placeholder="Örn: Rabia Duygu Akkaynak"
                      required
                    />
                  </label>

                  <label className="block">
                    <span className="mb-2 block text-sm font-semibold text-neutral-700">
                      Kart Numarası
                    </span>
                    <input
                      inputMode="numeric"
                      value={cardForm.cardNumber}
                      onChange={(e) =>
                        setCardForm((p) => ({
                          ...p,
                          cardNumber: e.target.value,
                        }))
                      }
                      className="h-11 w-full rounded-md border border-neutral-300 bg-white px-4 text-sm outline-none transition focus:border-red-600 focus:ring-4 focus:ring-red-100"
                      placeholder="1234 5678 9012 3456"
                      required
                    />
                  </label>

                  <div className="grid gap-4 sm:grid-cols-2">
                    <label className="block">
                      <span className="mb-2 block text-sm font-semibold text-neutral-700">
                        Son Kullanma Tarihi (AA/YY)
                      </span>
                      <input
                        value={cardForm.exp}
                        onChange={(e) =>
                          setCardForm((p) => ({ ...p, exp: e.target.value }))
                        }
                        className="h-11 w-full rounded-md border border-neutral-300 bg-white px-4 text-sm outline-none transition focus:border-red-600 focus:ring-4 focus:ring-red-100"
                        placeholder="08/29"
                        required
                      />
                    </label>

                    <label className="block">
                      <span className="mb-2 block text-sm font-semibold text-neutral-700">
                        CVV
                      </span>
                      <input
                        inputMode="numeric"
                        value={cardForm.cvv}
                        onChange={(e) =>
                          setCardForm((p) => ({ ...p, cvv: e.target.value }))
                        }
                        className="h-11 w-full rounded-md border border-neutral-300 bg-white px-4 text-sm outline-none transition focus:border-red-600 focus:ring-4 focus:ring-red-100"
                        placeholder="123"
                        required
                      />
                    </label>
                  </div>
                </div>
              </div>

              <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
                <button
                  type="submit"
                  className="h-12 flex-1 rounded-md bg-[#111111] text-sm font-black text-white transition hover:bg-emerald-700"
                >
                  Ödemeyi Tamamla
                </button>
                <button
                  type="button"
                  onClick={() =>
                    setCardForm({ cardHolder: '', cardNumber: '', exp: '', cvv: '' })
                  }
                  className="h-12 flex-1 rounded-md border border-neutral-300 text-sm font-black text-neutral-700 transition hover:bg-neutral-100"
                >
                  Temizle
                </button>
              </div>
            </form>
          )}
        </div>
      </div>

      <div className="rounded-2xl border border-neutral-200 bg-white shadow-sm overflow-hidden">
        <div className="border-b border-neutral-200 px-6 py-4 bg-[#111111]">
          <h3 className="text-lg font-black text-white">Hesap Ekstresi (Hareket Dökümü)</h3>
        </div>
        <div className="overflow-x-auto">

          <table className="w-full text-left text-sm text-neutral-600">
            <thead className="bg-[#fff7f2] text-xs uppercase text-neutral-700">
              <tr>
                <th scope="col" className="px-6 py-4 font-bold">İşlem Tarihi</th>
                <th scope="col" className="px-6 py-4 font-bold">Açıklama / Referans</th>
                <th scope="col" className="px-6 py-4 font-bold text-right">Borç (Sipariş)</th>
                <th scope="col" className="px-6 py-4 font-bold text-right">Alacak (Ödeme)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-200">
              {transactions.length === 0 ? (
                <tr>
                  <td colSpan="4" className="px-6 py-8 text-center text-sm font-medium text-neutral-500">Henüz hesap hareketi bulunmuyor.</td>
                </tr>
              ) : transactions.map(t => (
                <tr key={t.id} className="transition-colors hover:bg-neutral-50">
                  <td className="px-6 py-4 font-medium text-neutral-900">{formatDate(t.date)}</td>
                  <td className="px-6 py-4">
                    <p className="font-bold text-[#111111]">{t.description}</p>
                    <p className="text-xs text-neutral-500 mt-0.5">Ref Kodu: {t.id}</p>
                  </td>
                  <td className="px-6 py-4 text-right font-black text-red-600">{t.type === 'order' ? formatCurrency(t.amount) : '-'}</td>
                  <td className="px-6 py-4 text-right font-black text-emerald-600">{t.type === 'payment' ? formatCurrency(t.amount) : '-'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

export default App;
