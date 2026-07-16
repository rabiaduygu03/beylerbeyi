import React, { useState } from 'react';
import { formatCurrency } from '../../utils/formatters';

export default function OrderItems({ changeQuantity, editable = false, items, removeItem }) {
  if (!items.length) {
    return (
      <div className="rounded-md bg-neutral-50 p-5 text-sm font-medium text-neutral-500">
        Henüz ürün eklenmedi.
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {items.map((item) => (
        <div key={item.id} className="rounded-md border border-neutral-200 p-3">
          <div className="flex justify-between gap-3">
            <div>
              <p className="font-black leading-5">{item.name}</p>
              <p className="mt-1 text-sm font-semibold text-neutral-500">
                {formatCurrency(item.price)} / kutu
              </p>
            </div>
            <p className="font-black">
              {formatCurrency(item.price * item.quantity)}
            </p>
          </div>

          <div className="mt-3 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-2">
              {editable ? (
                <div className="flex h-9 items-center rounded-md border border-neutral-300">
                  <button
                    onClick={() => changeQuantity(item.id, -1)}
                    className="h-9 w-9 text-lg font-black text-neutral-700 hover:bg-neutral-100"
                    aria-label={`${item.name} miktar azalt`}
                  >
                    -
                  </button>
                  <span className="w-10 text-center text-sm font-black">
                    {item.quantity}
                  </span>
                  <button
                    onClick={() => changeQuantity(item.id, 1)}
                    className="h-9 w-9 text-lg font-black text-neutral-700 hover:bg-neutral-100"
                    aria-label={`${item.name} miktar artır`}
                  >
                    +
                  </button>
                </div>
              ) : (
                <span className="text-sm font-semibold text-neutral-500">
                  {item.quantity} kutu
                </span>
              )}
              {editable && removeItem && (
                <button
                  type="button"
                  onClick={() => removeItem(item.id)}
                  className="inline-flex h-9 items-center rounded-md border border-red-200 bg-red-50 px-3 text-xs font-bold text-red-700 transition hover:bg-red-100"
                >
                  X
                </button>
              )}
            </div>
            <span className="text-sm font-semibold text-neutral-500">
              {item.category}
            </span>
          </div>
        </div>
      ))}
    </div>
  );
}
