import React from 'react';

export default function Metric({ iconSvg, title, value }) {
  return (
    <div className="rounded-xl bg-white/80 ring-1 ring-neutral-200 p-3.5 sm:p-4 shadow-sm backdrop-blur transition-all duration-300 hover:shadow-md min-w-0">
      <div className="flex items-center gap-3">
        <div className="grid h-10 w-10 shrink-0 place-items-center rounded-md bg-[#fff7f2] ring-1 ring-amber-100">
          {iconSvg}
        </div>
        <div className="min-w-0 flex-1">
          <p className="text-[10px] sm:text-xs font-bold uppercase tracking-[0.18em] sm:tracking-[0.18em] text-neutral-500 whitespace-normal leading-tight">
            {title}
          </p>
          <p className="mt-1 text-base sm:text-lg md:text-xl lg:text-2xl font-black text-neutral-900 leading-tight">
            {value}
          </p>
        </div>
      </div>
    </div>
  );
}
