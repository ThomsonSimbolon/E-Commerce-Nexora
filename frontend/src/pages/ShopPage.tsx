import React, { useState } from 'react';
import { ProductCard } from '../components/product/ProductCard';
import { Search, Filter, Headphones, Watch, Gamepad2, Grid2X2, Sparkles } from 'lucide-react';

interface ShopPageProps {
  products: any[];
  categories: any[];
  onInspectProduct: (product: any) => void;
}

export const ShopPage: React.FC<ShopPageProps> = ({
  products,
  categories,
  onInspectProduct,
}) => {
  const [search, setSearch] = useState<string>('');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [inStockOnly, setInStockOnly] = useState<boolean>(false);
  const [sortBy, setSortBy] = useState<string>('newest');

  // Filter products based on search, category, in_stock (PRD §4.2)
  const filteredProducts = products.filter((p) => {
    const matchesSearch = p.name.toLowerCase().includes(search.toLowerCase()) ||
      p.description.toLowerCase().includes(search.toLowerCase());

    const matchesCategory = selectedCategory === 'all' || p.category_id === selectedCategory || p.category?.slug === selectedCategory;

    const stockAvailable = p.variants?.[0]?.inventory?.stock_available ?? 10;
    const matchesStock = !inStockOnly || stockAvailable > 0;

    return matchesSearch && matchesCategory && matchesStock;
  }).sort((a, b) => {
    if (sortBy === 'price-asc') return Number(a.price) - Number(b.price);
    if (sortBy === 'price-desc') return Number(b.price) - Number(a.price);
    if (sortBy === 'rating') return Number(b.avg_rating || 0) - Number(a.avg_rating || 0);
    return 0; // default newest
  });

  return (
    <div style={{ maxWidth: '1280px', margin: '0 auto', padding: '40px 24px' }}>
      {/* Header */}
      <div style={{ marginBottom: '32px' }}>
        <h1 className="text-gradient" style={{ fontSize: '2.5rem', fontWeight: 800, marginBottom: '8px' }}>
          Interactive 3D Product Catalog
        </h1>
        <p style={{ color: 'var(--text-sub)', fontSize: '1rem' }}>
          Filter products, inspect 3D models live, and order with real-time stock reservation.
        </p>
      </div>

      {/* Structured Filter & Search Card Container */}
      <div
        className="glass-panel"
        style={{
          padding: '24px',
          marginBottom: '40px',
          display: 'flex',
          flexDirection: 'column',
          gap: '20px',
          boxShadow: '0 4px 20px rgba(0, 0, 0, 0.04)',
        }}
      >
        {/* Top Row: Search Box + Stock Toggle & Sort Select */}
        <div
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            gap: '16px',
            alignItems: 'center',
            justifyContent: 'space-between',
          }}
        >
          {/* Search Box */}
          <div
            style={{
              flex: '1 1 320px',
              display: 'flex',
              alignItems: 'center',
              background: '#ffffff',
              border: '1px solid #cbd5e1',
              borderRadius: '12px',
              padding: '10px 16px',
              gap: '10px',
              boxShadow: '0 2px 6px rgba(0,0,0,0.02)',
            }}
          >
            <Search size={18} color="var(--text-muted)" />
            <input
              type="text"
              placeholder="Search 3D products by name or description..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              style={{
                background: 'none',
                border: 'none',
                color: 'var(--text-main)',
                outline: 'none',
                width: '100%',
                fontSize: '0.9rem',
                fontWeight: 500,
              }}
            />
            {search && (
              <button
                onClick={() => setSearch('')}
                style={{ background: 'none', border: 'none', color: 'var(--text-muted)', cursor: 'pointer', fontSize: '0.8rem', fontWeight: 600 }}
              >
                Clear
              </button>
            )}
          </div>

          {/* Right Controls: In Stock Toggle + Sort Select */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '14px', flexWrap: 'wrap' }}>
            {/* In Stock Toggle Pill */}
            <label
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '8px',
                cursor: 'pointer',
                fontSize: '0.84rem',
                color: 'var(--text-main)',
                fontWeight: 600,
                background: inStockOnly ? '#fff7ed' : '#f8fafc',
                border: inStockOnly ? '1px solid #fed7aa' : '1px solid #cbd5e1',
                padding: '8px 14px',
                borderRadius: '10px',
                userSelect: 'none',
                transition: 'all 0.2s ease',
              }}
            >
              <input
                type="checkbox"
                checked={inStockOnly}
                onChange={(e) => setInStockOnly(e.target.checked)}
                style={{ accentColor: '#ea580c', width: '16px', height: '16px', cursor: 'pointer' }}
              />
              <span>In Stock Only</span>
            </label>

            {/* Sort Select Dropdown */}
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              style={{
                padding: '9px 16px',
                fontSize: '0.84rem',
                fontWeight: 600,
                background: '#ffffff',
                color: '#0f172a',
                border: '1px solid #cbd5e1',
                borderRadius: '10px',
                outline: 'none',
                cursor: 'pointer',
                boxShadow: '0 2px 6px rgba(0,0,0,0.02)',
              }}
            >
              <option value="newest">Sort: Newest</option>
              <option value="rating">Sort: Top Rated</option>
              <option value="price-asc">Sort: Price Low to High</option>
              <option value="price-desc">Sort: Price High to Low</option>
            </select>
          </div>
        </div>

        {/* Divider */}
        <div style={{ height: '1px', background: '#e2e8f0', width: '100%' }} />

        {/* Bottom Row: Category Filter Tabs */}
        <div>
          <span style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--text-muted)', letterSpacing: '0.05em', textTransform: 'uppercase', display: 'block', marginBottom: '10px' }}>
            Filter by Category:
          </span>
          <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap', alignItems: 'center' }}>
            <button
              onClick={() => setSelectedCategory('all')}
              style={{
                padding: '8px 18px',
                fontSize: '0.84rem',
                fontWeight: 700,
                borderRadius: '999px',
                cursor: 'pointer',
                transition: 'all 0.2s ease',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '6px',
                background: selectedCategory === 'all' ? 'linear-gradient(135deg, #ea580c 0%, #d97706 100%)' : '#f1f5f9',
                color: selectedCategory === 'all' ? '#ffffff' : '#475569',
                border: selectedCategory === 'all' ? 'none' : '1px solid #cbd5e1',
                boxShadow: selectedCategory === 'all' ? '0 2px 8px rgba(234, 88, 12, 0.18)' : 'none',
              }}
            >
              <Grid2X2 size={15} /> All Categories
            </button>

            {categories.map((c) => {
              const isSelected = selectedCategory === c.id || selectedCategory === c.slug;
              let IconComp = Sparkles;
              const cNameLower = (c.name || '').toLowerCase();
              if (cNameLower.includes('audio') || cNameLower.includes('acoustic')) IconComp = Headphones;
              else if (cNameLower.includes('wearable') || cNameLower.includes('watch')) IconComp = Watch;
              else if (cNameLower.includes('vr') || cNameLower.includes('gaming')) IconComp = Gamepad2;

              return (
                <button
                  key={c.id}
                  onClick={() => setSelectedCategory(c.id)}
                  style={{
                    padding: '8px 18px',
                    fontSize: '0.84rem',
                    fontWeight: 700,
                    borderRadius: '999px',
                    cursor: 'pointer',
                    transition: 'all 0.2s ease',
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '6px',
                    background: isSelected ? 'linear-gradient(135deg, #ea580c 0%, #d97706 100%)' : '#f1f5f9',
                    color: isSelected ? '#ffffff' : '#475569',
                    border: isSelected ? 'none' : '1px solid #cbd5e1',
                    boxShadow: isSelected ? '0 2px 8px rgba(234, 88, 12, 0.18)' : 'none',
                  }}
                >
                  <IconComp size={15} />
                  {c.name}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Product Grid */}
      {filteredProducts.length === 0 ? (
        <div className="glass-panel" style={{ padding: '60px 20px', textAlign: 'center' }}>
          <Filter size={40} color="var(--text-muted)" style={{ marginBottom: '16px' }} />
          <h3 style={{ fontSize: '1.2rem', color: 'var(--text-main)', marginBottom: '8px' }}>No products match your filters</h3>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>Try searching with different terms or unchecking "In Stock Only"</p>
        </div>
      ) : (
        <div className="products-grid">
          {filteredProducts.map((p) => (
            <ProductCard key={p.id} product={p} onInspect={onInspectProduct} />
          ))}
        </div>
      )}
    </div>
  );
};
