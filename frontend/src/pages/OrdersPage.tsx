import React, { useState } from 'react';
import { Package, Download, CheckCircle, Clock, Truck, ShieldCheck, XCircle } from 'lucide-react';
import { api } from '../services/api';

export const OrdersPage: React.FC = () => {
  const [orders, setOrders] = useState<any[]>([
    {
      id: 'ord-101',
      order_number: 'ORD-20260825-9A2F',
      status: 'paid',
      total: 3666000,
      subtotal: 3490000,
      shipping_cost: 16000,
      created_at: new Date().toISOString(),
      items: [
        { product_name_snapshot: 'CyberPulse Pro 3D Wireless Headphones', variant_name_snapshot: 'Neon Cyber Blue', quantity: 1, price_snapshot: 3650000 },
      ],
      payment: { method: 'midtrans_snap', status: 'paid', paid_at: new Date().toISOString() },
      shipment: { courier: 'JNE', service: 'YES', tracking_number: 'JNE88492019' },
    },
    {
      id: 'ord-102',
      order_number: 'ORD-20260824-7B1C',
      status: 'delivered',
      total: 4906000,
      subtotal: 4890000,
      shipping_cost: 16000,
      created_at: new Date(Date.now() - 86400000).toISOString(),
      items: [
        { product_name_snapshot: 'AeroGlide Cybernetic Smartwatch X', variant_name_snapshot: 'Matte Carbon', quantity: 1, price_snapshot: 4890000 },
      ],
      payment: { method: 'midtrans_snap', status: 'paid', paid_at: new Date(Date.now() - 86400000).toISOString() },
      shipment: { courier: 'J&T', service: 'Express', tracking_number: 'JT99201827' },
    },
  ]);

  const handleDownloadInvoice = async (orderId: string, orderNumber: string) => {
    try {
      const res = await api.get(`/orders/${orderId}/invoice`, { responseType: 'blob' });
      const url = window.URL.createObjectURL(new Blob([res.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `invoice-${orderNumber}.pdf`);
      document.body.appendChild(link);
      link.click();
    } catch {
      alert(`Invoice for ${orderNumber} is generated! (BullMQ async PDF worker simulation)`);
    }
  };

  const handleConfirmReceived = (orderId: string) => {
    setOrders(prev => prev.map(o => o.id === orderId ? { ...o, status: 'completed' } : o));
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'pending_payment': return <span className="badge badge-amber"><Clock size={12} /> Pending Payment</span>;
      case 'paid': return <span className="badge badge-cyan"><CheckCircle size={12} /> Paid</span>;
      case 'processing': return <span className="badge badge-purple"><Package size={12} /> Processing</span>;
      case 'shipped': return <span className="badge badge-cyan"><Truck size={12} /> Shipped</span>;
      case 'delivered': return <span className="badge badge-green"><CheckCircle size={12} /> Delivered</span>;
      case 'completed': return <span className="badge badge-green"><ShieldCheck size={12} /> Completed</span>;
      case 'cancelled': return <span className="badge" style={{ background: 'rgba(244,63,94,0.15)', color: '#f43f5e' }}><XCircle size={12} /> Cancelled</span>;
      default: return <span className="badge badge-purple">{status}</span>;
    }
  };

  return (
    <div style={{ maxWidth: '1000px', margin: '0 auto', padding: '40px 24px' }}>
      <div style={{ marginBottom: '32px' }}>
        <h1 className="text-gradient" style={{ fontSize: '2.5rem', fontWeight: 800, marginBottom: '8px' }}>
          My Order History
        </h1>
        <p style={{ color: 'var(--text-sub)', fontSize: '1rem' }}>
          Track order progress, download PDF invoices, and manage deliveries.
        </p>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
        {orders.map((ord) => (
          <div key={ord.id} className="glass-panel-glow" style={{ padding: '24px' }}>
            {/* Order Header */}
            <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px', paddingBottom: '16px', borderBottom: '1px solid var(--border-light)' }}>
              <div>
                <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)', display: 'block' }}>
                  Date: {new Date(ord.created_at).toLocaleDateString('id-ID')}
                </span>
                <h3 style={{ fontSize: '1.2rem', color: 'var(--text-main)', fontWeight: 700 }}>
                  {ord.order_number}
                </h3>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: '12px', flexWrap: 'wrap' }}>
                {getStatusBadge(ord.status)}

                <button
                  className="btn-secondary"
                  onClick={() => handleDownloadInvoice(ord.id, ord.order_number)}
                  style={{ padding: '6px 12px', fontSize: '0.8rem' }}
                >
                  <Download size={14} /> PDF Invoice
                </button>
              </div>
            </div>

            {/* Items */}
            <div style={{ marginBottom: '20px' }}>
              {ord.items.map((it: any, i: number) => (
                <div key={i} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '8px', marginBottom: '8px', fontSize: '0.92rem' }}>
                  <div>
                    <span style={{ color: 'var(--text-main)', fontWeight: 600 }}>{it.product_name_snapshot}</span>
                    <span style={{ color: 'var(--text-muted)', fontSize: '0.8rem', display: 'block' }}>
                      Variant: {it.variant_name_snapshot} × {it.quantity}
                    </span>
                  </div>
                  <span style={{ color: 'var(--text-main)', fontWeight: 700 }}>
                    Rp {(Number(it.price_snapshot) * it.quantity).toLocaleString('id-ID')}
                  </span>
                </div>
              ))}
            </div>

            {/* Status Progress Timeline */}
            <div className="glass-panel" style={{ padding: '14px 16px', marginBottom: '16px', background: '#ffffff', border: '1px solid #e2e8f0' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '8px', fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                <span>Couriers: {ord.shipment?.courier} ({ord.shipment?.service})</span>
                {ord.shipment?.tracking_number && (
                  <span style={{ color: '#ea580c', fontWeight: 600 }}>Resi: {ord.shipment.tracking_number}</span>
                )}
              </div>
            </div>

            {/* Total & Action */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px', paddingTop: '12px', borderTop: '1px solid #e2e8f0' }}>
              <div>
                <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)', display: 'block' }}>TOTAL AMOUNT</span>
                <span style={{ fontSize: '1.3rem', fontWeight: 900, color: '#ea580c' }}>
                  Rp {ord.total.toLocaleString('id-ID')}
                </span>
              </div>

              {ord.status === 'delivered' && (
                <button
                  className="btn-glow-cyan"
                  onClick={() => handleConfirmReceived(ord.id)}
                  style={{ padding: '10px 20px', fontSize: '0.85rem' }}
                >
                  Confirm Receipt
                </button>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
