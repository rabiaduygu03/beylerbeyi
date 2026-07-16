import React from 'react';
import OrderItems from './OrderItems';
import { formatCurrency } from '../../utils/formatters';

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
    <aside className="h-fit rounded-3xl border border-white/60 bg-white/70 backdrop-blur-xl p-6 shadow-soft lg:sticky lg:top-24">
      <div className="mb-5 flex items-center justify-between">
        <div>
          <h2 className="text-xl font-display font-black text-neutral-900 tracking-tight">Sipariş Sepeti</h2>
          <p className="text-xs font-bold text-neutral-500 mt-1">
            {isEmpty ? 'Henüz ürün eklenmedi' : `${cartQuantity} ürün seçildi`}
          </p>
        </div>
        {!isEmpty && (
          <button
            onClick={() => setCart([])}
            className="text-xs font-black text-brand-500 hover:text-brand-600 hover:underline transition-all"
          >
            Tümünü Sil
          </button>
        )}
      </div>

      {isEmpty ? (
        <div className="rounded-2xl border border-dashed border-neutral-200 bg-neutral-50/50 p-8 text-center">
          <span className="text-3xl mb-2 block opacity-50">🛒</span>
          <p className="text-sm font-bold text-neutral-400">Sepetiniz şu an boş</p>
        </div>
      ) : (
        <OrderItems items={cart} changeQuantity={changeQuantity} editable removeItem={(productId) => setCart((items) => items.filter((item) => item.id !== productId))} />
      )}

      <div className="mt-6 border-t border-neutral-100 pt-6">
        <div className="mb-6 grid gap-4 text-sm text-neutral-600">
          <div className="flex items-center justify-between">
            <span className="font-bold text-neutral-500">Ara Toplam</span>
            <span className="font-bold text-neutral-700">{formatCurrency(computedSubTotal)}</span>
          </div>
          <div className="flex items-center justify-between border-t border-neutral-100 pt-4 text-xl font-black">
            <span className="text-neutral-900">Genel Toplam</span>
            <span className="text-brand-600">{formatCurrency(computedTotal)}</span>
          </div>
        </div>

        <button
          onClick={openCheckout}
          disabled={isEmpty}
          className={`h-14 w-full rounded-xl text-base font-black transition-all shadow-glow hover:scale-[1.02] hover:shadow-lg active:scale-95 ${
            isEmpty
              ? 'cursor-not-allowed bg-neutral-200 text-neutral-400 shadow-none hover:scale-100 hover:shadow-none'
              : 'bg-gradient-to-r from-emerald-600 to-emerald-500 text-white shadow-emerald-500/25 ring-2 ring-emerald-500/50 ring-offset-2 hover:from-emerald-500 hover:to-emerald-400'
          }`}
        >
          Siparişi Onayla
        </button>
      </div>
    </aside>
  );
}
