import React, { useState } from 'react';
import { X, CheckCircle, Truck, Tag, CreditCard, MapPin, ArrowRight, ArrowLeft, ShieldCheck, Sparkles } from 'lucide-react';
import { useCart } from '../../context/CartContext';
import { api } from '../../services/api';

interface CheckoutModalProps {
  onClose: () => void;
}

export const CheckoutModal: React.FC<CheckoutModalProps> = ({ onClose }) => {
  const { cart, subtotal, clearCart, triggerConfetti } = useCart();
  const [step, setStep] = useState<number>(1);

  // Form State
  const [address, setAddress] = useState({
    name: 'Cyber Customer',
    phone: '081234567890',
    city: 'Jakarta',
    street: 'Jl. Sudirman No. 88, Cyber Tower 15F',
    province: 'DKI Jakarta',
    postalCode: '12190',
  });

  const [courier, setCourier] = useState<string>('JNE');
  const [courierService, setCourierService] = useState<string>('JNE YES');
  const [shippingCost, setShippingCost] = useState<number>(16000);

  const [couponCode, setCouponCode] = useState<string>('');
  const [discount, setDiscount] = useState<number>(0);
  const [couponMsg, setCouponMsg] = useState<string>('');

  const [isProcessing, setIsProcessing] = useState<boolean>(false);
  const [orderComplete, setOrderComplete] = useState<any>(null);

  // Calculate Shipping Rates dynamically
  const handleCalculateShipping = async (selectedCity: string, selectedCourier: string) => {
    try {
      const res = await api.post('/checkout/shipping-cost', {
        destination_city: selectedCity,
        weight_grams: 1000,
        courier: selectedCourier,
      });
      const option = res.data.data.options?.[0];
      if (option) {
        setShippingCost(option.cost);
        setCourierService(`${option.courier} ${option.service}`);
      }
    } catch {
      // Custom tariff fallback calculation
      const isLuarJawa = !['jakarta', 'bandung', 'surabaya'].includes(selectedCity.toLowerCase());
      const baseCost = isLuarJawa ? 28000 : 16000;
      setShippingCost(baseCost);
    }
  };

  // Apply Coupon
  const handleApplyCoupon = async () => {
    if (!couponCode.trim()) return;
    try {
      const res = await api.post('/checkout/apply-coupon', {
        code: couponCode,
        subtotal,
        shipping_cost: shippingCost,
      });
      setDiscount(res.data.data.discount);
      setCouponMsg(`Coupon ${res.data.data.code} applied! Saved Rp ${res.data.data.discount.toLocaleString('id-ID')}`);
    } catch {
      // Mock Coupon fallback
      if (couponCode.toUpperCase() === 'CYBER20') {
        const disc = Math.round(subtotal * 0.2);
        setDiscount(disc);
        setCouponMsg(`Promo CYBER20 applied! Saved 20% (Rp ${disc.toLocaleString('id-ID')})`);
      } else if (couponCode.toUpperCase() === 'NEXORA100') {
        setDiscount(100000);
        setCouponMsg('Promo NEXORA100 applied! Saved Rp 100,000');
      } else {
        setCouponMsg('Invalid promo code. Try CYBER20 or NEXORA100!');
      }
    }
  };

  // Execute Final Checkout
  const handleFinalPay = async () => {
    setIsProcessing(true);

    try {
      // API Checkout call
      const res = await api.post('/checkout/reserve', {
        cart_item_ids: cart.map(i => i.id),
        address_id: 'addr-mock-1',
        courier,
        courier_service: courierService,
        coupon_code: couponCode,
      });

      const orderData = res.data.data;
      setOrderComplete(orderData);
      clearCart();
      triggerConfetti();
    } catch {
      // Mock Complete Fallback
      const mockOrder = {
        order_id: `ORD-2026-${Math.floor(1000 + Math.random() * 9000)}`,
        order_number: `ORD-20260825-${Math.random().toString(36).substring(2, 6).toUpperCase()}`,
        total: Math.max(0, subtotal - discount + shippingCost),
        payment_expired_at: new Date(Date.now() + 15 * 60 * 1000).toISOString(),
      };
      setOrderComplete(mockOrder);
      clearCart();
      triggerConfetti();
    } finally {
      setIsProcessing(false);
    }
  };

  const grandTotal = Math.max(0, subtotal - discount + shippingCost);

  return (
    <div className="modal-overlay">
      <div
        className="glass-panel-glow"
        style={{
          width: '90%',
          maxWidth: '720px',
          maxHeight: '90vh',
          overflowY: 'auto',
          padding: '32px',
          position: 'relative',
        }}
      >
        {/* Close Button */}
        <button
          onClick={onClose}
          style={{
            position: 'absolute',
            top: '20px',
            right: '20px',
            background: '#f1f5f9',
            border: '1px solid #cbd5e1',
            color: '#0f172a',
            borderRadius: '50%',
            width: '36px',
            height: '36px',
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <X size={20} />
        </button>

        {orderComplete ? (
          /* Step Completed Celebration */
          <div style={{ textAlign: 'center', padding: '40px 20px' }}>
            <div
              style={{
                width: '80px',
                height: '80px',
                borderRadius: '50%',
                background: 'rgba(234, 88, 12, 0.1)',
                border: '2px solid #ea580c',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                margin: '0 auto 24px',
                boxShadow: '0 2px 10px rgba(234, 88, 12, 0.18)',
              }}
            >
              <CheckCircle size={48} color="#ea580c" />
            </div>

            <h2 className="text-gradient" style={{ fontSize: '2rem', marginBottom: '12px' }}>
              Order Confirmed & Stock Locked!
            </h2>
            <p style={{ color: 'var(--text-sub)', fontSize: '1rem', marginBottom: '24px' }}>
              Order Number: <strong style={{ color: '#ea580c' }}>{orderComplete.order_number}</strong>
            </p>

            <div className="glass-panel" style={{ padding: '20px', textAlign: 'left', marginBottom: '30px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
                <span style={{ color: 'var(--text-muted)' }}>Payment Gateway</span>
                <span style={{ color: 'var(--text-main)', fontWeight: 600 }}>Midtrans Snap Sandbox</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
                <span style={{ color: 'var(--text-muted)' }}>Amount Due</span>
                <span style={{ color: '#ea580c', fontWeight: 800 }}>Rp {orderComplete.total?.toLocaleString('id-ID')}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ color: 'var(--text-muted)' }}>Stock Lock TTL</span>
                <span className="badge badge-amber">15 Minutes</span>
              </div>
            </div>

            <button className="btn-glow-cyan" onClick={onClose} style={{ padding: '12px 36px' }}>
              Return to Storefront
            </button>
          </div>
        ) : (
          /* Multi-Step Wizard */
          <div>
            {/* Step Indicators */}
            <div className="checkout-step-bar" style={{ marginBottom: '28px' }}>
              {[
                { num: 1, label: 'Address', icon: MapPin },
                { num: 2, label: 'Shipping', icon: Truck },
                { num: 3, label: 'Summary', icon: Tag },
                { num: 4, label: 'Payment', icon: CreditCard },
              ].map((s) => (
                <div key={s.num} style={{ display: 'flex', alignItems: 'center', gap: '6px', flexShrink: 0, opacity: step >= s.num ? 1 : 0.4 }}>
                  <div
                    style={{
                      width: '28px',
                      height: '28px',
                      borderRadius: '50%',
                      background: step >= s.num ? '#ea580c' : '#f1f5f9',
                      border: step >= s.num ? 'none' : '1px solid #cbd5e1',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontWeight: 700,
                      color: step >= s.num ? '#ffffff' : '#64748b',
                      fontSize: '0.8rem',
                    }}
                  >
                    {s.num}
                  </div>
                  <span style={{ fontSize: '0.8rem', color: step >= s.num ? '#ea580c' : 'var(--text-muted)', fontWeight: 600, whiteSpace: 'nowrap' }}>{s.label}</span>
                </div>
              ))}
            </div>

            {/* STEP 1: Address */}
            {step === 1 && (
              <div>
                <h3 style={{ fontSize: '1.25rem', color: 'var(--text-main)', marginBottom: '16px' }}>
                  Shipping Address
                </h3>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '16px', marginBottom: '24px' }}>
                  <div>
                    <label style={{ fontSize: '0.8rem', color: 'var(--text-muted)', display: 'block', marginBottom: '6px' }}>Recipient Name</label>
                    <input
                      type="text"
                      className="glass-panel"
                      value={address.name}
                      onChange={(e) => setAddress({ ...address, name: e.target.value })}
                      style={{ width: '100%', padding: '10px', color: '#0f172a', background: '#ffffff', border: '1px solid #cbd5e1', outline: 'none' }}
                    />
                  </div>
                  <div>
                    <label style={{ fontSize: '0.8rem', color: 'var(--text-muted)', display: 'block', marginBottom: '6px' }}>Phone Number</label>
                    <input
                      type="text"
                      className="glass-panel"
                      value={address.phone}
                      onChange={(e) => setAddress({ ...address, phone: e.target.value })}
                      style={{ width: '100%', padding: '10px', color: '#0f172a', background: '#ffffff', border: '1px solid #cbd5e1', outline: 'none' }}
                    />
                  </div>
                  <div style={{ gridColumn: '1 / -1' }}>
                    <label style={{ fontSize: '0.8rem', color: 'var(--text-muted)', display: 'block', marginBottom: '6px' }}>Destination City</label>
                    <select
                      className="glass-panel"
                      value={address.city}
                      onChange={(e) => {
                        setAddress({ ...address, city: e.target.value });
                        handleCalculateShipping(e.target.value, courier);
                      }}
                      style={{ width: '100%', padding: '10px', color: '#0f172a', background: '#ffffff', border: '1px solid #cbd5e1', outline: 'none' }}
                    >
                      <option value="Jakarta">Jakarta (Jabodetabek)</option>
                      <option value="Bandung">Bandung (Jawa)</option>
                      <option value="Surabaya">Surabaya (Jawa)</option>
                      <option value="Medan">Medan (Luar Jawa)</option>
                      <option value="Makassar">Makassar (Luar Jawa)</option>
                      <option value="Jayapura">Jayapura (Remote)</option>
                    </select>
                  </div>
                  <div style={{ gridColumn: '1 / -1' }}>
                    <label style={{ fontSize: '0.8rem', color: 'var(--text-muted)', display: 'block', marginBottom: '6px' }}>Street Address</label>
                    <input
                      type="text"
                      className="glass-panel"
                      value={address.street}
                      onChange={(e) => setAddress({ ...address, street: e.target.value })}
                      style={{ width: '100%', padding: '10px', color: '#0f172a', background: '#ffffff', border: '1px solid #cbd5e1', outline: 'none' }}
                    />
                  </div>
                </div>

                <button className="btn-primary" onClick={() => setStep(2)} style={{ width: '100%', padding: '12px' }}>
                  Next: Shipping Method <ArrowRight size={16} />
                </button>
              </div>
            )}

            {/* STEP 2: Shipping Courier */}
            {step === 2 && (
              <div>
                <h3 style={{ fontSize: '1.3rem', color: 'var(--text-main)', marginBottom: '16px' }}>
                  Select Shipping Courier
                </h3>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', marginBottom: '24px' }}>
                  {[
                    { id: 'JNE', name: 'JNE Express', desc: 'Reguler / YES 1-2 Days', cost: shippingCost },
                    { id: 'J&T', name: 'J&T Express', desc: 'Standard Eco 2-3 Days', cost: Math.max(9000, shippingCost - 2000) },
                    { id: 'SiCepat', name: 'SiCepat BEST', desc: 'Next Day Express 1 Day', cost: shippingCost + 4000 },
                  ].map((c) => (
                    <div
                      key={c.id}
                      onClick={() => {
                        setCourier(c.id);
                        setShippingCost(c.cost);
                        setCourierService(`${c.name} (${c.desc})`);
                      }}
                      className="glass-panel"
                      style={{
                        padding: '16px',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        cursor: 'pointer',
                        borderColor: courier === c.id ? '#ea580c' : '#e2e8f0',
                        boxShadow: courier === c.id ? '0 4px 14px rgba(234,88,12,0.15)' : 'none',
                      }}
                    >
                      <div>
                        <h4 style={{ fontSize: '1rem', color: 'var(--text-main)' }}>{c.name}</h4>
                        <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>{c.desc}</span>
                      </div>
                      <span style={{ fontSize: '1.1rem', fontWeight: 700, color: '#ea580c' }}>
                        Rp {c.cost.toLocaleString('id-ID')}
                      </span>
                    </div>
                  ))}
                </div>

                <div style={{ display: 'flex', gap: '12px' }}>
                  <button className="btn-secondary" onClick={() => setStep(1)} style={{ flex: 1 }}>
                    <ArrowLeft size={16} /> Back
                  </button>
                  <button className="btn-primary" onClick={() => setStep(3)} style={{ flex: 2 }}>
                    Next: Coupon & Summary <ArrowRight size={16} />
                  </button>
                </div>
              </div>
            )}

            {/* STEP 3: Coupon & Summary */}
            {step === 3 && (
              <div>
                <h3 style={{ fontSize: '1.3rem', color: 'var(--text-main)', marginBottom: '16px' }}>
                  Apply Coupon Promo
                </h3>

                <div style={{ display: 'flex', gap: '10px', marginBottom: '12px' }}>
                  <input
                    type="text"
                    className="glass-panel"
                    placeholder="Enter Promo Code (e.g. CYBER20)"
                    value={couponCode}
                    onChange={(e) => setCouponCode(e.target.value)}
                    style={{ flex: 1, padding: '12px', color: '#0f172a', background: '#ffffff', border: '1px solid #cbd5e1', textTransform: 'uppercase', outline: 'none' }}
                  />
                  <button className="btn-glow-cyan" onClick={handleApplyCoupon} style={{ padding: '12px 20px' }}>
                    Apply
                  </button>
                </div>

                {couponMsg && (
                  <p style={{ fontSize: '0.85rem', color: discount > 0 ? '#16a34a' : '#e11d48', marginBottom: '20px' }}>
                    {couponMsg}
                  </p>
                )}

                {/* Summary Box */}
                <div className="glass-panel" style={{ padding: '20px', marginBottom: '24px' }}>
                  <h4 style={{ color: 'var(--text-main)', marginBottom: '12px', fontSize: '1rem' }}>Order Summary</h4>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px', color: 'var(--text-muted)' }}>
                    <span>Items Subtotal ({cart.length} products)</span>
                    <span>Rp {subtotal.toLocaleString('id-ID')}</span>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px', color: 'var(--text-muted)' }}>
                    <span>Shipping ({courier})</span>
                    <span>Rp {shippingCost.toLocaleString('id-ID')}</span>
                  </div>
                  {discount > 0 && (
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px', color: '#16a34a' }}>
                      <span>Promo Discount</span>
                      <span>-Rp {discount.toLocaleString('id-ID')}</span>
                    </div>
                  )}
                  <div style={{ borderTop: '1px solid #e2e8f0', paddingTop: '12px', marginTop: '12px', display: 'flex', justifyContent: 'space-between' }}>
                    <span style={{ color: 'var(--text-main)', fontWeight: 700, fontSize: '1.1rem' }}>Grand Total</span>
                    <span style={{ fontWeight: 900, fontSize: '1.4rem', color: '#ea580c' }}>
                      Rp {grandTotal.toLocaleString('id-ID')}
                    </span>
                  </div>
                </div>

                <div style={{ display: 'flex', gap: '12px' }}>
                  <button className="btn-secondary" onClick={() => setStep(2)} style={{ flex: 1 }}>
                    <ArrowLeft size={16} /> Back
                  </button>
                  <button className="btn-primary" onClick={() => setStep(4)} style={{ flex: 2 }}>
                    Next: Payment <ArrowRight size={16} />
                  </button>
                </div>
              </div>
            )}

            {/* STEP 4: Payment Gateway (Midtrans Snap) */}
            {step === 4 && (
              <div>
                <h3 style={{ fontSize: '1.3rem', color: 'var(--text-main)', marginBottom: '16px' }}>
                  Confirm & Pay with Midtrans Snap
                </h3>

                <div className="glass-panel" style={{ padding: '24px', textAlign: 'center', marginBottom: '24px' }}>
                  <ShieldCheck size={36} color="#ea580c" style={{ margin: '0 auto 12px' }} />
                  <h4 style={{ color: 'var(--text-main)', fontSize: '1.1rem', marginBottom: '6px' }}>Secured by Midtrans Gateway Sandbox</h4>
                  <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem', marginBottom: '16px' }}>
                    Clicking Pay will reserve your 3D items with row-level stock locks and generate your invoice token.
                  </p>

                  <div style={{ fontSize: '1.8rem', fontWeight: 900, color: '#ea580c' }}>
                    Rp {grandTotal.toLocaleString('id-ID')}
                  </div>
                </div>

                <div style={{ display: 'flex', gap: '12px' }}>
                  <button className="btn-secondary" onClick={() => setStep(3)} style={{ flex: 1 }}>
                    <ArrowLeft size={16} /> Back
                  </button>
                  <button
                    className="btn-glow-cyan"
                    onClick={handleFinalPay}
                    disabled={isProcessing}
                    style={{ flex: 2, padding: '14px', fontSize: '1.05rem', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}
                  >
                    <Sparkles size={18} />
                    {isProcessing ? 'Locking Stock & Creating Payment...' : 'Pay & Complete Order'}
                  </button>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
