import axios from 'axios';

// Backend Base URL
const API_BASE_URL = 'http://localhost:5000/api/v1';

export const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 8000,
});

// Interceptor for JWT token injection
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token && config.headers) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// ─── Mock Fallback Data (for seamless local preview) ─────────────────────────
export const MOCK_PRODUCTS = [
  {
    id: 'prod-1',
    category_id: 'cat-1',
    name: 'CyberPulse Pro 3D Wireless Headphones',
    slug: 'cyberpulse-pro-3d',
    description: 'Active Noise Canceling with spatial 3D audio, titanium drivers, 40h battery life, and RGB ambient glow.',
    price: 3490000,
    weight: 320,
    is_active: true,
    avg_rating: 4.9,
    review_count: 128,
    sold_count: 540,
    category: { id: 'cat-1', name: 'Audio & Acoustics', slug: 'audio' },
    image_url: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=800&q=80',
    images: [
      {
        url: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=800&q=80',
        image_url: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=800&q=80',
        is_primary: true,
      },
    ],
    variants: [
      { id: 'var-1a', sku: 'CP-BLK', name: 'Obsidian Black', price_adjustment: 0, inventory: { stock_available: 24, stock_reserved: 2 } },
      { id: 'var-1b', sku: 'CP-CYN', name: 'Neon Cyber Blue', price_adjustment: 200000, inventory: { stock_available: 15, stock_reserved: 0 } },
      { id: 'var-1c', sku: 'CP-SLV', name: 'Titanium Silver', price_adjustment: 150000, inventory: { stock_available: 8, stock_reserved: 1 } },
    ],
  },
  {
    id: 'prod-2',
    category_id: 'cat-2',
    name: 'AeroGlide Cybernetic Smartwatch X',
    slug: 'aeroglide-smartwatch-x',
    description: 'Holographic AMOLED display, bio-sensor suite, aerospace grade carbon casing, and titanium mesh strap.',
    price: 4890000,
    weight: 85,
    is_active: true,
    avg_rating: 4.85,
    review_count: 94,
    sold_count: 310,
    category: { id: 'cat-2', name: 'Wearables & Tech', slug: 'wearables' },
    image_url: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=800&q=80',
    images: [
      {
        url: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=800&q=80',
        image_url: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=800&q=80',
        is_primary: true,
      },
    ],
    variants: [
      { id: 'var-2a', sku: 'AG-MAT', name: 'Matte Carbon', price_adjustment: 0, inventory: { stock_available: 18, stock_reserved: 0 } },
      { id: 'var-2b', sku: 'AG-GLD', name: 'Cyber Gold Edition', price_adjustment: 500000, inventory: { stock_available: 5, stock_reserved: 0 } },
    ],
  },
  {
    id: 'prod-3',
    category_id: 'cat-3',
    name: 'QuantumSphere VR HMD Ultra',
    slug: 'quantumsphere-vr-ultra',
    description: '8K dual micro-OLED panels, hand tracking, 140° FOV, and low-latency wireless PCVR link.',
    price: 12990000,
    weight: 480,
    is_active: true,
    avg_rating: 4.95,
    review_count: 67,
    sold_count: 180,
    category: { id: 'cat-3', name: 'VR & Gaming', slug: 'vr-gaming' },
    image_url: 'https://images.unsplash.com/photo-1592478411213-6153e4ebc07d?w=800&q=80',
    images: [
      {
        url: 'https://images.unsplash.com/photo-1592478411213-6153e4ebc07d?w=800&q=80',
        image_url: 'https://images.unsplash.com/photo-1592478411213-6153e4ebc07d?w=800&q=80',
        is_primary: true,
      },
    ],
    variants: [
      { id: 'var-3a', sku: 'QS-256', name: '256GB Standalone', price_adjustment: 0, inventory: { stock_available: 10, stock_reserved: 1 } },
      { id: 'var-3b', sku: 'QS-512', name: '512GB Pro Pack', price_adjustment: 2000000, inventory: { stock_available: 6, stock_reserved: 0 } },
    ],
  },
  {
    id: 'prod-4',
    category_id: 'cat-1',
    name: 'SonicBeam RGB Studio Monitor Speakers',
    slug: 'sonicbeam-rgb-monitors',
    description: 'High-fidelity bookshelf speakers with Kevlar woofers, silk dome tweeters, and custom lighting sync.',
    price: 2750000,
    weight: 4200,
    is_active: true,
    avg_rating: 4.75,
    review_count: 42,
    sold_count: 120,
    category: { id: 'cat-1', name: 'Audio & Acoustics', slug: 'audio' },
    image_url: 'https://images.unsplash.com/photo-1545454675-3531b543be5d?w=800&q=80',
    images: [
      {
        url: 'https://images.unsplash.com/photo-1545454675-3531b543be5d?w=800&q=80',
        image_url: 'https://images.unsplash.com/photo-1545454675-3531b543be5d?w=800&q=80',
        is_primary: true,
      },
    ],
    variants: [
      { id: 'var-4a', sku: 'SB-PAIR', name: 'Studio Pair Black', price_adjustment: 0, inventory: { stock_available: 12, stock_reserved: 0 } },
    ],
  },
  {
    id: 'prod-5',
    category_id: 'cat-3',
    name: 'MatrixMechanical Hotswap Keyboard',
    slug: 'matrix-mechanical-keyboard',
    description: 'Gasket-mounted aluminum chassis, lubricated linear switches, customizable OLED screen knob.',
    price: 1890000,
    weight: 1200,
    is_active: true,
    avg_rating: 4.88,
    review_count: 215,
    sold_count: 890,
    category: { id: 'cat-3', name: 'VR & Gaming', slug: 'vr-gaming' },
    image_url: 'https://images.unsplash.com/photo-1618384887929-16ec33fab9ef?w=800&q=80',
    images: [
      {
        url: 'https://images.unsplash.com/photo-1618384887929-16ec33fab9ef?w=800&q=80',
        image_url: 'https://images.unsplash.com/photo-1618384887929-16ec33fab9ef?w=800&q=80',
        is_primary: true,
      },
    ],
    variants: [
      { id: 'var-5a', sku: 'MK-SW1', name: 'Linear Speed Switches', price_adjustment: 0, inventory: { stock_available: 30, stock_reserved: 2 } },
      { id: 'var-5b', sku: 'MK-SW2', name: 'Tactile Silent Switches', price_adjustment: 100000, inventory: { stock_available: 14, stock_reserved: 0 } },
    ],
  },
];

export const MOCK_CATEGORIES = [
  { id: 'cat-1', name: 'Audio & Acoustics', slug: 'audio', image_url: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=500&q=80', sort_order: 1 },
  { id: 'cat-2', name: 'Wearables & Tech', slug: 'wearables', image_url: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=500&q=80', sort_order: 2 },
  { id: 'cat-3', name: 'VR & Gaming', slug: 'vr-gaming', image_url: 'https://images.unsplash.com/photo-1622979135225-d2ba269bc1bd?w=500&q=80', sort_order: 3 },
];

export const DEFAULT_PRODUCT_FALLBACK_IMAGE = 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=800&q=80';

export const getProductImageUrl = (product: any): string => {
  if (!product) return DEFAULT_PRODUCT_FALLBACK_IMAGE;

  if (typeof product.image_url === 'string' && product.image_url.trim()) return product.image_url;
  if (typeof product.image === 'string' && product.image.trim()) return product.image;

  if (Array.isArray(product.images) && product.images.length > 0) {
    const firstImg = product.images[0];
    if (typeof firstImg === 'string' && firstImg.trim()) return firstImg;
    if (firstImg?.url && typeof firstImg.url === 'string' && firstImg.url.trim()) return firstImg.url;
    if (firstImg?.image_url && typeof firstImg.image_url === 'string' && firstImg.image_url.trim()) return firstImg.image_url;
  }

  return DEFAULT_PRODUCT_FALLBACK_IMAGE;
};

// Helper to safely execute API calls with fallback mock data
export const fetchApiOrFallback = async <T>(apiCall: () => Promise<T>, fallbackData: T): Promise<T> => {
  try {
    return await apiCall();
  } catch (err) {
    console.warn('[API Fallback Used]', err);
    return fallbackData;
  }
};
