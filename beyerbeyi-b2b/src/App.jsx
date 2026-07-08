import React, { useEffect, useMemo, useState } from 'react';
import { Toaster, toast } from 'react-hot-toast';

import B2BCampaignSlider from './components/B2BCampaignSlider';
import B2BAnnouncementPopup from './components/B2BAnnouncementPopup';
import DamageReportPage from './components/DamageReportPage';
import BrandMark from './components/BrandMark';
import CatalogPage from './components/CatalogPage';
import CheckoutPage from './components/CheckoutPage';
import OrdersPage from './components/OrdersPage';
import AdminPage from './components/AdminPage';
import CariDashboardPage from './components/CariDashboardPage';
import LoginPage from './components/LoginPage';
import Navbar from './components/Navbar';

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
    if (token && window.location.pathname === '/login') {
      window.history.replaceState({}, '', '/');
    }
  }, [token]);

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
        window.history.replaceState({}, '', '/');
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
    window.history.replaceState({}, '', '/login');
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
      <LoginPage
        username={username}
        setUsername={setUsername}
        password={password}
        setPassword={setPassword}
        handleLogin={handleLogin}
        isLoading={isLoading}
        errorMessage={errorMessage}
      />
    );
  }

  return (
    <main className="min-h-screen bg-[#fff7f2] text-[#111111]">
      <Toaster position="top-right" toastOptions={{
        duration: 2500,
        style: { background: '#166534', color: '#fff' },
      }} />
      <Navbar
        activePage={activePage}
        setActivePage={setActivePage}
        isAdmin={isAdmin}
        handleLogout={handleLogout}
      />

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
