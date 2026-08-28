import React, { useState } from 'react';
import { X, Lock, Mail, User as UserIcon, ShieldAlert } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

interface AuthModalProps {
  onClose: () => void;
}

export const AuthModal: React.FC<AuthModalProps> = ({ onClose }) => {
  const { login, register } = useAuth();
  const [isLogin, setIsLogin] = useState<boolean>(true);

  const [name, setName] = useState<string>('');
  const [email, setEmail] = useState<string>('customer@ecommerce.com');
  const [password, setPassword] = useState<string>('password123');
  const [error, setError] = useState<string>('');
  const [loading, setLoading] = useState<boolean>(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      if (isLogin) {
        await login(email, password);
      } else {
        await register(name || 'Cyber User', email, password);
      }
      onClose();
    } catch (err: any) {
      setError(err?.response?.data?.message || 'Authentication failed');
    } finally {
      setLoading(false);
    }
  };

  const fillQuickCredential = (role: 'customer' | 'admin') => {
    if (role === 'admin') {
      setEmail('admin@ecommerce.com');
      setPassword('admin123');
      setName('Admin Officer');
    } else {
      setEmail('customer@ecommerce.com');
      setPassword('password123');
      setName('Cyber Customer');
    }
  };

  return (
    <div className="modal-overlay">
      <div
        className="glass-panel-glow"
        style={{
          width: '90%',
          maxWidth: '440px',
          padding: '32px',
          position: 'relative',
        }}
      >
        <button
          onClick={onClose}
          style={{
            position: 'absolute',
            top: '16px',
            right: '16px',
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

        <h2 style={{ fontSize: '1.6rem', color: '#0f172a', textAlign: 'center', marginBottom: '8px' }}>
          {isLogin ? 'Sign In to NEXORA 3D' : 'Create 3D Account'}
        </h2>
        <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem', textAlign: 'center', marginBottom: '24px' }}>
          {isLogin ? 'Access your orders, 3D wishlist, and profile' : 'Join next-gen interactive 3D e-commerce'}
        </p>

        {/* Quick Test Credential Shortcuts */}
        <div style={{ display: 'flex', gap: '8px', marginBottom: '20px' }}>
          <button
            type="button"
            className="btn-secondary"
            onClick={() => fillQuickCredential('customer')}
            style={{ flex: 1, padding: '6px', fontSize: '0.75rem' }}
          >
            Quick Customer
          </button>
          <button
            type="button"
            className="btn-secondary"
            onClick={() => fillQuickCredential('admin')}
            style={{ flex: 1, padding: '6px', fontSize: '0.75rem', borderColor: '#cbd5e1' }}
          >
            Quick Admin
          </button>
        </div>

        {error && (
          <div
            style={{
              backgroundColor: '#ffe4e6',
              border: '1px solid #fda4af',
              color: '#e11d48',
              padding: '10px 14px',
              borderRadius: '8px',
              fontSize: '0.8rem',
              marginBottom: '16px',
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
            }}
          >
            <ShieldAlert size={16} /> {error}
          </div>
        )}

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
          {!isLogin && (
            <div>
              <label style={{ fontSize: '0.8rem', color: 'var(--text-muted)', display: 'block', marginBottom: '4px' }}>Full Name</label>
              <div className="glass-panel" style={{ display: 'flex', alignItems: 'center', padding: '10px 14px', gap: '10px', background: '#ffffff', border: '1px solid #cbd5e1' }}>
                <UserIcon size={16} color="var(--text-muted)" />
                <input
                  type="text"
                  placeholder="John Doe"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  style={{ background: 'none', border: 'none', color: '#0f172a', outline: 'none', width: '100%' }}
                  required
                />
              </div>
            </div>
          )}

          <div>
            <label style={{ fontSize: '0.8rem', color: 'var(--text-muted)', display: 'block', marginBottom: '4px' }}>Email Address</label>
            <div className="glass-panel" style={{ display: 'flex', alignItems: 'center', padding: '10px 14px', gap: '10px', background: '#ffffff', border: '1px solid #cbd5e1' }}>
              <Mail size={16} color="var(--text-muted)" />
              <input
                type="email"
                placeholder="name@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                style={{ background: 'none', border: 'none', color: '#0f172a', outline: 'none', width: '100%' }}
                required
              />
            </div>
          </div>

          <div>
            <label style={{ fontSize: '0.8rem', color: 'var(--text-muted)', display: 'block', marginBottom: '4px' }}>Password</label>
            <div className="glass-panel" style={{ display: 'flex', alignItems: 'center', padding: '10px 14px', gap: '10px', background: '#ffffff', border: '1px solid #cbd5e1' }}>
              <Lock size={16} color="var(--text-muted)" />
              <input
                type="password"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                style={{ background: 'none', border: 'none', color: '#0f172a', outline: 'none', width: '100%' }}
                required
              />
            </div>
          </div>

          <button
            type="submit"
            className="btn-glow-cyan"
            disabled={loading}
            style={{ width: '100%', padding: '12px', marginTop: '6px', fontSize: '0.95rem' }}
          >
            {loading ? 'Processing...' : isLogin ? 'Sign In' : 'Create Account'}
          </button>
        </form>

        <div style={{ marginTop: '20px', textAlign: 'center', fontSize: '0.82rem', color: 'var(--text-muted)' }}>
          {isLogin ? "Don't have an account?" : 'Already registered?'}{' '}
          <button
            onClick={() => setIsLogin(!isLogin)}
            style={{ background: 'none', border: 'none', color: '#ea580c', cursor: 'pointer', fontWeight: 700 }}
          >
            {isLogin ? 'Register now' : 'Sign In'}
          </button>
        </div>
      </div>
    </div>
  );
};
