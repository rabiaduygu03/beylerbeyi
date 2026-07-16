import React from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import BrandMark from '../components/common/BrandMark';

export default function Navbar({ isAdmin, handleLogout }) {
  const navigate = useNavigate();
  const location = useLocation();
  const activePath = location.pathname;

  return (
    <header className="sticky top-0 z-30 border-b border-neutral-200 bg-white/95 px-4 py-3 backdrop-blur">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3">
        <div
          onClick={() => navigate('/')}
          className="cursor-pointer select-none hover:opacity-80 active:opacity-70 transition-opacity"
        >
          <BrandMark onClick={() => navigate('/')} />
        </div>

        <nav className="flex flex-wrap items-center gap-2">
          {[
            ['/', 'Katalog'],
            ['/cari', 'Cüzdanım'],
            ['/orders', 'Siparişler'],
            ['/damage-report', 'Hasar Bildirimi'],
            ['/my-account', 'Hesabım'],
            ['/admin', 'Yönetim'],
          ].map(([path, label]) => {
            if (path === '/admin' && !isAdmin) return null;

            return (
              <button
                key={path}
                onClick={() => navigate(path)}
                className={`h-10 rounded-md px-4 text-sm font-bold transition ${
                  activePath === path
                    ? 'bg-neutral-950 text-white'
                    : 'border border-neutral-300 bg-white text-neutral-700 hover:bg-neutral-100'
                }`}
              >
                {label}
              </button>
            );
          })}
          <button
            onClick={handleLogout}
            className="h-10 rounded-md border border-neutral-300 px-4 text-sm font-bold text-neutral-700 transition hover:bg-neutral-100"
          >
            Çıkış
          </button>
        </nav>
      </div>
    </header>
  );
}
