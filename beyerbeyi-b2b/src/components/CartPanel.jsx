import React from 'react';
import OrderItems from './OrderItems';
import { formatCurrency } from '../utils/formatters';

export default function CartPanel({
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
        <OrderItems items={cart} changeQuantity={changeQuantity} editable removeItem={(productId) => setCart((items) => items.filter((item) => item.id !== productId))} />
      )}

      <div className="mt-5 border-t border-neutral-200 pt-5">
        <div className="mb-4 grid gap-3 text-sm text-neutral-600">
          <div className="flex items-center justify-between">
            <span className="font-semibold">Ara toplam</span>
            <span>{formatCurrency(computedSubTotal)}</span>
          </div>
          <div className="flex items-center justify-between border-t border-neutral-200 pt-3 text-lg font-black">
            <span>Genel toplam</span>
            <span>{formatCurrency(computedTotal)}</span>
          </div>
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
          Sepeti Onayla
        </button>
      </div>
    </aside>
  );
}
