import React from 'react';
import BrandMark from '../components/common/BrandMark';

export default function AdminLayout({ activeTab, setActiveTab, onExit, onLogout, children }) {
  const tabs = [
    { id: 'overview', icon: '📊', label: 'Genel Bakış' },
    { id: 'orders', icon: '📦', label: 'Sipariş Yönetimi' },
    { id: 'products', icon: '🛒', label: 'Ürün Yönetimi' },
    { id: 'damage-reports', icon: '⚠️', label: 'Hasar Bildirimleri' },
    { id: 'users', icon: '👥', label: 'Bayi Yönetimi' },
  ];

  return (
    <div className="flex h-screen w-full bg-neutral-50 font-sans text-neutral-900 overflow-hidden">
      {/* Sidebar */}
      <aside className="w-72 flex-shrink-0 bg-neutral-900 text-white flex flex-col h-full shadow-2xl z-10 relative">
        <div className="absolute inset-0 bg-gradient-to-b from-brand-900/20 to-transparent pointer-events-none"></div>
        <div className="flex items-center gap-3 p-8 border-b border-white/10 relative z-10">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-brand-500 to-brand-700 font-display font-black text-white shadow-glow">
              BP
            </div>
            <span className="text-xl font-display font-black tracking-tight text-white">Beylerbeyi<span className="text-brand-500 text-opacity-100">.</span></span>
          </div>
        </div>

        <nav className="flex-1 space-y-2 p-5 overflow-y-auto relative z-10">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`w-full flex items-center gap-4 rounded-xl px-4 py-3.5 text-sm font-bold transition-all ${
                activeTab === tab.id
                  ? 'bg-brand-600 text-white shadow-glow scale-[1.02]'
                  : 'text-neutral-400 hover:bg-white/5 hover:text-white'
              }`}
            >
              <span className="text-xl">{tab.icon}</span>
              {tab.label}
            </button>
          ))}
        </nav>

        <div className="p-5 border-t border-white/10 space-y-3 relative z-10">
          <button
            onClick={onExit}
            className="w-full flex items-center justify-center gap-2 rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-sm font-bold text-neutral-300 transition-all hover:bg-white/10 hover:text-white"
          >
            🏪 Mağazaya Dön
          </button>
          <button
            onClick={onLogout}
            className="w-full flex items-center justify-center gap-2 rounded-xl bg-red-500/10 px-4 py-3 text-sm font-bold text-red-400 transition-all hover:bg-red-500/20 hover:text-red-300"
          >
            🚪 Çıkış Yap
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 flex flex-col h-full overflow-hidden bg-neutral-50/50 relative">
        <div className="absolute inset-0 pointer-events-none opacity-[0.03] bg-[radial-gradient(circle_at_center,rgba(0,0,0,1)_0,transparent_100%)]"></div>
        {/* Top Header */}
        <header className="h-20 flex-shrink-0 bg-white/80 backdrop-blur-xl border-b border-neutral-200/60 flex items-center justify-between px-10 shadow-sm relative z-10">
          <h1 className="text-2xl font-display font-black text-neutral-900 tracking-tight">
            {tabs.find(t => t.id === activeTab)?.label}
          </h1>
          <div className="flex items-center gap-4">
             <div className="flex items-center gap-2">
               <span className="relative flex h-3 w-3">
                 <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                 <span className="relative inline-flex rounded-full h-3 w-3 bg-emerald-500"></span>
               </span>
               <span className="text-xs font-bold text-neutral-500 uppercase tracking-wider">Sistem Aktif</span>
             </div>
          </div>
        </header>

        {/* Scrollable Content */}
        <div className="flex-1 p-8 lg:p-10 overflow-y-auto relative z-10 scrollbar-hide">
          <div className="max-w-[1600px] mx-auto h-full">
            {children}
          </div>
        </div>
      </main>
    </div>
  );
}
