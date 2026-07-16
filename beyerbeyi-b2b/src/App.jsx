import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';

import { AuthProvider, useAuth } from './context/AuthContext';
import { ShopProvider } from './context/ShopContext';

import MainLayout from './layouts/MainLayout';
import AdminLayout from './layouts/AdminLayout';

import LoginPage from './pages/LoginPage';
import CatalogPage from './pages/CatalogPage';
import CariDashboardPage from './pages/CariDashboardPage';
import OrdersPage from './pages/OrdersPage';
import CheckoutPage from './pages/CheckoutPage';
import DamageReportPage from './pages/DamageReportPage';
import MyAccount from './pages/MyAccount';
import AdminPage from './pages/AdminPage';

const ProtectedRoute = ({ children, requireAdmin }) => {
  const { token, isAdmin, loading } = useAuth();
  if (loading) return <div>Yükleniyor...</div>;
  if (!token) return <Navigate to="/login" replace />;
  if (requireAdmin && !isAdmin) return <Navigate to="/" replace />;
  return children;
};

export default function App() {
  return (
    <AuthProvider>
      <ShopProvider>
        <BrowserRouter>
          <Toaster
            position="top-right"
            toastOptions={{
              className: 'font-sans text-sm font-medium',
              style: {
                background: '#111111',
                color: '#fff',
                borderRadius: '12px',
                padding: '16px',
              },
            }}
          />
          <Routes>
            <Route path="/login" element={<LoginPage />} />
            
            <Route path="/" element={<ProtectedRoute><MainLayout /></ProtectedRoute>}>
              <Route index element={<CatalogPage />} />
              <Route path="cari" element={<CariDashboardPage />} />
              <Route path="orders" element={<OrdersPage />} />
              <Route path="checkout" element={<CheckoutPage />} />
              <Route path="damage-report" element={<DamageReportPage />} />
              <Route path="my-account" element={<MyAccount />} />
            </Route>

            <Route 
              path="/admin" 
              element={
                <ProtectedRoute requireAdmin>
                  <AdminPage />
                </ProtectedRoute>
              } 
            />
            
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </BrowserRouter>
      </ShopProvider>
    </AuthProvider>
  );
}
