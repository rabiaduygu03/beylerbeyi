import React, { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import CartPanel from '../components/features/CartPanel';
import B2BCampaignSlider from '../components/features/B2BCampaignSlider';
import { getProductCardImage, restaurantImages } from '../constants/images';
import { formatCurrency } from '../utils/formatters';
import { useShop } from '../context/ShopContext';

export default function CatalogPage() {
  const navigate = useNavigate();
  const { 
    products, cart, cartQuantity, cartTotal, isLoading, 
    addToCart, changeQuantity, toggleFavorite, favorites, setCart
  } = useShop();

  const [activeCategory, setActiveCategory] = useState('Tümü');
  const [searchTerm, setSearchTerm] = useState('');
  const [quantities, setQuantities] = useState({});
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [errorMessage, setErrorMessage] = useState('');

  const categories = useMemo(() => {
    return ['Tümü', 'Favorilerim', ...new Set(products.map((product) => product.category))];
  }, [products]);

  const filteredProducts = useMemo(() => {
    return products.filter((product) => {
      if (activeCategory === 'Favorilerim' && !favorites.includes(product.id)) {
        return false;
      }
      const matchesCategory = activeCategory === 'Tümü' || activeCategory === 'Favorilerim' || product.category === activeCategory;
      const matchesSearch = product.name.toLocaleLowerCase('tr-TR').includes(searchTerm.toLocaleLowerCase('tr-TR'));
      return matchesCategory && matchesSearch;
    });
  }, [activeCategory, products, searchTerm, favorites]);

  const openCheckout = () => {
    if (cart.length === 0) {
      setErrorMessage('Lütfen önce sepetinize ürün ekleyin.');
      return;
    }
    navigate('/checkout');
  };
  const setProductQuantity = (id, val) => {
    if (val === '' || /^[0-9\b]+$/.test(val)) {
      setQuantities((prev) => ({ ...prev, [id]: val }));
    }
  };

  const adjustProductQuantity = (id, delta) => {
    const current = parseInt(quantities[id], 10);
    const next = Number.isNaN(current) ? Math.max(1, 1 + delta) : Math.max(1, current + delta);
    setQuantities((prev) => ({ ...prev, [id]: String(next) }));
  };

  const handleBulkAdd = (product) => {
    const parsed = parseInt(quantities[product.id], 10);
    const qty = Number.isNaN(parsed) ? 1 : Math.max(1, parsed);

    addToCart(product, qty);
    setQuantities((prev) => ({ ...prev, [product.id]: '1' }));
  };

  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_360px]">
      <section>
        <div className="mb-6">
          <B2BCampaignSlider />
        </div>
        <div className="mb-6 rounded-3xl border border-white/60 bg-white/70 backdrop-blur-xl p-6 shadow-soft relative overflow-hidden">
          <div className="absolute top-0 right-0 -mt-16 -mr-16 w-48 h-48 bg-brand-500/5 rounded-full blur-3xl pointer-events-none"></div>
          <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between relative z-10">
            <div>
              <p className="text-xs font-black uppercase tracking-[0.25em] text-brand-500 mb-1">
                Toptan Sipariş Formu
              </p>
              <h3 className="text-2xl font-display font-black text-neutral-900 tracking-tight">
                Hızlı Sipariş Tablosu
              </h3>
            </div>
            <div className="relative">
              <span className="absolute inset-y-0 left-4 flex items-center text-neutral-400">
                🔍
              </span>
              <input
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="h-12 w-full rounded-2xl border border-neutral-200 bg-white/80 pl-11 pr-4 text-sm outline-none transition-all focus:border-brand-500 focus:ring-4 focus:ring-brand-50 shadow-sm md:w-80"
                placeholder="Ürün kodu veya adı ara..."
              />
            </div>
          </div>

          <div className="mt-6 flex min-w-0 flex-1 gap-2 overflow-x-auto pb-2 scrollbar-hide relative z-10">
            {categories.map((category) => (
              <button
                key={category}
                onClick={() => setActiveCategory(category)}
                className={`h-11 shrink-0 rounded-xl px-5 text-sm font-bold transition-all shadow-sm ${
                  activeCategory === category
                    ? 'bg-gradient-to-r from-brand-600 to-brand-500 text-white ring-2 ring-brand-500 ring-offset-2'
                    : 'border border-neutral-200 bg-white text-neutral-600 hover:bg-brand-50 hover:text-brand-600 hover:border-brand-200'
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
          <div className="rounded-3xl border border-white/60 bg-white/70 backdrop-blur-xl p-12 text-center shadow-soft">
            <div className="inline-block animate-spin rounded-full h-8 w-8 border-4 border-brand-500 border-t-transparent mb-4"></div>
            <p className="text-sm font-bold text-neutral-500">Katalog yükleniyor, lütfen bekleyin...</p>
          </div>
        ) : (
          <div className="overflow-hidden rounded-3xl border border-white/60 bg-white/70 backdrop-blur-xl shadow-soft">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm text-neutral-600">
                <thead className="bg-brand-50/50 text-xs font-black uppercase text-brand-900 border-b border-brand-100/50">
                  <tr>
                    <th scope="col" className="px-5 py-4">Ürün Bilgisi</th>
                    <th scope="col" className="px-5 py-4 text-center">Stok</th>
                    <th scope="col" className="px-5 py-4 text-right">Koli Fiyatı</th>
                    <th scope="col" className="px-5 py-4 text-center w-40">Miktar (Koli)</th>
                    <th scope="col" className="px-5 py-4 text-right w-32">İşlem</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-neutral-100">
                  {filteredProducts.map((product) => {
                    const boxSize = product.boxSize || 10;
                    const boxPrice = product.price * boxSize;

                    return (
                      <tr 
                        key={product.id} 
                        className="group transition-all hover:bg-white cursor-pointer"
                        onClick={() => setSelectedProduct(product)}
                      >
                        <td className="px-5 py-4">
                          <div className="flex items-center gap-4">
                            <button 
                              onClick={(e) => { e.stopPropagation(); toggleFavorite && toggleFavorite(product.id); }}
                              className={`flex shrink-0 items-center justify-center h-10 w-10 rounded-full text-xl transition-all ${favorites.includes(product.id) ? 'text-brand-500 bg-brand-50 shadow-sm hover:bg-brand-100 hover:scale-110' : 'text-neutral-300 bg-transparent hover:bg-neutral-100 hover:text-brand-400 hover:scale-110'}`}
                              title={favorites.includes(product.id) ? "Favorilerden Çıkar" : "Favorilere Ekle"}
                            >
                              {favorites.includes(product.id) ? '♥' : '♡'}
                            </button>
                            <div className="flex items-center gap-4">
                              <div className="relative overflow-hidden rounded-xl shadow-sm ring-1 ring-neutral-200/50 h-14 w-14 group-hover:shadow-md group-hover:ring-brand-200 transition-all">
                                <img
                                  src={getProductCardImage(product)}
                                  alt={product.name}
                                  className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-110"
                                  onError={(e) => {
                                    e.currentTarget.onerror = null;
                                    e.currentTarget.src = restaurantImages.fallbackProduct;
                                  }}
                                />
                              </div>
                              <div>
                                <p className="font-bold text-base text-neutral-900 transition-colors group-hover:text-brand-600">{product.name}</p>
                                <div className="flex items-center gap-2 mt-1">
                                  <span className="inline-flex items-center rounded bg-neutral-100 px-2 py-0.5 text-[10px] font-black uppercase tracking-wider text-neutral-500">
                                    {product.category}
                                  </span>
                                  <span className="text-xs font-semibold text-neutral-400">
                                    • Koli İçi: {boxSize} Adet
                                  </span>
                                </div>
                              </div>
                            </div>
                          </div>
                        </td>
                        <td className="px-5 py-4 text-center">
                          <span className={`inline-flex items-center rounded-full px-2.5 py-1 text-[11px] font-black uppercase tracking-wider ${product.stock > 0 ? 'bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200/50' : 'bg-red-50 text-red-700 ring-1 ring-red-200/50'}`}>
                            {product.stock > 0 ? `${product.stock} Koli` : 'Tükendi'}
                          </span>
                        </td>
                        <td className="px-5 py-4 text-right">
                          <p className="font-black text-brand-600 text-base">{formatCurrency(boxPrice)}</p>
                          <p className="text-[11px] font-medium text-neutral-400 line-through mt-0.5">Birim: {formatCurrency(product.price)}</p>
                        </td>
                        <td className="px-5 py-4 text-center" onClick={(e) => e.stopPropagation()}>
                          <div className="inline-flex items-center rounded-xl border border-neutral-200 bg-white shadow-sm overflow-hidden group-hover:border-brand-200 transition-colors">
                            <button
                              type="button"
                              onClick={() => adjustProductQuantity(product.id, -1)}
                              disabled={product.stock <= 0}
                              className="h-10 w-10 flex items-center justify-center bg-neutral-50 text-lg font-bold text-neutral-600 transition hover:bg-neutral-100 disabled:cursor-not-allowed disabled:opacity-50"
                            >
                              –
                            </button>
                            <input
                              type="text"
                              value={quantities[product.id] !== undefined ? quantities[product.id] : '1'}
                              onChange={(e) => setProductQuantity(product.id, e.target.value)}
                              disabled={product.stock <= 0}
                              className="h-10 w-14 border-x border-neutral-100 px-1 text-center text-sm font-black text-neutral-900 outline-none transition focus:bg-brand-50 disabled:bg-neutral-50 disabled:text-neutral-400"
                              placeholder="1"
                            />
                            <button
                              type="button"
                              onClick={() => adjustProductQuantity(product.id, 1)}
                              disabled={product.stock <= 0}
                              className="h-10 w-10 flex items-center justify-center bg-neutral-50 text-lg font-bold text-neutral-600 transition hover:bg-neutral-100 disabled:cursor-not-allowed disabled:opacity-50"
                            >
                              +
                            </button>
                          </div>
                        </td>
                        <td className="px-5 py-4 text-right" onClick={(e) => e.stopPropagation()}>
                          <button
                            onClick={() => handleBulkAdd(product)}
                            disabled={product.stock <= 0}
                            className="h-10 w-full rounded-xl bg-neutral-900 px-4 text-xs font-black uppercase tracking-wider text-white shadow-sm transition-all hover:bg-brand-600 hover:shadow-md active:scale-95 disabled:cursor-not-allowed disabled:opacity-50"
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

      {/* Product Detail Modal */}
      {selectedProduct && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 md:p-6">
          <div
            className="absolute inset-0 bg-black/60 backdrop-blur-sm"
            onClick={() => setSelectedProduct(null)}
          />
          <div className="relative flex w-full max-w-4xl max-h-[90vh] flex-col overflow-hidden rounded-2xl bg-white shadow-2xl md:flex-row">
            <button
              type="button"
              onClick={() => setSelectedProduct(null)}
              className="absolute right-4 top-4 z-10 flex h-10 w-10 items-center justify-center rounded-full bg-white/80 text-lg font-bold text-[#111111] shadow-sm backdrop-blur transition hover:bg-white md:bg-neutral-100 md:hover:bg-neutral-200"
            >
              ✕
            </button>

            {/* Modal Image Section */}
            <div className="relative h-64 w-full shrink-0 bg-neutral-100 md:h-auto md:w-1/2">
              <img
                src={getProductCardImage(selectedProduct)}
                alt={selectedProduct.name}
                className="h-full w-full object-cover"
                onError={(e) => {
                  e.currentTarget.onerror = null;
                  e.currentTarget.src = restaurantImages.fallbackProduct;
                }}
              />
            </div>

            {/* Modal Content Section */}
            <div className="flex flex-col overflow-y-auto p-6 md:w-1/2 md:p-8">
              <div className="mb-4">
                <span className="inline-block rounded bg-red-100 px-2.5 py-1 text-xs font-bold uppercase tracking-wider text-red-700">
                  {selectedProduct.category}
                </span>
              </div>
              <h3 className="text-3xl font-black text-[#111111]">
                {selectedProduct.name}
              </h3>
              <p className="mt-3 text-sm leading-relaxed text-neutral-600">
                {selectedProduct.description || 'Bu ürün için henüz detaylı bir açıklama girilmemiştir. Ürün ile ilgili daha fazla bilgi almak için bölge yöneticinizle iletişime geçebilirsiniz.'}
              </p>

              <div className="my-6 h-px w-full bg-neutral-200" />

              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-semibold text-neutral-500">Koli Fiyatı ({(selectedProduct.boxSize || 10)} Adet)</p>
                  <p className="text-2xl font-black text-red-600">
                    {formatCurrency(selectedProduct.price * (selectedProduct.boxSize || 10))}
                  </p>
                  <p className="text-xs font-medium text-neutral-400 mt-0.5">
                    Birim: {formatCurrency(selectedProduct.price)} / {selectedProduct.unit}
                  </p>
                </div>
                <div className="text-right">
                  <p className="text-sm font-semibold text-neutral-500">Stok Durumu</p>
                  <p className={`text-lg font-bold ${selectedProduct.stock > 0 ? 'text-green-600' : 'text-red-600'}`}>
                    {selectedProduct.stock > 0 ? `${selectedProduct.stock} Koli` : 'Tükendi'}
                  </p>
                </div>
              </div>

              <div className="mt-auto pt-8">
                <div className="flex items-center gap-4">
                  <div className="flex h-12 w-32 items-center justify-between rounded-lg border border-neutral-300 bg-white">
                    <button
                      type="button"
                      onClick={() => adjustProductQuantity(selectedProduct.id, -1)}
                      disabled={selectedProduct.stock <= 0}
                      className="flex h-full w-10 items-center justify-center rounded-l-lg bg-neutral-50 text-lg font-bold text-neutral-600 transition hover:bg-neutral-100 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      –
                    </button>
                    <input
                      type="text"
                      value={quantities[selectedProduct.id] !== undefined ? quantities[selectedProduct.id] : '1'}
                      onChange={(e) => setProductQuantity(selectedProduct.id, e.target.value)}
                      disabled={selectedProduct.stock <= 0}
                      className="w-full text-center text-sm font-bold outline-none disabled:bg-transparent"
                    />
                    <button
                      type="button"
                      onClick={() => adjustProductQuantity(selectedProduct.id, 1)}
                      disabled={selectedProduct.stock <= 0}
                      className="flex h-full w-10 items-center justify-center rounded-r-lg bg-neutral-50 text-lg font-bold text-neutral-600 transition hover:bg-neutral-100 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      +
                    </button>
                  </div>
                  <button
                    onClick={() => {
                      handleBulkAdd(selectedProduct);
                      setSelectedProduct(null);
                    }}
                    disabled={selectedProduct.stock <= 0}
                    className="flex h-12 flex-1 items-center justify-center rounded-lg bg-[#111111] px-6 text-sm font-bold text-white transition hover:bg-red-600 disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    Sepete Ekle
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
