import React, { useState, useEffect } from 'react';
import { AuthProvider } from './context/AuthContext';
import { CartProvider } from './context/CartContext';
import { Navbar } from './components/layout/Navbar';
import { CartDrawer } from './components/cart/CartDrawer';
import { BackgroundParticles } from './components/3d/BackgroundParticles';
import { HomePage } from './pages/HomePage';
import { ShopPage } from './pages/ShopPage';
import { OrdersPage } from './pages/OrdersPage';
import { AdminPage } from './pages/AdminPage';
import { ProductInspector3DModal } from './components/3d/ProductInspector3DModal';
import { CheckoutModal } from './components/checkout/CheckoutModal';
import { AuthModal } from './components/auth/AuthModal';
import { api, MOCK_PRODUCTS, MOCK_CATEGORIES, fetchApiOrFallback } from './services/api';

export const AppContent: React.FC = () => {
  const [currentPage, setCurrentPage] = useState<string>('home');

  const [products, setProducts] = useState<any[]>(MOCK_PRODUCTS);
  const [categories, setCategories] = useState<any[]>(MOCK_CATEGORIES);

  // Modals state
  const [inspectingProduct, setInspectingProduct] = useState<any | null>(null);
  const [isCheckoutOpen, setIsCheckoutOpen] = useState<boolean>(false);
  const [isAuthOpen, setIsAuthOpen] = useState<boolean>(false);

  // Fetch initial product & category data from Express Backend Node.js
  useEffect(() => {
    const loadBackendData = async () => {
      const pData = await fetchApiOrFallback(
        async () => {
          const res = await api.get('/products');
          return res.data.data;
        },
        MOCK_PRODUCTS
      );
      if (pData?.length) setProducts(pData);

      const cData = await fetchApiOrFallback(
        async () => {
          const res = await api.get('/categories');
          return res.data.data;
        },
        MOCK_CATEGORIES
      );
      if (cData?.length) setCategories(cData);
    };

    loadBackendData();
  }, []);

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', position: 'relative' }}>
      {/* Background 3D Floating Particles */}
      <BackgroundParticles />

      {/* Navigation Bar */}
      <Navbar
        currentPage={currentPage}
        onNavigate={(page) => setCurrentPage(page)}
        onOpenAuth={() => setIsAuthOpen(true)}
      />

      {/* Main Content Router */}
      <main style={{ flex: 1, zIndex: 1 }}>
        {currentPage === 'home' && (
          <HomePage
            products={products}
            categories={categories}
            onInspectProduct={(p) => setInspectingProduct(p)}
            onNavigate={(page) => setCurrentPage(page)}
          />
        )}

        {currentPage === 'shop' && (
          <ShopPage
            products={products}
            categories={categories}
            onInspectProduct={(p) => setInspectingProduct(p)}
          />
        )}

        {currentPage === 'orders' && <OrdersPage />}

        {currentPage === 'admin' && <AdminPage />}
      </main>

      {/* Footer */}
      <footer className="glass-nav" style={{ marginTop: 'auto', padding: '24px 20px', zIndex: 10 }}>
        <div className="footer-container">
          <div>
            <span className="text-gradient" style={{ fontSize: '1.2rem', fontWeight: 900 }}>NEXORA 3D</span>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.78rem', marginTop: '4px' }}>
              © 2026 NEXORA 3D Platform. Integrated with Express & Node.js Backend.
            </p>
          </div>
          <div className="footer-tags">
            <span>3D WebGL Engine</span>
            <span>Atomic Stock Lock</span>
            <span>Midtrans Sandbox</span>
            <span>BullMQ PDF Invoicing</span>
          </div>
        </div>
      </footer>

      {/* Cart Drawer */}
      <CartDrawer onStartCheckout={() => setIsCheckoutOpen(true)} />

      {/* 3D Product Inspector Modal */}
      {inspectingProduct && (
        <ProductInspector3DModal
          product={inspectingProduct}
          onClose={() => setInspectingProduct(null)}
          onAddToCart={() => {
            // Handled inside modal via cart context
          }}
        />
      )}

      {/* Multi-Step Checkout Modal */}
      {isCheckoutOpen && (
        <CheckoutModal onClose={() => setIsCheckoutOpen(false)} />
      )}

      {/* Auth Modal */}
      {isAuthOpen && (
        <AuthModal onClose={() => setIsAuthOpen(false)} />
      )}
    </div>
  );
};

export const App: React.FC = () => {
  return (
    <AuthProvider>
      <CartProvider>
        <AppContent />
      </CartProvider>
    </AuthProvider>
  );
};

export default App;
