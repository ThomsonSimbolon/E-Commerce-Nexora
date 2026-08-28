import React, { useState } from 'react';
import { DollarSign, ShoppingBag, TrendingUp, Package, Shield, AlertTriangle, Plus } from 'lucide-react';
import { api } from '../services/api';

export const AdminPage: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'dashboard' | 'orders' | 'inventory' | 'coupons'>('dashboard');

  // Summary Metrics State
  const [summary] = useState({
    total_revenue: 84250000,
    order_count: 24,
    avg_order_value: 3510416,
    pending_orders: 3,
  });

  // Admin Orders State
  const [orders, setOrders] = useState<any[]>([
    { id: 'o-1', order_number: 'ORD-20260825-9A2F', customer: 'Cyber Customer', total: 3666000, status: 'processing', date: '2026-08-25' },
    { id: 'o-2', order_number: 'ORD-20260825-4K9L', customer: 'Sarah Jenkins', total: 4890000, status: 'paid', date: '2026-08-25' },
    { id: 'o-3', order_number: 'ORD-20260824-7B1C', customer: 'Alex Mercer', total: 12990000, status: 'shipped', date: '2026-08-24' },
  ]);

  // Inventory State
  const [inventory, setInventory] = useState<any[]>([
    { variantId: 'var-1a', productName: 'CyberPulse Pro 3D Headphones', sku: 'CP-BLK', variantName: 'Obsidian Black', stockAvailable: 24, stockReserved: 2, lowThreshold: 5 },
    { variantId: 'var-1b', productName: 'CyberPulse Pro 3D Headphones', sku: 'CP-CYN', variantName: 'Neon Cyber Blue', stockAvailable: 4, stockReserved: 0, lowThreshold: 5 },
    { variantId: 'var-2a', productName: 'AeroGlide Smartwatch X', sku: 'AG-MAT', variantName: 'Matte Carbon', stockAvailable: 18, stockReserved: 1, lowThreshold: 5 },
  ]);

  // Coupons State
  const [coupons, setCoupons] = useState<any[]>([
    { id: 'c1', code: 'CYBER20', type: 'percentage', value: 20, usedCount: 14, quota: 100 },
    { id: 'c2', code: 'NEXORA100', type: 'fixed', value: 100000, usedCount: 8, quota: 50 },
  ]);

  const [newCoupon, setNewCoupon] = useState({ code: '', type: 'percentage', value: 10 });

  const handleUpdateOrderStatus = async (orderId: string, newStatus: string) => {
    try {
      await api.put(`/admin/orders/${orderId}/status`, { status: newStatus });
    } catch {
      // Mock update
    }
    setOrders(prev => prev.map(o => o.id === orderId ? { ...o, status: newStatus } : o));
  };

  const handleAdjustStock = async (variantId: string, delta: number) => {
    try {
      await api.put(`/admin/inventory/${variantId}`, { quantity_delta: delta, reason: 'Admin Stock Adjustment' });
    } catch {
      // Mock adjust
    }
    setInventory(prev => prev.map(i => i.variantId === variantId ? { ...i, stockAvailable: Math.max(0, i.stockAvailable + delta) } : i));
  };

  const handleCreateCoupon = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCoupon.code) return;

    setCoupons(prev => [
      ...prev,
      { id: `c-${Date.now()}`, code: newCoupon.code.toUpperCase(), type: newCoupon.type, value: newCoupon.value, usedCount: 0, quota: 100 },
    ]);
    setNewCoupon({ code: '', type: 'percentage', value: 10 });
  };

  return (
    <div style={{ maxWidth: '1280px', margin: '0 auto', padding: '40px 24px' }}>
      {/* Admin Title Header */}
      <div className="admin-header-flex" style={{ marginBottom: '32px' }}>
        <div>
          <div className="badge badge-purple" style={{ marginBottom: '8px' }}>
            <Shield size={12} /> SECURED ADMIN CONTROL CENTER
          </div>
          <h1 className="text-gradient" style={{ fontSize: '2.4rem', fontWeight: 800 }}>
            NEXORA 3D Store Management
          </h1>
        </div>

        {/* Tab Switcher */}
        <div className="admin-tabs-container">
          {[
            { id: 'dashboard', label: 'Sales Dashboard' },
            { id: 'orders', label: 'Order State Machine' },
            { id: 'inventory', label: 'Stock Inventory' },
            { id: 'coupons', label: 'Coupons & Promos' },
          ].map(tab => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={activeTab === tab.id ? 'btn-primary' : 'btn-secondary'}
              style={{ padding: '8px 14px', fontSize: '0.82rem', flexShrink: 0 }}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* DASHBOARD TAB */}
      {activeTab === 'dashboard' && (
        <div>
          {/* KPI Summary Cards */}
          <div className="admin-kpi-grid" style={{ marginBottom: '32px' }}>
            {[
              { icon: DollarSign, color: '#ea580c', title: 'Total Revenue', value: `Rp ${summary.total_revenue.toLocaleString('id-ID')}` },
              { icon: ShoppingBag, color: '#facc15', title: 'Total Paid Orders', value: summary.order_count },
              { icon: TrendingUp, color: '#e11d48', title: 'Average Order Value', value: `Rp ${Math.round(summary.avg_order_value).toLocaleString('id-ID')}` },
              { icon: Package, color: '#d97706', title: 'Pending Orders', value: summary.pending_orders },
            ].map((k, i) => (
              <div key={i} className="glass-panel-glow" style={{ padding: '20px' }}>
                <k.icon size={24} color={k.color} style={{ marginBottom: '10px' }} />
                <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)', display: 'block', marginBottom: '4px' }}>{k.title}</span>
                <span style={{ fontSize: '1.4rem', fontWeight: 900, color: 'var(--text-main)' }}>{k.value}</span>
              </div>
            ))}
          </div>

          {/* Top Products Bar Chart */}
          <div className="glass-panel" style={{ padding: '28px', marginBottom: '32px' }}>
            <h3 style={{ fontSize: '1.2rem', color: 'var(--text-main)', marginBottom: '20px' }}>Top Selling 3D Gear</h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              {[
                { name: 'CyberPulse Pro 3D Headphones', count: 540, pct: 90 },
                { name: 'MatrixMechanical Keyboard', count: 890, pct: 100 },
                { name: 'AeroGlide Smartwatch X', count: 310, pct: 55 },
                { name: 'QuantumSphere VR HMD Ultra', count: 180, pct: 35 },
              ].map((item, idx) => (
                <div key={idx}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.88rem', color: 'var(--text-main)', marginBottom: '6px' }}>
                    <span>{item.name}</span>
                    <span style={{ color: '#ea580c', fontWeight: 700 }}>{item.count} units sold</span>
                  </div>
                  <div style={{ width: '100%', height: '8px', background: '#f1f5f9', borderRadius: '4px', overflow: 'hidden' }}>
                    <div style={{ width: `${item.pct}%`, height: '100%', background: 'linear-gradient(90deg, #ea580c, #facc15)', borderRadius: '4px' }} />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* ORDERS TAB (State Machine) */}
      {activeTab === 'orders' && (
        <div className="glass-panel" style={{ padding: '24px' }}>
          <h3 style={{ fontSize: '1.2rem', color: 'var(--text-main)', marginBottom: '20px' }}>Order State Machine & Resi Tracking</h3>

          <div className="table-responsive-container">
            <table style={{ width: '100%', minWidth: '640px', borderCollapse: 'collapse', textAlign: 'left', fontSize: '0.9rem' }}>
              <thead>
                <tr style={{ borderBottom: '1px solid #e2e8f0', color: 'var(--text-muted)' }}>
                  <th style={{ padding: '12px' }}>Order Number</th>
                  <th style={{ padding: '12px' }}>Customer</th>
                  <th style={{ padding: '12px' }}>Total</th>
                  <th style={{ padding: '12px' }}>Current Status</th>
                  <th style={{ padding: '12px' }}>Transition Action</th>
                </tr>
              </thead>
              <tbody>
                {orders.map(o => (
                  <tr key={o.id} style={{ borderBottom: '1px solid #e2e8f0' }}>
                    <td style={{ padding: '14px', color: '#ea580c', fontWeight: 700 }}>{o.order_number}</td>
                    <td style={{ padding: '14px', color: 'var(--text-main)' }}>{o.customer}</td>
                    <td style={{ padding: '14px', color: 'var(--text-main)' }}>Rp {o.total.toLocaleString('id-ID')}</td>
                    <td style={{ padding: '14px' }}>
                      <span className="badge badge-cyan">{o.status}</span>
                    </td>
                    <td style={{ padding: '14px' }}>
                      <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                        <select
                          className="glass-panel"
                          value={o.status}
                          onChange={(e) => handleUpdateOrderStatus(o.id, e.target.value)}
                          style={{ padding: '4px 8px', fontSize: '0.78rem', color: '#0f172a', background: '#ffffff', border: '1px solid #cbd5e1', width: '140px' }}
                        >
                          <option value="pending_payment">pending_payment</option>
                          <option value="paid">paid</option>
                          <option value="processing">processing</option>
                          <option value="shipped">shipped</option>
                          <option value="delivered">delivered</option>
                          <option value="cancelled">cancelled</option>
                        </select>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* INVENTORY TAB */}
      {activeTab === 'inventory' && (
        <div className="glass-panel" style={{ padding: '24px' }}>
          <h3 style={{ fontSize: '1.2rem', color: 'var(--text-main)', marginBottom: '20px' }}>Stock Inventory & Row Locking Monitor</h3>

          <div className="table-responsive-container">
            <table style={{ width: '100%', minWidth: '640px', borderCollapse: 'collapse', textAlign: 'left', fontSize: '0.9rem' }}>
              <thead>
                <tr style={{ borderBottom: '1px solid #e2e8f0', color: 'var(--text-muted)' }}>
                  <th style={{ padding: '12px' }}>Product & Variant</th>
                  <th style={{ padding: '12px' }}>SKU</th>
                  <th style={{ padding: '12px' }}>Available</th>
                  <th style={{ padding: '12px' }}>Locked/Reserved</th>
                  <th style={{ padding: '12px' }}>Stock Opname Adjust</th>
                </tr>
              </thead>
              <tbody>
                {inventory.map(item => (
                  <tr key={item.variantId} style={{ borderBottom: '1px solid #e2e8f0' }}>
                    <td style={{ padding: '14px', color: 'var(--text-main)' }}>
                      {item.productName} <span style={{ color: 'var(--text-muted)', fontSize: '0.8rem' }}>({item.variantName})</span>
                    </td>
                    <td style={{ padding: '14px', color: '#ea580c', fontWeight: 700 }}>{item.sku}</td>
                    <td style={{ padding: '14px' }}>
                      <span style={{ fontWeight: 700, color: item.stockAvailable <= item.lowThreshold ? '#e11d48' : '#16a34a' }}>
                        {item.stockAvailable} units
                      </span>
                      {item.stockAvailable <= item.lowThreshold && (
                        <span className="badge badge-amber" style={{ marginLeft: '8px', fontSize: '0.65rem' }}>
                          <AlertTriangle size={10} /> Low
                        </span>
                      )}
                    </td>
                    <td style={{ padding: '14px', color: '#d97706' }}>{item.stockReserved} reserved</td>
                    <td style={{ padding: '14px' }}>
                      <div style={{ display: 'flex', gap: '6px' }}>
                        <button className="btn-secondary" onClick={() => handleAdjustStock(item.variantId, -1)} style={{ padding: '2px 10px' }}>-1</button>
                        <button className="btn-secondary" onClick={() => handleAdjustStock(item.variantId, 5)} style={{ padding: '2px 10px' }}>+5</button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* COUPONS TAB */}
      {activeTab === 'coupons' && (
        <div>
          {/* Create Coupon Form */}
          <div className="glass-panel" style={{ padding: '24px', marginBottom: '32px' }}>
            <h3 style={{ fontSize: '1.2rem', color: 'var(--text-main)', marginBottom: '16px' }}>Create New Promo Coupon</h3>
            <form onSubmit={handleCreateCoupon} style={{ display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
              <input
                type="text"
                placeholder="Coupon Code (e.g. CYBER50)"
                className="glass-panel"
                value={newCoupon.code}
                onChange={(e) => setNewCoupon({ ...newCoupon, code: e.target.value })}
                style={{ padding: '10px', color: '#0f172a', background: '#ffffff', border: '1px solid #cbd5e1', textTransform: 'uppercase', outline: 'none', width: '220px' }}
                required
              />
              <select
                className="glass-panel"
                value={newCoupon.type}
                onChange={(e) => setNewCoupon({ ...newCoupon, type: e.target.value as any })}
                style={{ padding: '10px', color: '#0f172a', background: '#ffffff', border: '1px solid #cbd5e1', outline: 'none' }}
              >
                <option value="percentage">Percentage (%)</option>
                <option value="fixed">Fixed Nominal (Rp)</option>
              </select>
              <input
                type="number"
                placeholder="Value (e.g. 20)"
                className="glass-panel"
                value={newCoupon.value}
                onChange={(e) => setNewCoupon({ ...newCoupon, value: parseFloat(e.target.value) || 0 })}
                style={{ padding: '10px', color: '#0f172a', background: '#ffffff', border: '1px solid #cbd5e1', outline: 'none', width: '140px' }}
                required
              />
              <button className="btn-glow-cyan" type="submit" style={{ padding: '10px 24px' }}>
                <Plus size={16} /> Create Coupon
              </button>
            </form>
          </div>

          {/* Active Coupons List */}
          <div className="glass-panel" style={{ padding: '24px' }}>
            <h3 style={{ fontSize: '1.2rem', color: 'var(--text-main)', marginBottom: '20px' }}>Active Promo Coupons</h3>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '16px' }}>
              {coupons.map((c) => (
                <div key={c.id} className="glass-panel-glow" style={{ padding: '20px' }}>
                  <span className="badge badge-cyan" style={{ marginBottom: '8px', fontSize: '0.9rem', fontWeight: 800 }}>
                    {c.code}
                  </span>
                  <p style={{ color: 'var(--text-main)', fontSize: '1.1rem', fontWeight: 700, margin: '6px 0' }}>
                    {c.type === 'percentage' ? `${c.value}% OFF` : `Rp ${c.value.toLocaleString('id-ID')} OFF`}
                  </p>
                  <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                    Used: {c.usedCount} / {c.quota} times
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
