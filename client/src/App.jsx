import React, { useEffect } from 'react';
import { Routes, Route, Navigate, useLocation, Outlet } from 'react-router-dom';
import Navbar from './components/common/Navbar';
import Footer from './components/common/Footer';
import FloatingWhatsApp from './components/common/FloatingWhatsApp';
import DiscountModal from './components/common/DiscountModal';

// Customer Pages
import HomePage from './pages/customer/HomePage';
import ShopPage from './pages/customer/ShopPage';
import ProductDetailPage from './pages/customer/ProductDetailPage';
import BedroomBuilderPage from './pages/customer/BedroomBuilderPage';
import OffersPage from './pages/customer/OffersPage';
import AboutPage from './pages/customer/AboutPage';
import ContactPage from './pages/customer/ContactPage';
import WishlistPage from './pages/customer/WishlistPage';

// Seller Pages
import SellerLoginPage from './pages/seller/SellerLoginPage';
import SellerDashboardPage from './pages/seller/SellerDashboardPage';
import SellerInventoryPage from './pages/seller/SellerInventoryPage';
import SellerAddItemPage from './pages/seller/SellerAddItemPage';
import SellerPricesPage from './pages/seller/SellerPricesPage';
import SellerDiscountsPage from './pages/seller/SellerDiscountsPage';
import SellerOrdersPage from './pages/seller/SellerOrdersPage';
import SellerReportsPage from './pages/seller/SellerReportsPage';
import SellerNavbar from './components/seller/SellerNavbar';
import SellerSidebar from './components/seller/SellerSidebar';
import { useAuth } from './context/AuthContext';

// Scroll to top on navigation
function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [pathname]);
  return null;
}

// Customer Portal Layout
function CustomerLayout() {
  return (
    <div className="min-h-screen flex flex-col justify-between bg-cream-50 text-charcoal-900 selection:bg-wood-200">
      <Navbar />
      <main className="flex-1">
        <Outlet />
      </main>
      <Footer />
      <FloatingWhatsApp />
      <DiscountModal />
    </div>
  );
}

// Protected Seller Portal Layout
function ProtectedSellerLayout() {
  const { isAuthenticated, isLoading } = useAuth();

  if (isLoading) {
    return (
      <div className="min-h-screen bg-charcoal-950 text-white flex items-center justify-center">
        <div className="text-center space-y-3">
          <div className="w-8 h-8 border-3 border-wood-400 border-t-white rounded-full animate-spin mx-auto" />
          <p className="text-xs text-cream-300/70 font-mono">Verifying encrypted seller credentials...</p>
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/seller-admin/login" replace />;
  }

  return (
    <div className="min-h-screen bg-cream-50 text-charcoal-900 flex flex-col">
      <SellerNavbar />
      <div className="flex-1 flex">
        <SellerSidebar />
        <main className="flex-1 bg-cream-50/70 overflow-y-auto">
          <Outlet />
        </main>
      </div>
    </div>
  );
}

// 404 Friendly Error Page
function NotFoundPage() {
  return (
    <div className="py-32 px-4 text-center max-w-lg mx-auto space-y-4">
      <span className="font-serif text-6xl font-bold text-wood-700">404</span>
      <h2 className="font-serif text-2xl font-bold text-charcoal-950">Showroom Room Not Found</h2>
      <p className="text-xs sm:text-sm text-charcoal-600 font-light">
        The showroom creation or corridor you are looking for has been relocated or is currently in our workshop.
      </p>
      <div className="pt-4">
        <a
          href="/"
          className="inline-block px-6 py-3 rounded-xl bg-wood-700 hover:bg-wood-800 text-white text-xs font-semibold uppercase tracking-wider shadow-md"
        >
          Return to Showroom Home
        </a>
      </div>
    </div>
  );
}

export default function App() {
  return (
    <>
      <ScrollToTop />
      <Routes>
        {/* Customer Portal Routes */}
        <Route element={<CustomerLayout />}>
          <Route path="/" element={<HomePage />} />
          <Route path="/shop" element={<ShopPage />} />
          <Route path="/product/:slug" element={<ProductDetailPage />} />
          <Route path="/bedroom-builder" element={<BedroomBuilderPage />} />
          <Route path="/offers" element={<OffersPage />} />
          <Route path="/about" element={<AboutPage />} />
          <Route path="/contact" element={<ContactPage />} />
          <Route path="/wishlist" element={<WishlistPage />} />
          <Route path="*" element={<NotFoundPage />} />
        </Route>

        {/* Hidden Seller Portal Routes */}
        <Route path="/seller-admin/login" element={<SellerLoginPage />} />
        <Route path="/seller-admin" element={<ProtectedSellerLayout />}>
          <Route index element={<SellerDashboardPage />} />
          <Route path="inventory" element={<SellerInventoryPage />} />
          <Route path="add-item" element={<SellerAddItemPage />} />
          <Route path="prices" element={<SellerPricesPage />} />
          <Route path="discounts" element={<SellerDiscountsPage />} />
          <Route path="orders" element={<SellerOrdersPage />} />
          <Route path="reports" element={<SellerReportsPage />} />
        </Route>
      </Routes>
    </>
  );
}
