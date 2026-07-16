import React from 'react';
import { restaurantImages } from '../../constants/images';

export default function BrandMark({ compact = false, onClick }) {
  return (
    <div 
      onClick={onClick} 
      className="flex items-center gap-3 cursor-pointer select-none"
    >
      <div className="grid h-12 w-12 place-items-center rounded-full border border-neutral-200 bg-white shadow-sm">
        <img
          src={restaurantImages.logo}
          alt="Beylerbeyi amblemi"
          className="h-10 w-10 rounded-full object-cover"
          onError={(e) => {
            e.currentTarget.onerror = null;
            e.currentTarget.src = restaurantImages.fallbackProduct;
          }}
        />
      </div>
      {!compact && (
        <div>
          <p className="text-xl font-black leading-5 text-inherit">Beylerbeyi Profiterol</p>
        </div>
      )}
    </div>
  );
}
