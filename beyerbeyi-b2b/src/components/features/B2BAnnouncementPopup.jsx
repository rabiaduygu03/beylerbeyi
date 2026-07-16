import React, { useEffect, useMemo, useState } from 'react';

const POPUP_SEEN_KEY = 'beylerbeyi-b2b-announcement-seen-v1';

const defaultCampaigns = [
  {
    id: 'welcome',
    title: 'Beylerbeyi Ailesine Hoş Geldiniz!',
    subtitle: 'Bayi panelinde en güncel kampanyaları ve duyuruları kaçırmayın.',
    ctaLabel: 'Kampanyaları Gör',
    // Slider’a yönlendirme için anchor.
    ctaHref: '#campaigns',
  },
  {
    id: 'discount',
    title: 'Bayiye Özel İndirim Fırsatı',
    subtitle: 'Stoklarınızı hızlı tüketin, kampanya koşulları sınırlıdır.',
    ctaLabel: 'Teklifleri İncele',
    ctaHref: '#campaigns',
  },
];

export default function B2BAnnouncementPopup({ variant = 'auto' }) {
  const campaigns = useMemo(() => defaultCampaigns, []);

  const [open, setOpen] = useState(false);
  const [campaignId, setCampaignId] = useState(campaigns[0]?.id ?? 'welcome');

  useEffect(() => {
    const seen = localStorage.getItem(POPUP_SEEN_KEY) === '1';
    if (seen) return;

    // Basit bir seçim: auto modunda ilk kampanyayı göster.
    // İleride istersen rastgele/rotasyon da eklenir.
    const chosen =
      variant === 'welcome' ? 'welcome' : (campaigns[0]?.id ?? 'welcome');

    setCampaignId(chosen);
    setOpen(true);
  }, [campaigns, variant]);

  const campaign = campaigns.find((c) => c.id === campaignId) ?? campaigns[0];

  const close = () => {
    setOpen(false);
    localStorage.setItem(POPUP_SEEN_KEY, '1');
  };

  if (!open || !campaign) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center px-4">
      <div
        className="absolute inset-0 bg-black/40 backdrop-blur-sm"
        onClick={close}
      />

      <div className="relative w-full max-w-md overflow-hidden rounded-2xl border border-neutral-200 bg-white shadow-[0_30px_80px_rgba(0,0,0,0.25)]">
        <div className="bg-[#111111] px-5 py-4">
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-red-200">
            Bayi duyurusu
          </p>
          <h3 className="mt-2 text-lg font-black text-white">
            {campaign.title}
          </h3>
        </div>

        <div className="px-5 py-4">
          <p className="text-sm font-medium text-neutral-700">
            {campaign.subtitle}
          </p>

          <div className="mt-5 flex items-center gap-2">
            <a
              href={campaign.ctaHref}
              onClick={close}
              className="inline-flex h-11 flex-1 items-center justify-center rounded-md bg-red-600 px-4 text-sm font-black text-white transition hover:bg-red-700"
            >
              {campaign.ctaLabel}
            </a>
            <button
              type="button"
              onClick={close}
              className="inline-flex h-11 w-11 items-center justify-center rounded-md border border-neutral-300 text-sm font-black text-neutral-700 transition hover:bg-neutral-100"
              aria-label="Kapat"
            >
              ✕
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

