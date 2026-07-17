import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import OfflinePage from './pages/OfflinePage';

// Layouts
import MainLayout from './layouts/MainLayout';
import AuthLayout from './layouts/AuthLayout';
import AdminLayout from './layouts/AdminLayout';

// Components
import ProtectedRoute from './components/ProtectedRoute';

// Pages
import LandingPage from './pages/LandingPage';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import ForgotPasswordPage from './pages/ForgotPasswordPage';
import ResetPasswordPage from './pages/ResetPasswordPage';
import ProfilePage from './pages/ProfilePage';
import UnauthorizedPage from './pages/UnauthorizedPage';
import NotFoundPage from './pages/NotFoundPage';
import MedicinesPage from './pages/MedicinesPage';
import MedicineDetailsPage from './pages/MedicineDetailsPage';
import AdminMedicinesPage from './pages/AdminMedicinesPage';
import CategoryManagementPage from './pages/CategoryManagementPage';
import CartPage from './pages/CartPage';
import WishlistPage from './pages/WishlistPage';
import CheckoutPage from './pages/CheckoutPage';
import OrderSuccessPage from './pages/OrderSuccessPage';
import MyOrdersPage from './pages/MyOrdersPage';
import OrderDetailsPage from './pages/OrderDetailsPage';
import MyPrescriptions from './pages/MyPrescriptions';
import PrescriptionDetails from './pages/PrescriptionDetails';
import AdminPrescriptionManagement from './pages/AdminPrescriptionManagement';

// Phase 5 — Admin Module Pages
import AdminDashboard from './pages/AdminDashboard';
import AdminInventoryPage from './pages/AdminInventoryPage';
import AdminReportsPage from './pages/AdminReportsPage';
import AdminAuditPage from './pages/AdminAuditPage';
import AdminNotificationsPage from './pages/AdminNotificationsPage';

// Phase 6 — Customer Experience Pages
import MedicineReviewsPage from './pages/MedicineReviewsPage';
import AdminCouponPage from './pages/AdminCouponPage';
import AdminOffersPage from './pages/AdminOffersPage';
import AddressBookPage from './pages/AddressBookPage';
import OffersPage from './pages/OffersPage';
import InvoicePage from './pages/InvoicePage';
import DeliveryTrackingPage from './pages/DeliveryTrackingPage';
import SearchHistoryPage from './pages/SearchHistoryPage';
import AIChatPage from './pages/AIChatPage';
import PaymentHistoryPage from './pages/PaymentHistoryPage';

function App() {
  const [isOffline, setIsOffline] = useState(!navigator.onLine);

  useEffect(() => {
    const goOnline = () => setIsOffline(false);
    const goOffline = () => setIsOffline(true);

    window.addEventListener('online', goOnline);
    window.addEventListener('offline', goOffline);

    return () => {
      window.removeEventListener('online', goOnline);
      window.removeEventListener('offline', goOffline);
    };
  }, []);

  if (isOffline) {
    return <OfflinePage />;
  }

  return (
    <Router>
      <AuthProvider>
        <Routes>
          {/* Main layouts (Navbar & Footer included) */}
          <Route path="/" element={<MainLayout />}>
            <Route index element={<LandingPage />} />
            
            {/* Protected Routes (Authenticated only, any role) */}
            <Route element={<ProtectedRoute />}>
              <Route path="profile" element={<ProfilePage />} />
              <Route path="medicines" element={<MedicinesPage />} />
              <Route path="medicines/:id" element={<MedicineDetailsPage />} />
              <Route path="cart" element={<CartPage />} />
              <Route path="wishlist" element={<WishlistPage />} />
              <Route path="checkout" element={<CheckoutPage />} />
              <Route path="order-success" element={<OrderSuccessPage />} />
              <Route path="orders" element={<MyOrdersPage />} />
              <Route path="orders/:id" element={<OrderDetailsPage />} />
              <Route path="prescriptions" element={<MyPrescriptions />} />
              <Route path="prescriptions/:id" element={<PrescriptionDetails />} />
              <Route path="medicines/:id/reviews" element={<MedicineReviewsPage />} />
              <Route path="addresses" element={<AddressBookPage />} />
              <Route path="offers" element={<OffersPage />} />
              <Route path="orders/:orderId/invoice" element={<InvoicePage />} />
              <Route path="orders/:orderId/tracking" element={<DeliveryTrackingPage />} />
              <Route path="search-history" element={<SearchHistoryPage />} />
              <Route path="ai" element={<AIChatPage />} />
              <Route path="payments" element={<PaymentHistoryPage />} />
            </Route>


            
            {/* Fallbacks */}
            <Route path="unauthorized" element={<UnauthorizedPage />} />
            <Route path="*" element={<NotFoundPage />} />
          </Route>

          {/* ── Phase 5: Admin Panel Layout ─────────────────────── */}
          <Route path="/admin" element={<AdminLayout />}>
            <Route path="dashboard"     element={<AdminDashboard />} />
            <Route path="inventory"     element={<AdminInventoryPage />} />
            <Route path="reports"       element={<AdminReportsPage />} />
            <Route path="audit"         element={<AdminAuditPage />} />
            <Route path="notifications" element={<AdminNotificationsPage />} />
            <Route path="coupons"       element={<AdminCouponPage />} />
            <Route path="offers"        element={<AdminOffersPage />} />
            <Route path="prescriptions" element={<AdminPrescriptionManagement />} />
            
            {/* Admin Only Routes (requires ADMIN role specifically) */}
            <Route element={<ProtectedRoute roles={['ADMIN']} />}>
              <Route path="medicines" element={<AdminMedicinesPage />} />
              <Route path="categories" element={<CategoryManagementPage />} />
            </Route>
          </Route>

          {/* Auth layouts (Centered, glass background design) */}
          <Route element={<AuthLayout />}>
            <Route path="login" element={<LoginPage />} />
            <Route path="register" element={<RegisterPage />} />
            <Route path="forgot-password" element={<ForgotPasswordPage />} />
            <Route path="reset-password" element={<ResetPasswordPage />} />
          </Route>
        </Routes>
      </AuthProvider>
    </Router>
  );
}

export default App;
