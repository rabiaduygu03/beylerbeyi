import React from 'react';
import { Outlet } from 'react-router-dom';
import Navbar from './Navbar';
import CookieConsent from '../components/features/CookieConsent';
import { useAuth } from '../context/AuthContext';
import { useShop } from '../context/ShopContext';
import B2BAnnouncementPopup from '../components/features/B2BAnnouncementPopup';

export default function MainLayout() {
  const { user, isAdmin, logout } = useAuth();
  const { cartQuantity } = useShop();

  return (
    <div className="min-h-screen bg-[#F8F9FA] text-[#111111] font-sans selection:bg-brand-500 selection:text-white">
      <Navbar
        cartQuantity={cartQuantity}
        isAdmin={isAdmin}
        handleLogout={logout}
      />
      <div className="mx-auto max-w-[1600px] px-4 md:px-8 xl:px-12 py-8">
        <B2BAnnouncementPopup variant="auto" />
        <Outlet />
      </div>
      <CookieConsent />
    </div>
  );
}
