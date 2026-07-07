import React from 'react';

export default function EmptyState({ actionLabel, description, onAction, title }) {
  return (
    <div className="rounded-2xl border border-dashed border-neutral-300 p-8 text-center sm:p-12">
      <div className="mx-auto flex h-12 w-12 items-center justify-between rounded-full bg-red-50 text-red-600">
        <svg
          xmlns="http://www.w3.org/2000/svg"
          fill="none"
          viewBox="0 0 24 24"
          strokeWidth={2}
          stroke="currentColor"
          className="mx-auto h-6 w-6"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M2.25 3h1.386c.51 0 .955.343 1.087.835l.383 1.437M7.5 14.25a3 3 0 00-3 3h15.75m-12.75-3h11.218c1.121-2.3 2.1-4.684 2.924-7.138a60.114 60.114 0 00-16.536-1.84M7.5 14.25L5.106 5.272M6 20.25a.75.75 0 11-1.5 0 .75.75 0 011.5 0zm12.75 0a.75.75 0 11-1.5 0 .75.75 0 011.5 0z"
          />
        </svg>
      </div>
      <h3 className="mt-4 text-base font-black text-neutral-900">{title}</h3>
      <p className="mt-2 text-sm text-neutral-500">{description}</p>
      {onAction && actionLabel && (
        <div className="mt-6">
          <button
            onClick={onAction}
            className="h-10 rounded-md bg-[#111111] px-4 text-sm font-bold text-white transition hover:bg-red-600"
          >
            {actionLabel}
          </button>
        </div>
      )}
    </div>
  );
}
