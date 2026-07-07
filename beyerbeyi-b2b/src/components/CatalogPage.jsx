import React from 'react';
import CartPanel from './CartPanel';
import { getProductCardImage, restaurantImages } from '../constants/images';
import { formatCurrency } from '../utils/formatters';

export default function CatalogPage({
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
                          <div className="inline-flex items-center rounded-lg border border-neutral-300 bg-white shadow-sm">
                            <button
                              type="button"
                              onClick={() => adjustProductQuantity(product.id, -1)}
                              disabled={product.stock <= 0}
                              className="h-9 w-9 rounded-l-lg bg-neutral-100 text-lg font-black text-neutral-700 transition hover:bg-neutral-200 disabled:cursor-not-allowed disabled:text-neutral-400"
                            >
                              –
                            </button>
                            <input
                              type="text"
                              value={quantities[product.id] !== undefined ? quantities[product.id] : '1'}
                              onChange={(e) => setProductQuantity(product.id, e.target.value)}
                              disabled={product.stock <= 0}
                              className="h-9 w-16 border-x border-neutral-300 px-2 text-center text-sm font-bold outline-none transition focus:border-red-600 focus:ring-2 focus:ring-red-100 disabled:bg-neutral-100 disabled:text-neutral-400"
                              placeholder="1"
                            />
                            <button
                              type="button"
                              onClick={() => adjustProductQuantity(product.id, 1)}
                              disabled={product.stock <= 0}
                              className="h-9 w-9 rounded-r-lg bg-neutral-100 text-lg font-black text-neutral-700 transition hover:bg-neutral-200 disabled:cursor-not-allowed disabled:text-neutral-400"
                            >
                              +
                            </button>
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
