import React, { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import EmptyState from '../components/common/EmptyState';
import OrderItems from '../components/features/OrderItems';
import { formatCurrency } from '../utils/formatters';
import { useShop } from '../context/ShopContext';
import { toast } from 'react-hot-toast';

export default function CheckoutPage() {
  const { cart, cartQuantity, cartTotal, changeQuantity, submitOrder } = useShop();
  const navigate = useNavigate();
  const location = useLocation();
  const editingOrderId = location.state?.editingOrderId;
  const [orderNotes, setOrderNotes] = useState('');

  const handleCheckout = async () => {
    try {
      await submitOrder(orderNotes, !!editingOrderId, editingOrderId);
      toast.success(editingOrderId ? 'Sipariş güncellendi.' : 'Siparişiniz başarıyla alındı.');
      navigate('/orders');
    } catch (err) {
      toast.error('Sipariş tamamlanırken hata oluştu.');
    }
  };

  if (!cart.length) {
    return (
      <EmptyState
        title="Onaylanacak sepet yok"
        description="Katalogdan mevcut ürünleri seçerek yeni sipariş oluşturabilirsiniz."
        actionLabel="Kataloğa dön"
        onAction={() => navigate('/')}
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
          Siparişinizi Kontrol Edin ve Onaylayın
        </h2>
        <p className="mt-3 max-w-2xl text-sm font-medium leading-6 text-neutral-600">
          Bu sayfada ürün miktarlarını son kez düzenleyebilir, ardından siparişinizi
          tamamlayabilirsiniz. Gönderilen siparişlerinizin durumunu 'Siparişler'
          sekmesinden takip edebilirsiniz.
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
          onClick={handleCheckout}
          className="mt-6 h-12 w-full rounded-md bg-emerald-700 text-sm font-black text-white transition hover:bg-emerald-800"
        >
          {editingOrderId ? 'Revizyonu kaydet' : 'Sepeti onayla'}
        </button>
        <button
          onClick={() => navigate(editingOrderId ? '/orders' : '/')}
          className="mt-2 h-11 w-full rounded-md border border-neutral-300 text-sm font-black text-neutral-700 transition hover:bg-neutral-100"
        >
          {editingOrderId ? 'Revizyonu bırak' : 'Kataloğa dön'}
        </button>
      </aside>
    </section>
  );
}
