import React from 'react';
import { X, Trash2, Plus, Minus, ArrowRight, ShoppingBag, Sparkles } from 'lucide-react';
import { useCart } from '../../context/CartContext';
import { getProductImageUrl, DEFAULT_PRODUCT_FALLBACK_IMAGE } from '../../services/api';

interface CartDrawerProps {
  onStartCheckout: () => void;
}

export const CartDrawer: React.FC<CartDrawerProps> = ({ onStartCheckout }) => {
  const { cart, isCartOpen, setIsCartOpen, updateQuantity, removeFromCart, subtotal, itemCount } = useCart();

  if (!isCartOpen) return null;

  return (
    <div className="modal-overlay" style={{ justifyContent: 'flex-end', padding: 0 }}>
      <div
        className="glass-panel-glow"
        style={{
          width: '100%',
          maxWidth: '460px',
          height: '100vh',
          borderRadius: '0',
          borderLeft: '1px solid var(--border-glow)',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          padding: '24px',
          position: 'relative',
        }}
      >
        {/* Header & Scrollable Item List Wrapper */}
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden', marginBottom: '16px' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '20px', borderBottom: '1px solid var(--border-light)', paddingBottom: '16px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <ShoppingBag size={22} color="#ea580c" />
              <h3 style={{ fontSize: '1.3rem', color: 'var(--text-main)' }}>Your 3D Cart</h3>
              <span className="badge badge-cyan">{itemCount} items</span>
            </div>
            <button
              onClick={() => setIsCartOpen(false)}
              style={{
                background: '#f1f5f9',
                border: '1px solid #cbd5e1',
                color: '#0f172a',
                borderRadius: '50%',
                width: '32px',
                height: '32px',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <X size={18} />
            </button>
          </div>

          {/* Cart Itemized List */}
          <div style={{ flex: 1, overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '16px', paddingRight: '4px' }}>
            {cart.length === 0 ? (
              <div style={{ textAlign: 'center', padding: '60px 20px', color: 'var(--text-muted)' }}>
                <ShoppingBag size={48} style={{ opacity: 0.3, marginBottom: '16px' }} />
                <p style={{ fontSize: '1rem', marginBottom: '8px' }}>Your cart is empty</p>
                <p style={{ fontSize: '0.8rem' }}>Explore our 3D product catalog and add futuristic items!</p>
              </div>
            ) : (
              cart.map((item) => (
                <div
                  key={item.id}
                  className="glass-panel"
                  style={{
                    padding: '14px',
                    display: 'flex',
                    gap: '14px',
                    alignItems: 'center',
                  }}
                >
                  {/* Thumbnail */}
                  <img
                    src={getProductImageUrl(item.product)}
                    alt={item.product?.name}
                    onError={(e) => {
                      e.currentTarget.src = DEFAULT_PRODUCT_FALLBACK_IMAGE;
                    }}
                    style={{
                      width: '64px',
                      height: '64px',
                      borderRadius: '10px',
                      objectFit: 'cover',
                      border: '1px solid #e2e8f0',
                    }}
                  />

                  {/* Info */}
                  <div style={{ flex: 1 }}>
                    <h4 style={{ fontSize: '0.92rem', color: 'var(--text-main)', marginBottom: '4px' }}>
                      {item.product?.name}
                    </h4>
                    <span style={{ fontSize: '0.75rem', color: '#ea580c', display: 'block', marginBottom: '6px' }}>
                      Variant: {item.variant?.name || 'Standard'}
                    </span>
                    <span style={{ fontSize: '0.95rem', fontWeight: 700, color: 'var(--text-main)' }}>
                      Rp {(item.unitPrice * item.quantity).toLocaleString('id-ID')}
                    </span>
                  </div>

                  {/* Quantity Controls */}
                  <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: '8px' }}>
                    <button
                      onClick={() => removeFromCart(item.id)}
                      style={{ background: 'none', border: 'none', color: '#e11d48', cursor: 'pointer', opacity: 0.8 }}
                      title="Remove"
                    >
                      <Trash2 size={16} />
                    </button>

                    <div style={{ display: 'flex', alignItems: 'center', gap: '6px', background: '#f1f5f9', border: '1px solid #cbd5e1', borderRadius: '8px', padding: '2px 6px' }}>
                      <button
                        onClick={() => updateQuantity(item.id, item.quantity - 1)}
                        style={{ background: 'none', border: 'none', color: '#0f172a', cursor: 'pointer' }}
                      >
                        <Minus size={12} />
                      </button>
                      <span style={{ fontSize: '0.85rem', fontWeight: 700, minWidth: '16px', textAlign: 'center', color: '#0f172a' }}>
                        {item.quantity}
                      </span>
                      <button
                        onClick={() => updateQuantity(item.id, item.quantity + 1)}
                        style={{ background: 'none', border: 'none', color: '#0f172a', cursor: 'pointer' }}
                      >
                        <Plus size={12} />
                      </button>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Footer Summary & Checkout Button */}
        {cart.length > 0 && (
          <div style={{ borderTop: '1px solid var(--border-light)', paddingTop: '20px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
              <span style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>Subtotal</span>
              <span style={{ color: 'var(--text-main)', fontWeight: 700, fontSize: '1.1rem' }}>
                Rp {subtotal.toLocaleString('id-ID')}
              </span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '20px' }}>
              <span style={{ color: 'var(--text-muted)', fontSize: '0.8rem' }}>Stock Reservation</span>
              <span className="badge badge-green" style={{ fontSize: '0.7rem' }}>
                <Sparkles size={10} /> 15 Min Lock
              </span>
            </div>

            <button
              className="btn-glow-cyan"
              onClick={() => {
                setIsCartOpen(false);
                onStartCheckout();
              }}
              style={{
                width: '100%',
                padding: '14px',
                fontSize: '1rem',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '10px',
              }}
            >
              <span>Proceed to 3D Checkout</span>
              <ArrowRight size={18} />
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
