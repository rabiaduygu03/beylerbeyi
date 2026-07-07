import React, { useState } from 'react';
import { toast } from 'react-hot-toast';
import { formatDate, formatCurrency } from '../utils/formatters';

export default function CariDashboardPage({ remainingBalance, confirmedRevenue, orders }) {
  const creditLimit = 15450;
  const [balanceTab, setBalanceTab] = useState('eft');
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

  const dummyPayments = [
    { id: 'PAY-001', date: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString(), description: 'Banka Havalesi', amount: 3500, type: 'payment' },
    { id: 'PAY-002', date: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000).toISOString(), description: 'EFT - Kısmi Ödeme', amount: 2000, type: 'payment' }
  ];

  const orderTransactions = orders.filter(o => o.status !== 'İptal edildi').map(o => ({
    id: o.id,
    date: o.createdAt,
    description: `Toptan Sipariş (${o.quantity} Koli)`,
    amount: o.total,
    type: 'order'
  }));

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
