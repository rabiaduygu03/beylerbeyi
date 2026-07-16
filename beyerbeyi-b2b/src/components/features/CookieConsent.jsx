import React, { useState, useEffect } from 'react';

export default function CookieConsent() {
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    const hasConsented = localStorage.getItem('cookieConsent');
    if (!hasConsented) {
      setIsVisible(true);
    }
  }, []);

  const handleAccept = () => {
    localStorage.setItem('cookieConsent', 'true');
    setIsVisible(false);
  };

  if (!isVisible) return null;

  return (
    <div className="fixed bottom-0 left-0 right-0 z-50 border-t border-neutral-200 bg-white p-4 shadow-[0_-4px_6px_-1px_rgba(0,0,0,0.1)] sm:p-6">
      <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 sm:flex-row">
        <div className="text-sm font-medium text-neutral-600">
          <p>
            🍪 Sizlere daha iyi hizmet verebilmek, kullanıcı deneyimini iyileştirmek ve site performansını analiz etmek için <strong>çerezler (cookies)</strong> kullanıyoruz. 
            Sitemizi kullanmaya devam ederek çerez kullanım politakamızı kabul etmiş sayılırsınız.
          </p>
        </div>
        <button
          onClick={handleAccept}
          className="whitespace-nowrap rounded-lg bg-red-600 px-6 py-2.5 text-sm font-black text-white transition hover:bg-red-700 shadow-md active:bg-red-800"
        >
          Kabul Ediyorum
        </button>
      </div>
    </div>
  );
}
