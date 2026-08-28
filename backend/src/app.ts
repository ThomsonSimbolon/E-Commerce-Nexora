import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import path from 'path';

import { config } from './common/config';
import { connectDatabase } from './database/connection';
import { syncDatabase } from './database/sync';
import { errorHandler } from './common/middleware/error.middleware';

// Route imports
import authRoutes from './modules/auth/auth.routes';
import productRoutes from './modules/product/product.routes';
import categoryRoutes from './modules/product/category.routes';
import cartRoutes from './modules/cart/cart.routes';
import inventoryRoutes from './modules/inventory/inventory.routes';
import reviewRoutes from './modules/review/review.routes';
import couponRoutes from './modules/coupon/coupon.routes';
import shippingRoutes from './modules/shipping/shipping.routes';
import orderRoutes from './modules/order/order.routes';
import paymentRoutes from './modules/payment/payment.routes';
import adminRoutes from './modules/admin/admin.routes';

const app = express();

// ─── Security & Logging Middleware ────────────────────────────────────────────
app.use(helmet());
app.use(cors({
  origin: config.app.frontendUrl,
  credentials: true,
}));
app.use(morgan(config.app.env === 'development' ? 'dev' : 'combined'));

// ─── Body Parsers ─────────────────────────────────────────────────────────────
// Raw body for Midtrans webhook signature verification
app.use('/api/v1/payment/webhook', express.raw({ type: 'application/json' }));
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// ─── Static Files ─────────────────────────────────────────────────────────────
app.use('/uploads', express.static(path.join(__dirname, '..', config.upload.dir)));

// ─── Health Check ─────────────────────────────────────────────────────────────
app.get('/health', (_req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString(), env: config.app.env });
});

// ─── API v1 Routes ────────────────────────────────────────────────────────────
const v1 = express.Router();

// Auth
v1.use('/auth', authRoutes);

// Products & Categories (public)
v1.use('/products', productRoutes);
v1.use('/categories', categoryRoutes);

// Cart & Wishlist (all under /cart, wishlist endpoints are /cart/wishlist/*)
v1.use('/cart', cartRoutes);

// Reviews
v1.use('/reviews', reviewRoutes);

// Checkout sub-endpoints
v1.use('/checkout', couponRoutes);   // POST /checkout/apply-coupon
v1.use('/checkout', shippingRoutes); // POST /checkout/shipping-cost
v1.use('/checkout', orderRoutes);    // POST /checkout/reserve, POST /checkout/pay

// Orders (customer-facing)
v1.use('/orders', orderRoutes);

// Payment webhook & status
v1.use('/payment', paymentRoutes);

// Admin (all under /admin/*)
v1.use('/admin', adminRoutes);

app.use('/api/v1', v1);

// ─── 404 Handler ──────────────────────────────────────────────────────────────
app.use((_req, res) => {
  res.status(404).json({ success: false, message: 'Route not found' });
});

// ─── Global Error Handler ─────────────────────────────────────────────────────
app.use(errorHandler);

// ─── Bootstrap ────────────────────────────────────────────────────────────────
const bootstrap = async (): Promise<void> => {
  await connectDatabase();
  await syncDatabase(false);

  // Start BullMQ workers (only when Redis is available)
  try {
    const { emailWorker } = await import('./common/queue/workers/email.worker');
    const { invoiceWorker } = await import('./common/queue/workers/invoice.worker');
    const { stockReleaseWorker } = await import('./common/queue/workers/stock-release.worker');
    console.log('✅ BullMQ workers started (email, invoice, stock-release)');
  } catch (err: any) {
    console.warn('⚠️  BullMQ workers failed to start (Redis may be unavailable):', err?.message);
    console.warn('   API will continue running without background job processing.');
  }

  app.listen(config.app.port, () => {
    console.log(`🚀 Server running on port ${config.app.port} [${config.app.env}]`);
    console.log(`📖 API Base: ${config.app.url}/api/v1`);
  });
};

bootstrap().catch((err) => {
  console.error('❌ Bootstrap failed:', err);
  process.exit(1);
});

export default app;
