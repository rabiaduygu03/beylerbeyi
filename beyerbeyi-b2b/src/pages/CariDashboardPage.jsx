import React, { useState } from 'react';
import { toast } from 'react-hot-toast';
import { formatDate, formatCurrency } from '../utils/formatters';
import { useShop } from '../context/ShopContext';

export default function CariDashboardPage() {
  const { orders } = useShop();

  const activeOrders = orders.filter((order) => order.status !== 'İptal edildi');
  const confirmedRevenue = activeOrders.reduce((total, order) => total + (order.totalAmount || order.total || 0), 0);
  
  const [balanceTab, setBalanceTab] = useState('card');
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
    amount: '',
  });
  const [localPayments, setLocalPayments] = useState([]);

  // Calculate real wallet balance
  const totalDeposits = localPayments.reduce((acc, p) => acc + p.amount, 0);
  const currentWalletBalance = totalDeposits - confirmedRevenue;

  const handleBalanceSubmit = (e) => {
    e.preventDefault();

    const newPayment = {
      id: `PAY-${Math.floor(Math.random() * 10000)}`,
      date: new Date().toISOString(),
      amount: balanceTab === 'eft' ? Number(eftForm.amount) : Number(cardForm.amount),
      type: 'payment',
      description: balanceTab === 'eft' ? 'Havale / EFT ile Bakiye Yükleme' : 'Kredi Kartı ile Bakiye Yükleme'
    };

    if (balanceTab === 'eft') {
      toast.success('Bakiye yükleme talebiniz alınmıştır.');
      setEftForm({
        senderName: '', bank: 'Isbankası', amount: '', description: '', receiptFile: null,
      });
    } else {
      toast.success('Bakiye cüzdanınıza başarıyla yüklendi.');
      setCardForm({ cardHolder: '', cardNumber: '', exp: '', cvv: '', amount: '' });
    }
    
    setLocalPayments(prev => [newPayment, ...prev]);
    setIsPaymentFormOpen(false);
  };

  const orderTransactions = orders.filter(o => o.status !== 'İptal edildi').map(o => ({
    id: o.orderNumber || o.id,
    date: o.orderDate || o.createdAt,
    description: `Toptan Sipariş Ödemesi (${o.quantity} Koli)`,
    amount: o.totalAmount || o.total,
    type: 'order'
  }));

  const transactions = [...localPayments, ...orderTransactions].sort((a, b) => new Date(b.date) - new Date(a.date));

  return (
    <div className="space-y-8 max-w-5xl mx-auto pb-20">
      {/* Cüzdan Kartı ve Hızlı Aksiyonlar */}
      <div className="grid md:grid-cols-3 gap-6">
        
        {/* Dijital Cüzdan Kartı (Premium Tasarım) */}
        <div className="md:col-span-2 relative overflow-hidden rounded-[2rem] bg-gradient-to-br from-indigo-900 via-purple-900 to-indigo-800 p-8 shadow-2xl text-white flex flex-col justify-between min-h-[240px] ring-1 ring-white/10">
          {/* Soyut Arkaplan Şekilleri */}
          <div className="absolute top-0 right-0 w-64 h-64 bg-white opacity-5 rounded-full blur-3xl -translate-y-1/2 translate-x-1/3"></div>
          <div className="absolute bottom-0 left-0 w-48 h-48 bg-emerald-400 opacity-10 rounded-full blur-2xl translate-y-1/3 -translate-x-1/4"></div>
          
          <div className="absolute top-8 right-8 opacity-20">
            <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
              <rect x="2" y="5" width="20" height="14" rx="2" ry="2"></rect>
              <line x1="2" y1="10" x2="22" y2="10"></line>
            </svg>
          </div>
          
          <div className="relative z-10">
            <h2 className="text-sm font-bold tracking-widest text-indigo-200 mb-2 font-display">BEYLERBEYİ CÜZDAN</h2>
            <div className="flex items-baseline gap-2 mt-2">
              <span className={`text-6xl font-black tracking-tighter font-display ${currentWalletBalance < 0 ? 'text-red-400' : 'text-white'}`}>
                {formatCurrency(currentWalletBalance)}
              </span>
            </div>
            {currentWalletBalance < 0 && (
              <p className="text-xs text-red-300 mt-2 bg-red-900/30 inline-block px-3 py-1 rounded-full border border-red-500/20">Açık Hesap (Eksi Bakiye)</p>
            )}
          </div>

          <div className="relative z-10 flex items-center justify-between mt-8 pt-6 border-t border-white/10">
            <div className="flex items-center gap-2">
              <div className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-pulse shadow-[0_0_10px_rgba(52,211,153,0.8)]"></div>
              <span className="text-xs font-bold text-emerald-300 uppercase tracking-wider">Aktif</span>
            </div>
            <p className="text-xs text-indigo-200 font-bold tracking-widest uppercase">Güvenli Ödeme</p>
          </div>
        </div>

        {/* Aksiyon Butonları (Modern Yuvarlak Hatlı) */}
        <div className="md:col-span-1 flex flex-col gap-4">
          <button
            onClick={() => setIsPaymentFormOpen(!isPaymentFormOpen)}
            className="flex-1 rounded-[2rem] bg-emerald-500 hover:bg-emerald-400 transition-all duration-300 p-6 flex flex-col items-center justify-center text-white shadow-xl hover:-translate-y-1 group border border-emerald-400/50"
          >
            <div className="w-14 h-14 rounded-full bg-white/20 flex items-center justify-center mb-3 group-hover:scale-110 transition-transform duration-300 shadow-inner">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><line x1="12" y1="5" x2="12" y2="19"></line><line x1="5" y1="12" x2="19" y2="12"></line></svg>
            </div>
            <span className="font-black text-lg font-display tracking-wide">Bakiye Yükle</span>
          </button>
          
          <button
            onClick={() => {
              const el = document.getElementById('transactions');
              el?.scrollIntoView({ behavior: 'smooth' });
            }}
            className="h-20 rounded-[2rem] border-2 border-neutral-200 bg-white hover:bg-neutral-50 hover:border-neutral-300 transition-all flex items-center justify-center text-neutral-800 shadow-sm font-bold text-sm tracking-wide uppercase"
          >
            Son İşlemler
          </button>
        </div>
      </div>

      {/* Bakiye Yükleme Formu (Toggle) */}
      {isPaymentFormOpen && (
        <div className="rounded-3xl border border-emerald-100 bg-white shadow-lg overflow-hidden animate-in slide-in-from-top-4 fade-in duration-300">
          <div className="border-b border-neutral-100 px-8 py-5 flex items-center justify-between bg-emerald-50/50">
            <div>
              <h3 className="text-xl font-black text-neutral-900">Cüzdana Para Yükle</h3>
              <p className="text-sm font-medium text-neutral-500">Kredi kartı veya havale ile anında bakiye yükleyin.</p>
            </div>
            <button onClick={() => setIsPaymentFormOpen(false)} className="w-8 h-8 flex items-center justify-center rounded-full bg-neutral-200 hover:bg-neutral-300 text-neutral-600 transition">✕</button>
          </div>

          <div className="p-8">
            <div className="mb-8 flex gap-3 p-1 bg-neutral-100 rounded-xl w-fit">
              <button
                type="button"
                onClick={() => setBalanceTab('card')}
                className={`h-10 rounded-lg px-6 text-sm font-bold transition-all ${
                  balanceTab === 'card'
                    ? 'bg-white text-emerald-700 shadow-sm'
                    : 'text-neutral-500 hover:text-neutral-700'
                }`}
              >
                Kredi Kartı
              </button>
              <button
                type="button"
                onClick={() => setBalanceTab('eft')}
                className={`h-10 rounded-lg px-6 text-sm font-bold transition-all ${
                  balanceTab === 'eft'
                    ? 'bg-white text-emerald-700 shadow-sm'
                    : 'text-neutral-500 hover:text-neutral-700'
                }`}
              >
                Havale / EFT
              </button>
            </div>

            {balanceTab === 'card' && (
              <form onSubmit={handleBalanceSubmit} className="max-w-2xl space-y-6">
                <div>
                  <label className="block text-sm font-bold text-neutral-700 mb-2">Yüklenecek Tutar (TL)</label>
                  <input
                    type="number"
                    min="1"
                    value={cardForm.amount}
                    onChange={(e) => setCardForm(p => ({ ...p, amount: e.target.value }))}
                    className="h-14 w-full text-2xl font-black rounded-xl border border-neutral-300 bg-white px-4 outline-none transition focus:border-emerald-500 focus:ring-4 focus:ring-emerald-100"
                    placeholder="0.00"
                    required
                  />
                </div>

                <div className="grid sm:grid-cols-2 gap-6">
                  <label className="block sm:col-span-2">
                    <span className="block text-sm font-bold text-neutral-700 mb-2">Kart Üzerindeki İsim</span>
                    <input
                      value={cardForm.cardHolder}
                      onChange={(e) => setCardForm(p => ({ ...p, cardHolder: e.target.value }))}
                      className="h-12 w-full rounded-xl border border-neutral-300 bg-white px-4 text-sm font-medium outline-none transition focus:border-emerald-500 focus:ring-4 focus:ring-emerald-100"
                      placeholder="Ad Soyad"
                      required
                    />
                  </label>

                  <label className="block sm:col-span-2">
                    <span className="block text-sm font-bold text-neutral-700 mb-2">Kart Numarası</span>
                    <input
                      inputMode="numeric"
                      value={cardForm.cardNumber}
                      onChange={(e) => setCardForm(p => ({ ...p, cardNumber: e.target.value }))}
                      className="h-12 w-full rounded-xl border border-neutral-300 bg-white px-4 text-sm font-medium outline-none transition focus:border-emerald-500 focus:ring-4 focus:ring-emerald-100 tracking-widest"
                      placeholder="**** **** **** ****"
                      required
                    />
                  </label>

                  <label className="block">
                    <span className="block text-sm font-bold text-neutral-700 mb-2">Son Kullanma (AA/YY)</span>
                    <input
                      value={cardForm.exp}
                      onChange={(e) => setCardForm(p => ({ ...p, exp: e.target.value }))}
                      className="h-12 w-full rounded-xl border border-neutral-300 bg-white px-4 text-sm font-medium outline-none transition focus:border-emerald-500 focus:ring-4 focus:ring-emerald-100"
                      placeholder="MM/YY"
                      required
                    />
                  </label>

                  <label className="block">
                    <span className="block text-sm font-bold text-neutral-700 mb-2">CVV</span>
                    <input
                      inputMode="numeric"
                      value={cardForm.cvv}
                      onChange={(e) => setCardForm(p => ({ ...p, cvv: e.target.value }))}
                      className="h-12 w-full rounded-xl border border-neutral-300 bg-white px-4 text-sm font-medium outline-none transition focus:border-emerald-500 focus:ring-4 focus:ring-emerald-100"
                      placeholder="***"
                      required
                    />
                  </label>
                </div>

                <button type="submit" className="w-full h-14 rounded-xl bg-emerald-600 text-white font-black text-lg hover:bg-emerald-700 transition-colors shadow-md mt-4">
                  Güvenli Ödeme Yap
                </button>
              </form>
            )}

            {balanceTab === 'eft' && (
              <form onSubmit={handleBalanceSubmit} className="max-w-2xl space-y-6">
                <div className="p-4 bg-amber-50 border border-amber-200 rounded-xl mb-6">
                  <p className="text-sm text-amber-800 font-medium">Lütfen bakiye yüklemek istediğiniz tutarı kurumsal IBAN hesabımıza gönderdikten sonra bu formu doldurunuz. Bakiye, onaylandıktan sonra cüzdanınıza yansıyacaktır.</p>
                </div>
                
                <div className="grid sm:grid-cols-2 gap-6">
                  <label className="block">
                    <span className="block text-sm font-bold text-neutral-700 mb-2">Yatırılan Tutar (TL)</span>
                    <input
                      type="number"
                      min="1"
                      value={eftForm.amount}
                      onChange={(e) => setEftForm(p => ({ ...p, amount: e.target.value }))}
                      className="h-12 w-full font-bold rounded-xl border border-neutral-300 bg-white px-4 outline-none transition focus:border-emerald-500 focus:ring-4 focus:ring-emerald-100"
                      placeholder="0"
                      required
                    />
                  </label>
                  <label className="block">
                    <span className="block text-sm font-bold text-neutral-700 mb-2">Gönderilen Banka</span>
                    <select
                      value={eftForm.bank}
                      onChange={(e) => setEftForm(p => ({ ...p, bank: e.target.value }))}
                      className="h-12 w-full rounded-xl border border-neutral-300 bg-white px-4 text-sm font-medium outline-none transition focus:border-emerald-500 focus:ring-4 focus:ring-emerald-100"
                      required
                    >
                      <option>Isbankası</option>
                      <option>Garanti BBVA</option>
                      <option>Akbank</option>
                      <option>Yapı Kredi</option>
                    </select>
                  </label>
                  <label className="block sm:col-span-2">
                    <span className="block text-sm font-bold text-neutral-700 mb-2">Gönderen Adı Soyadı / Unvanı</span>
                    <input
                      value={eftForm.senderName}
                      onChange={(e) => setEftForm(p => ({ ...p, senderName: e.target.value }))}
                      className="h-12 w-full rounded-xl border border-neutral-300 bg-white px-4 text-sm font-medium outline-none transition focus:border-emerald-500 focus:ring-4 focus:ring-emerald-100"
                      required
                    />
                  </label>
                  <label className="block sm:col-span-2">
                    <span className="block text-sm font-bold text-neutral-700 mb-2">Dekont Görseli / PDF</span>
                    <input
                      type="file"
                      accept="image/*,application/pdf"
                      onChange={(e) => setEftForm(p => ({ ...p, receiptFile: e.target.files?.[0] || null }))}
                      className="block w-full text-sm font-medium file:mr-4 file:py-2.5 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-emerald-50 file:text-emerald-700 hover:file:bg-emerald-100 cursor-pointer"
                    />
                  </label>
                </div>

                <button type="submit" className="w-full h-14 rounded-xl bg-neutral-900 text-white font-black text-lg hover:bg-neutral-800 transition-colors shadow-md mt-4">
                  Bildirimi Gönder
                </button>
              </form>
            )}
          </div>
        </div>
      )}

      {/* Cüzdan Hareketleri */}
      <div id="transactions" className="rounded-3xl border border-neutral-200 bg-white shadow-sm overflow-hidden">
        <div className="border-b border-neutral-100 px-8 py-6">
          <h3 className="text-xl font-black text-neutral-900">Cüzdan Hareketleri</h3>
          <p className="mt-1 text-sm text-neutral-500 font-medium">Bakiye yükleme ve sipariş ödeme geçmişiniz.</p>
        </div>
        
        <div className="p-4 sm:p-8">
          {transactions.length === 0 ? (
            <div className="text-center py-12">
              <div className="w-16 h-16 bg-neutral-100 rounded-full flex items-center justify-center mx-auto mb-4 text-2xl">💸</div>
              <p className="text-lg font-bold text-neutral-900">Henüz işlem bulunmuyor</p>
              <p className="text-sm text-neutral-500 mt-1">Cüzdanınıza bakiye yüklediğinizde veya sipariş verdiğinizde burada görünecektir.</p>
            </div>
          ) : (
            <div className="space-y-4">
              {transactions.map(t => (
                <div key={t.id} className="flex items-center justify-between p-4 rounded-2xl hover:bg-neutral-50 transition-colors border border-transparent hover:border-neutral-100">
                  <div className="flex items-center gap-4">
                    <div className={`w-12 h-12 rounded-xl flex items-center justify-center text-xl shadow-sm ${t.type === 'order' ? 'bg-red-50 text-red-500' : 'bg-emerald-50 text-emerald-500'}`}>
                      {t.type === 'order' ? '🛒' : '➕'}
                    </div>
                    <div>
                      <p className="font-bold text-neutral-900">{t.description}</p>
                      <div className="flex items-center gap-2 mt-1 text-xs font-medium text-neutral-500">
                        <span>{formatDate(t.date)}</span>
                        <span>•</span>
                        <span className="uppercase tracking-wider">REF: {t.id}</span>
                      </div>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className={`text-lg font-black ${t.type === 'order' ? 'text-neutral-900' : 'text-emerald-600'}`}>
                      {t.type === 'order' ? '-' : '+'}{formatCurrency(t.amount)}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
