import React from 'react';
import { Eye, Heart, ShoppingCart, Star, Sparkles } from 'lucide-react';
import { useCart } from '../../context/CartContext';
import { getProductImageUrl, DEFAULT_PRODUCT_FALLBACK_IMAGE } from '../../services/api';

interface ProductCardProps {
  product: any;
  onInspect: (product: any) => void;
}

export const ProductCard: React.FC<ProductCardProps> = ({ product, onInspect }) => {
  const { addToCart, toggleWishlist, isInWishlist } = useCart();
  const isWished = isInWishlist(product.id);

  const price = Number(product.price) || 0;
  const stock = product.variants?.[0]?.inventory?.stock_available ?? 15;
  const imageUrl = getProductImageUrl(product);

  return (
    <div className="product-card">
      {/* Thumbnail Container */}
      <div style={{ position: 'relative', width: '100%', height: '220px', overflow: 'hidden', background: '#f1f5f9' }}>
        <img
          src={imageUrl}
          alt={product.name}
          onError={(e) => {
            e.currentTarget.src = DEFAULT_PRODUCT_FALLBACK_IMAGE;
          }}
          style={{
            width: '100%',
            height: '100%',
            objectFit: 'cover',
            transition: 'transform 0.5s ease',
          }}
        />

        {/* Badges Overlay */}
        <div style={{ position: 'absolute', top: '12px', left: '12px', display: 'flex', gap: '6px' }}>
          <span className="badge badge-purple">{product.category?.name || 'Tech 3D'}</span>
          {stock < 10 && <span className="badge badge-amber">Low Stock ({stock})</span>}
        </div>

        {/* Wishlist Button */}
        <button
          onClick={(e) => {
            e.stopPropagation();
            toggleWishlist(product.id);
          }}
          style={{
            position: 'absolute',
            top: '12px',
            right: '12px',
            background: 'rgba(255, 255, 255, 0.85)',
            backdropFilter: 'blur(8px)',
            border: '1px solid #e2e8f0',
            borderRadius: '50%',
            width: '34px',
            height: '34px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: isWished ? '#e11d48' : '#0f172a',
            cursor: 'pointer',
            boxShadow: '0 2px 8px rgba(0, 0, 0, 0.06)',
            transition: 'transform 0.2s ease',
          }}
        >
          <Heart size={16} fill={isWished ? '#e11d48' : 'none'} />
        </button>

        {/* Floating 3D Inspect Trigger */}
        <button
          onClick={() => onInspect(product)}
          className="btn-glow-cyan"
          style={{
            position: 'absolute',
            bottom: '12px',
            left: '50%',
            transform: 'translateX(-50%)',
            padding: '6px 14px',
            fontSize: '0.78rem',
            display: 'flex',
            alignItems: 'center',
            gap: '6px',
            backdropFilter: 'blur(10px)',
          }}
        >
          <Eye size={14} /> Inspect in 3D
        </button>
      </div>

      {/* Product Details */}
      <div style={{ padding: '18px' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '6px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '0.8rem', color: '#d97706' }}>
            <Star size={14} fill="#d97706" />
            <span style={{ fontWeight: 700 }}>{product.avg_rating || 4.9}</span>
            <span style={{ color: 'var(--text-muted)' }}>({product.review_count || 48})</span>
          </div>
          <span style={{ fontSize: '0.75rem', color: '#16a34a' }}>
            <Sparkles size={10} /> {product.sold_count || 120} sold
          </span>
        </div>

        <h3 style={{ fontSize: '1.05rem', color: 'var(--text-main)', marginBottom: '8px', lineHeight: '1.4', minHeight: '2.8em', display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>
          {product.name}
        </h3>

        <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginBottom: '16px', minHeight: '2.4em', display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>
          {product.description}
        </p>

        {/* Price & Add to Cart */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', paddingTop: '12px', borderTop: '1px solid #e2e8f0' }}>
          <div>
            <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)', display: 'block' }}>PRICE</span>
            <span style={{ fontSize: '1.15rem', fontWeight: 800, color: 'var(--text-main)' }}>
              Rp {price.toLocaleString('id-ID')}
            </span>
          </div>

          <button
            className="btn-primary"
            onClick={() => addToCart(product, product.variants?.[0]?.id || 'v1')}
            style={{ padding: '8px 14px', fontSize: '0.8rem' }}
          >
            <ShoppingCart size={14} /> Add
          </button>
        </div>
      </div>
    </div>
  );
};
