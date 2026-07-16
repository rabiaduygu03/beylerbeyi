import React from 'react';
import { useNavigate } from 'react-router-dom';
import EmptyState from '../components/common/EmptyState';
import OrderItems from '../components/features/OrderItems';
import { formatDate, formatCurrency } from '../utils/formatters';
import { useShop } from '../context/ShopContext';
import { toast } from 'react-hot-toast';

export default function OrdersPage() {
  const { orders, cancelOrder, addToCart } = useShop();
  const navigate = useNavigate();

  const editOrder = (order) => {
    navigate('/checkout', { state: { editingOrderId: order.id } });
  };

  const reorderItems = (order) => {
    order.items.forEach(item => {
      addToCart({ id: item.productId, name: item.name, price: item.price }, item.quantity);
    });
    toast.success('Sipariş ürünleri sepete eklendi');
    navigate('/');
  };

  if (!orders.length) {
    return (
      <EmptyState
        title="Henüz sipariş yok"
        description="İlk siparişinizi oluşturduğunuzda onay, iptal ve revizyon işlemleri burada görünecek."
        actionLabel="Kataloğa git"
        onAction={() => navigate('/')}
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
                Oluşturma: {formatDate(order.createdAt || order.orderDate)} · Güncelleme:{' '}
                {formatDate(order.updatedAt || order.orderDate)}
              </p>
            </div>

            <div className="text-left md:text-right">
              <p className="text-2xl font-black">{formatCurrency(order.total || order.totalAmount || 0)}</p>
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
              onClick={() => reorderItems(order)}
              className="h-10 flex items-center justify-center gap-2 rounded-md bg-blue-600 px-4 text-sm font-black text-white transition hover:bg-blue-700 shadow-sm"
            >
              <span>🔄</span> Aynısını Sipariş Ver
            </button>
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
