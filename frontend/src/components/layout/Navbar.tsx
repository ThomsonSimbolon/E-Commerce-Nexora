import React, { useState } from 'react';
import { ShoppingCart, Heart, User as UserIcon, Shield, Box, Menu, X } from 'lucide-react';
import { useCart } from '../../context/CartContext';
import { useAuth } from '../../context/AuthContext';

interface NavbarProps {
  onOpenAuth: () => void;
  onNavigate: (page: string) => void;
  currentPage: string;
}

export const Navbar: React.FC<NavbarProps> = ({ onOpenAuth, onNavigate, currentPage }) => {
  const { itemCount, setIsCartOpen, wishlist } = useCart();
  const { user, isAdmin, logout } = useAuth();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const navItems = [
    { id: 'home', label: 'Explore 3D' },
    { id: 'shop', label: 'Product Catalog' },
    ...(user ? [{ id: 'orders', label: 'My Orders' }] : []),
    ...(isAdmin ? [{ id: 'admin', label: 'Admin Dashboard' }] : []),
  ];

  const handleNavClick = (id: string) => {
    onNavigate(id);
    setMobileMenuOpen(false);
  };

  return (
    <header className="glass-nav" style={{ position: 'sticky', top: 0, zIndex: 50, padding: '14px 20px' }}>
      <div style={{ maxWidth: '1280px', margin: '0 auto', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        {/* Brand Logo */}
        <div
          onClick={() => handleNavClick('home')}
          style={{ display: 'flex', alignItems: 'center', gap: '10px', cursor: 'pointer' }}
        >
          <div
            style={{
              width: '38px',
              height: '38px',
              borderRadius: '12px',
              background: 'linear-gradient(135deg, #ea580c 0%, #d97706 100%)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              boxShadow: '0 2px 8px rgba(234, 88, 12, 0.18)',
            }}
          >
            <Box size={20} color="#ffffff" />
          </div>
          <div>
            <span className="text-gradient" style={{ fontSize: '1.3rem', fontWeight: 900, letterSpacing: '-0.03em' }}>
              NEXORA<span style={{ color: '#ea580c' }}>3D</span>
            </span>
            <span className="logo-subtitle" style={{ display: 'block', fontSize: '0.6rem', color: 'var(--text-muted)', letterSpacing: '0.1em' }}>
              NEXT-GEN E-COMMERCE
            </span>
          </div>
        </div>

        {/* Desktop Navigation Links */}
        <nav className="nav-desktop">
          {navItems.map((nav) => (
            <button
              key={nav.id}
              onClick={() => handleNavClick(nav.id)}
              style={{
                background: 'none',
                border: 'none',
                color: currentPage === nav.id ? '#0f172a' : 'var(--text-muted)',
                fontWeight: currentPage === nav.id ? 700 : 500,
                fontSize: '0.9rem',
                cursor: 'pointer',
                padding: '8px 12px',
                borderRadius: '8px',
                transition: 'all 0.2s ease',
                backgroundColor: currentPage === nav.id ? '#f1f5f9' : 'transparent',
              }}
            >
              {nav.id === 'admin' && <Shield size={14} style={{ marginRight: '6px' }} />}
              {nav.label}
            </button>
          ))}
        </nav>

        {/* Right Actions */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          {/* Wishlist Icon */}
          <button
            onClick={() => handleNavClick('shop')}
            style={{
              background: '#f1f5f9',
              border: '1px solid #cbd5e1',
              borderRadius: '12px',
              padding: '9px',
              color: '#0f172a',
              cursor: 'pointer',
              position: 'relative',
              display: 'flex',
              alignItems: 'center',
            }}
            title="Wishlist"
          >
            <Heart size={18} color={wishlist.length > 0 ? '#e11d48' : 'var(--text-muted)'} fill={wishlist.length > 0 ? '#e11d48' : 'none'} />
            {wishlist.length > 0 && (
              <span
                style={{
                  position: 'absolute',
                  top: '-5px',
                  right: '-5px',
                  backgroundColor: '#e11d48',
                  color: '#ffffff',
                  border: '2px solid #ffffff',
                  borderRadius: '50%',
                  minWidth: '18px',
                  height: '18px',
                  padding: '0 3px',
                  fontSize: '0.7rem',
                  fontWeight: 800,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  boxShadow: '0 2px 6px rgba(225, 29, 72, 0.4)',
                }}
              >
                {wishlist.length}
              </span>
            )}
          </button>

          {/* Cart Icon Drawer Trigger with Floating Top-Right Badge */}
          <button
            onClick={() => setIsCartOpen(true)}
            className="btn-glow-cyan"
            style={{
              position: 'relative',
              padding: '9px 18px',
              fontSize: '0.85rem',
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
            }}
          >
            <ShoppingCart size={18} />
            <span className="cart-btn-text">Cart</span>
            {itemCount > 0 && (
              <span
                style={{
                  position: 'absolute',
                  top: '-6px',
                  right: '-6px',
                  backgroundColor: '#0f172a',
                  color: '#ffffff',
                  border: '2px solid #ffffff',
                  borderRadius: '50%',
                  minWidth: '20px',
                  height: '20px',
                  padding: '0 4px',
                  fontSize: '0.72rem',
                  fontWeight: 900,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  boxShadow: '0 2px 8px rgba(0, 0, 0, 0.25)',
                }}
              >
                {itemCount}
              </span>
            )}
          </button>

          {/* Desktop User Account / Auth */}
          <div className="nav-desktop">
            {user ? (
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <div
                  style={{
                    background: '#fff7ed',
                    border: '1px solid #fed7aa',
                    borderRadius: 'var(--radius-md)',
                    padding: '6px 12px',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '6px',
                    color: '#c2410c',
                  }}
                >
                  <UserIcon size={14} color="#ea580c" />
                  <span style={{ fontSize: '0.82rem', fontWeight: 600 }}>{user.name}</span>
                  {isAdmin && <span className="badge badge-purple" style={{ fontSize: '0.65rem' }}>ADMIN</span>}
                </div>
                <button
                  onClick={logout}
                  className="btn-secondary"
                  style={{ padding: '6px 12px', fontSize: '0.8rem' }}
                >
                  Logout
                </button>
              </div>
            ) : (
              <button
                onClick={onOpenAuth}
                className="btn-secondary"
                style={{ padding: '8px 16px', fontSize: '0.85rem', display: 'flex', alignItems: 'center', gap: '6px' }}
              >
                <UserIcon size={16} /> Sign In
              </button>
            )}
          </div>

          {/* Mobile Hamburger Menu Button */}
          <button
            className="mobile-menu-btn"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            aria-label="Toggle navigation menu"
          >
            {mobileMenuOpen ? <X size={22} /> : <Menu size={22} />}
          </button>
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      <div className={`mobile-nav-drawer ${mobileMenuOpen ? 'open' : ''}`}>
        {navItems.map((nav) => (
          <button
            key={nav.id}
            onClick={() => handleNavClick(nav.id)}
            className={currentPage === nav.id ? 'btn-primary' : 'btn-secondary'}
            style={{ width: '100%', justifyContent: 'flex-start', padding: '12px 16px' }}
          >
            {nav.id === 'admin' && <Shield size={16} />}
            {nav.label}
          </button>
        ))}

        {user ? (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', marginTop: '8px', paddingTop: '12px', borderTop: '1px solid var(--border-light)' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--text-sub)' }}>
              <UserIcon size={16} color="#6366f1" />
              <span style={{ fontWeight: 600 }}>{user.name}</span>
              {isAdmin && <span className="badge badge-purple">ADMIN</span>}
            </div>
            <button
              onClick={() => {
                logout();
                setMobileMenuOpen(false);
              }}
              className="btn-secondary"
              style={{ width: '100%', padding: '10px' }}
            >
              Logout
            </button>
          </div>
        ) : (
          <button
            onClick={() => {
              onOpenAuth();
              setMobileMenuOpen(false);
            }}
            className="btn-primary"
            style={{ width: '100%', padding: '12px', marginTop: '8px' }}
          >
            <UserIcon size={16} /> Sign In / Register
          </button>
        )}
      </div>
    </header>
  );
};
