import React from 'react';
import { Hero3DCanvas } from '../components/3d/Hero3DCanvas';
import { ProductCard } from '../components/product/ProductCard';
import { Sparkles, ShieldCheck, Truck, Clock, ArrowRight, Zap } from 'lucide-react';

interface HomePageProps {
  products: any[];
  categories: any[];
  onInspectProduct: (product: any) => void;
  onNavigate: (page: string) => void;
}

export const HomePage: React.FC<HomePageProps> = ({
  products,
  categories: _categories,
  onInspectProduct,
  onNavigate,
}) => {
  return (
    <div>
      {/* HERO SECTION WITH 3D CANVAS */}
      <section className="hero-section-container">
        <div className="hero-grid" style={{ maxWidth: '1280px', margin: '0 auto', width: '100%' }}>
          {/* Left Hero Content */}
          <div className="hero-left-content">
            <div className="badge badge-cyan hero-badge">
              <Sparkles size={14} /> Next-Gen 3D Interactive Web Experience
            </div>

            <h1 className="text-gradient hero-title">
              Experience Shopping in Full <span style={{ color: '#ea580c' }}>3D Dimension</span>
            </h1>

            {/* Mobile 3D Canvas (Visible on mobile <= 767px directly after title) */}
            <div className="hero-canvas-mobile-wrapper">
              <div className="hero-canvas-container">
                <Hero3DCanvas onInspectClick={() => onInspectProduct(products[0])} />
              </div>
            </div>

            <p className="hero-description">
              Inspect cybernetic tech gear, customize metallic materials live in 3D WebGL, and enjoy real-time atomic stock reservation powered by Node.js.
            </p>

            {/* CTAs */}
            <div className="hero-cta-group">
              <button
                className="btn-glow-cyan hero-cta-primary"
                onClick={() => onNavigate('shop')}
              >
                <span>Browse 3D Catalog</span>
                <ArrowRight size={18} />
              </button>

              <button
                className="btn-secondary hero-cta-secondary"
                onClick={() => onInspectProduct(products[0])}
              >
                <Zap size={18} color="#ea580c" />
                <span>Try 3D Inspector</span>
              </button>
            </div>

            {/* Stats Row */}
            <div className="hero-stats-grid">
              <div>
                <span className="text-gradient hero-stat-number">360°</span>
                <span className="hero-stat-label">WebGL 3D Inspection</span>
              </div>
              <div>
                <span className="text-gradient-pink hero-stat-number">15 Min</span>
                <span className="hero-stat-label">Atomic Stock Lock</span>
              </div>
              <div>
                <span className="text-gradient-gold hero-stat-number">100%</span>
                <span className="hero-stat-label">Midtrans Secured</span>
              </div>
            </div>
          </div>

          {/* Desktop 3D Canvas (Visible on desktop > 767px on right side) */}
          <div className="hero-canvas-desktop-wrapper">
            <div className="hero-canvas-container">
              <Hero3DCanvas onInspectClick={() => onInspectProduct(products[0])} />
            </div>
          </div>
        </div>
      </section>

      {/* FEATURES HIGHLIGHT GRID */}
      <section style={{ padding: '50px 20px', background: '#ffffff', borderTop: '1px solid #e2e8f0', borderBottom: '1px solid #e2e8f0' }}>
        <div className="features-grid" style={{ maxWidth: '1280px', margin: '0 auto' }}>
          {[
            { icon: Sparkles, color: '#ea580c', title: '3D WebGL Customizer', desc: 'Inspect product meshes, switch material finishes and metallic sheen in 360°' },
            { icon: Clock, color: '#eab308', title: 'Atomic Stock Reservation', desc: 'SELECT FOR UPDATE row locking guarantees no overselling during checkout' },
            { icon: ShieldCheck, color: '#e11d48', title: 'Idempotent Webhook', desc: 'SHA-512 signature verified Midtrans payment processing' },
            { icon: Truck, color: '#d97706', title: 'Dynamic 4-Zone Logistics', desc: 'Weight-calculated shipping tariffs with 5 courier options' },
          ].map((f, i) => (
            <div key={i} className="glass-panel" style={{ padding: '20px' }}>
              <f.icon size={26} color={f.color} style={{ marginBottom: '12px' }} />
              <h3 style={{ fontSize: '1.05rem', color: 'var(--text-main)', marginBottom: '6px' }}>{f.title}</h3>
              <p style={{ fontSize: '0.82rem', color: 'var(--text-muted)', lineHeight: '1.6' }}>{f.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* FEATURED PRODUCTS SECTION */}
      <section style={{ padding: '60px 20px', maxWidth: '1280px', margin: '0 auto' }}>
        <div className="featured-header-flex" style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', marginBottom: '32px' }}>
          <div>
            <span className="badge badge-purple" style={{ marginBottom: '8px' }}>
              FEATURED GEAR
            </span>
            <h2 className="text-gradient featured-section-title" style={{ fontSize: '2.2rem', fontWeight: 800 }}>
              Cybernetic Tech Collection
            </h2>
          </div>
          <button className="btn-secondary" onClick={() => onNavigate('shop')}>
            View All Products <ArrowRight size={16} />
          </button>
        </div>

        <div className="products-grid">
          {products.map((p) => (
            <ProductCard key={p.id} product={p} onInspect={onInspectProduct} />
          ))}
        </div>
      </section>
    </div>
  );
};
