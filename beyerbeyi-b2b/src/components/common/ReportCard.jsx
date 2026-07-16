import React from 'react';

export default function ReportCard({ title, value }) {
  return (
    <div className="relative overflow-hidden rounded-3xl border border-white/60 bg-white/70 backdrop-blur-xl p-6 shadow-soft group hover:shadow-lg transition-all duration-300">
      <div className="absolute -right-6 -top-6 w-24 h-24 bg-brand-500/5 rounded-full blur-2xl group-hover:bg-brand-500/10 transition-colors"></div>
      <p className="text-sm font-bold text-neutral-500 relative z-10">{title}</p>
      <p className="mt-2 text-3xl font-display font-black text-neutral-900 tracking-tight relative z-10">{value}</p>
    </div>
  );
}
