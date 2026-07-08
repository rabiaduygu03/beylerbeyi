import React from 'react';
import BrandMark from './BrandMark';
import { restaurantImages } from '../constants/images';

export default function LoginPage({
  username,
  setUsername,
  password,
  setPassword,
  handleLogin,
  isLoading,
  errorMessage,
}) {
  return (
    <main className="min-h-screen bg-[#111111] text-white">
      <section className="grid min-h-screen lg:grid-cols-2">
        {/* Sol Branding Bölümü */}
        <div className="relative hidden items-center justify-center bg-neutral-900 p-10 text-white lg:flex">
          <img
            src={restaurantImages.hero}
            alt="Tatlı sunumu"
            className="absolute inset-0 h-full w-full object-cover opacity-80"
          />
          <div className="absolute inset-0 bg-[linear-gradient(90deg,rgba(17,17,17,0.95),rgba(17,17,17,0.6))]" />
          <div className="relative max-w-xl">
            <div className="mb-7 inline-flex rounded-full bg-white/95 p-3 text-[#111111] shadow-lg">
              <BrandMark />
            </div>
            <p className="mb-3 text-sm font-semibold uppercase tracking-[0.24em] text-red-200">
              Beylerbeyi Profiterol
            </p>

            <h1 className="text-4xl font-black leading-tight sm:text-5xl">
              Tatlı siparişlerini hızlı, temiz ve düzenli yönet.
            </h1>
            <p className="mt-4 max-w-lg text-base leading-7 text-white/85">
              Ürünleri keşfet, sepete ekle, siparişi onayla ve satış raporlarını
              tek ekranda takip et.
            </p>
          </div>
        </div>

        {/* Sağ Form Bölümü */}
        <div className="flex items-center justify-center px-5 py-10">
          <form
            onSubmit={handleLogin}
            className="w-full max-w-[420px] rounded-2xl border border-neutral-200 bg-white p-7 shadow-[0_20px_50px_rgba(0,0,0,0.08)]"
          >
            <div className="mb-7">
              <p className="text-sm font-semibold text-red-600">Güvenli giriş</p>
              <h2 className="mt-2 text-2xl font-black text-[#111111]">
                Müşteri ve yönetim paneli
              </h2>
            </div>

            <label className="mb-4 block">
              <span className="mb-2 block text-sm font-semibold text-neutral-700">
                Kullanıcı adı
              </span>
              <input
                type="text"
                required
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                className="h-12 w-full rounded-md border border-neutral-300 px-4 text-sm text-[#111111] outline-none transition focus:border-red-600 focus:ring-4 focus:ring-red-100"
                placeholder="rabia"
              />
            </label>

            <label className="mb-5 block">
              <span className="mb-2 block text-sm font-semibold text-neutral-700">
                Şifre
              </span>
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="h-12 w-full rounded-md border border-neutral-300 px-4 text-sm text-[#111111] outline-none transition focus:border-red-600 focus:ring-4 focus:ring-red-100"
                placeholder="123456"
              />
            </label>

            {errorMessage && (
              <p className="mb-4 rounded-md bg-red-50 px-3 py-2 text-sm font-medium text-red-700">
                {errorMessage}
              </p>
            )}

            <button
              type="submit"
              disabled={isLoading}
              className="h-12 w-full rounded-md bg-red-600 text-sm font-bold text-white transition hover:bg-red-700 disabled:cursor-not-allowed disabled:bg-neutral-400"
            >
              {isLoading ? 'Kontrol ediliyor' : 'Giriş yap'}
            </button>
          </form>
        </div>
      </section>
    </main>
  );
}
