import React from 'react';
import { useAuth } from '../context/AuthContext';

export default function MyAccount() {
  const { user: profile, loading } = useAuth();
  
  if (loading) {
    return (
      <div className="flex h-64 items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <div className="h-12 w-12 animate-spin rounded-full border-4 border-brand-200 border-t-brand-600"></div>
          <p className="text-sm font-medium text-neutral-500">Profiliniz yükleniyor...</p>
        </div>
      </div>
    );
  }

  if (!profile) return null;

  return (
    <div className="max-w-4xl mx-auto pb-20">
      {/* Header */}
      <div className="mb-8">
        <p className="mb-2 text-sm font-black uppercase tracking-widest text-brand-500">
          BAYİ BİLGİLERİ
        </p>
        <h2 className="text-4xl font-display font-black text-neutral-900 tracking-tight">
          Hesabım
        </h2>
      </div>

      <div className="grid md:grid-cols-3 gap-8">
        {/* Sol Taraf: Profil Özeti */}
        <div className="md:col-span-1">
          <div className="bg-white rounded-3xl p-8 border border-neutral-200 shadow-sm text-center relative overflow-hidden">
            <div className="absolute top-0 left-0 w-full h-24 bg-gradient-to-br from-brand-500 to-brand-600"></div>
            
            <div className="relative z-10">
              <div className="w-24 h-24 bg-white rounded-full flex items-center justify-center mx-auto mb-4 shadow-md ring-4 ring-white text-3xl font-display font-black text-brand-600">
                {profile.firstName?.charAt(0)}{profile.lastName?.charAt(0)}
              </div>
              
              <h3 className="text-xl font-bold text-neutral-900 mb-1">
                {profile.firstName} {profile.lastName}
              </h3>
              <p className="text-sm font-medium text-neutral-500 mb-4">
                @{profile.username}
              </p>
              
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-brand-50 text-brand-700 text-xs font-bold uppercase tracking-wide">
                <span className="w-1.5 h-1.5 rounded-full bg-brand-500"></span>
                {profile.role === 'Admin' ? 'Sistem Yöneticisi' : 'Aktif Bayi'}
              </span>
            </div>
          </div>
        </div>

        {/* Sağ Taraf: Detaylar */}
        <div className="md:col-span-2 space-y-6">
          <div className="bg-white rounded-3xl p-8 border border-neutral-200 shadow-sm">
            <h3 className="text-lg font-bold text-neutral-900 mb-6 flex items-center gap-2">
              <span className="text-brand-500">📋</span> İletişim Bilgileri
            </h3>
            
            <div className="grid sm:grid-cols-2 gap-6">
              <div>
                <label className="text-xs font-bold uppercase tracking-wider text-neutral-500 mb-1 block">
                  E-Posta Adresi
                </label>
                <div className="font-semibold text-neutral-900 bg-neutral-50 px-4 py-3 rounded-xl border border-neutral-100">
                  {profile.email}
                </div>
              </div>
              <div>
                <label className="text-xs font-bold uppercase tracking-wider text-neutral-500 mb-1 block">
                  Telefon Numarası
                </label>
                <div className="font-semibold text-neutral-900 bg-neutral-50 px-4 py-3 rounded-xl border border-neutral-100">
                  {profile.phoneNumber || '-'}
                </div>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-3xl p-8 border border-neutral-200 shadow-sm">
            <h3 className="text-lg font-bold text-neutral-900 mb-6 flex items-center gap-2">
              <span className="text-brand-500">🏢</span> Şube Bilgileri
            </h3>
            
            <div>
              <label className="text-xs font-bold uppercase tracking-wider text-neutral-500 mb-1 block">
                Kayıtlı Şube Kodu
              </label>
              <div className="flex items-center gap-3 font-semibold text-neutral-900 bg-neutral-50 px-4 py-3 rounded-xl border border-neutral-100">
                <span className="bg-brand-100 text-brand-700 px-2 py-1 rounded text-sm font-black tracking-wider">
                  {profile.branchCode}
                </span>
                <span className="text-neutral-500 text-sm">Merkez onayı alındı</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
