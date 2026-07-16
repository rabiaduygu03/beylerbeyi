import React, { useMemo, useState } from 'react';

const defaultSlides = [
  {
    id: 'camp1',
    title: 'Yeni Sezon İndirimleri',
    subtitle: 'Toptan alımlarda %20 net iskonto avantajı.',
    image:
      'https://images.deliveryhero.io/image/fd-tr/LH/qgfy-listing.jpg?width=900&height=675&quality=75',
  },
  {
    id: 'camp2',
    title: 'Beylerbeyi Lojistik',
    subtitle: 'Tüm Türkiye geneline aynı gün soğuk zincir sevkiyatı.',
    image:
      'https://images.deliveryhero.io/image/fd-tr/LH/qgfy-hero.jpg?width=900&height=675&quality=75',
  },
  {
    id: 'camp3',
    title: 'Bayilere Özel Destek',
    subtitle: 'Tanıtım materyalleri ve ücretsiz numune talebi.',
    image:
      'https://images.deliveryhero.io/image/fd-tr/Products/3641934.jpg?width=900&height=675&quality=75',
  },
];

function clampIndex(i, len) {
  if (len <= 0) return 0;
  return (i + len) % len;
}

const fallbackImage =
  'https://images.deliveryhero.io/image/fd-tr/LH/qgfy-listing.jpg?width=900&height=675&quality=75';

export default function B2BCampaignSlider({
  slides = defaultSlides,
}) {
  const slidesMemo = useMemo(() => slides, [slides]);
  const [index, setIndex] = useState(0);
  const [selectedCampaign, setSelectedCampaign] = useState(null);

  const goPrev = () => setIndex((i) => clampIndex(i - 1, slidesMemo.length));
  const goNext = () => setIndex((i) => clampIndex(i + 1, slidesMemo.length));

  return (
    <section id="campaigns" className="mx-auto max-w-7xl px-4">
      <div className="relative overflow-hidden rounded-2xl border border-neutral-200 bg-white shadow-sm">
        <div className="flex items-stretch">
          <div className="hidden w-0 md:flex md:w-[260px] md:flex-col md:justify-center relative px-5 py-4">
            <div className="absolute inset-0 bg-[linear-gradient(90deg,rgba(255,237,213,0.90)_0%,rgba(255,247,242,0.65)_55%,rgba(255,255,255,0)_100%)]" />
            <div className="relative">
              <p className="text-xs font-bold uppercase tracking-[0.2em] text-red-600">
                Ayrıcalıklı Dünya
              </p>
              <h3 className="mt-2 text-lg font-black text-[#111111]">
                Bayi Paneli
              </h3>
              <p className="mt-1 text-sm font-medium text-neutral-600">
                En güncel fırsatlar, toptan fiyat avantajları ve duyurular.
              </p>
            </div>
          </div>

          <div className="relative flex-1">
            {slidesMemo.map((s, i) => (
              <div
                key={s.id}
                className={
                  i === index
                    ? 'block'
                    : 'hidden'
                }
              >
                <div 
                  className="relative aspect-[16/7] bg-neutral-100 md:aspect-[16/5] cursor-pointer group"
                  onClick={() => setSelectedCampaign(s)}
                >
                  <img
                    src={s.image}
                    alt={s.title}
                    className="h-full w-full object-cover"
                    onError={(e) => {
                      // Görsel yüklenmezse otomatik fallback
                      e.currentTarget.onerror = null;
                      e.currentTarget.src = fallbackImage;
                    }}
                  />
                  <div className="absolute inset-0 bg-[linear-gradient(90deg,rgba(17,17,17,0.9),rgba(17,17,17,0.35))]" />
                  <div className="absolute left-4 top-1/2 w-[90%] -translate-y-1/2 md:left-8 md:w-[70%]">
                    <p className="text-xs font-bold uppercase tracking-[0.2em] text-red-200">
                      Kampanya
                    </p>
                    <h4 className="mt-2 text-xl font-black text-white md:text-2xl">
                      {s.title}
                    </h4>
                    <p className="mt-1 text-sm font-medium text-white/85">
                      {s.subtitle}
                    </p>
                  </div>
                </div>
              </div>
            ))}

            <div className="absolute inset-y-0 left-2 flex items-center md:left-4">
              <button
                type="button"
                onClick={goPrev}
                className="h-10 w-10 rounded-full bg-white/90 text-[#111111] shadow-sm transition hover:bg-white"
                aria-label="Önceki"
              >
                ‹
              </button>
            </div>
            <div className="absolute inset-y-0 right-2 flex items-center md:right-4">
              <button
                type="button"
                onClick={goNext}
                className="h-10 w-10 rounded-full bg-white/90 text-[#111111] shadow-sm transition hover:bg-white"
                aria-label="Sonraki"
              >
                ›
              </button>
            </div>
          </div>
        </div>

        <div className="flex items-center justify-center gap-2 px-4 py-3">
          {slidesMemo.map((s, i) => (
            <button
              key={s.id}
              type="button"
              onClick={() => setIndex(i)}
              className={
                i === index
                  ? 'h-2.5 w-7 rounded-full bg-red-600'
                  : 'h-2.5 w-2.5 rounded-full bg-neutral-200 hover:bg-neutral-300'
              }
              aria-label={`${s.title} için geç`}
            />
          ))}
        </div>
      </div>

      {/* Campaign Details Modal */}
      {selectedCampaign && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center px-4">
          <div
            className="absolute inset-0 bg-black/50 backdrop-blur-sm"
            onClick={() => setSelectedCampaign(null)}
          />
          <div className="relative w-full max-w-lg overflow-hidden rounded-2xl bg-white shadow-2xl">
            <div className="relative h-48 w-full bg-neutral-200">
              <img
                src={selectedCampaign.image}
                alt={selectedCampaign.title}
                className="h-full w-full object-cover"
                onError={(e) => {
                  e.currentTarget.onerror = null;
                  e.currentTarget.src = fallbackImage;
                }}
              />
              <button
                type="button"
                onClick={() => setSelectedCampaign(null)}
                className="absolute right-4 top-4 flex h-8 w-8 items-center justify-center rounded-full bg-black/50 text-white hover:bg-black/80 transition"
              >
                ✕
              </button>
            </div>
            <div className="p-6">
              <span className="text-xs font-bold uppercase tracking-[0.2em] text-red-600">
                Kampanya Detayı
              </span>
              <h3 className="mt-2 text-2xl font-black text-[#111111]">
                {selectedCampaign.title}
              </h3>
              <p className="mt-3 text-sm font-medium leading-relaxed text-neutral-600">
                {selectedCampaign.subtitle} kapsamında geçerli fırsat detayları burada yer almaktadır. 
                Bu indirim/avantaj stoklarla sınırlıdır. Kampanyadan faydalanmak için siparişinizi 
                oluştururken ürünleri sepetinize ekleyerek doğrudan toptan alım yapabilirsiniz.
              </p>
              <div className="mt-6 flex justify-end">
                <button
                  type="button"
                  onClick={() => setSelectedCampaign(null)}
                  className="rounded-md bg-red-600 px-6 py-2.5 text-sm font-bold text-white transition hover:bg-red-700"
                >
                  Anladım, Kapat
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}

