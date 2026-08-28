import { Router } from 'express';
import { body, param } from 'express-validator';
import { OrderController } from './order.controller';
import { authenticate, requireAdmin } from '../../common/middleware/auth.middleware';
import { validate } from '../../common/middleware/validate.middleware';
import { rateLimit } from 'express-rate-limit';
import { config } from '../../common/config';

const router = Router();
const ctrl = new OrderController();

// PRD §16.2 — rate limit checkout: max 10 req/menit per user
const checkoutLimiter = rateLimit({
  windowMs: config.rateLimit.checkout.windowMinutes * 60 * 1000,
  max: config.rateLimit.checkout.max,
  keyGenerator: (req: any) => req.user?.id || req.ip,
  message: { success: false, message: 'Too many checkout requests. Please try again later.' },
});

// ─── Checkout endpoints (mounted at /api/v1/checkout) ─────────────────────────
// POST /api/v1/checkout/reserve
router.post(
  '/reserve',
  authenticate,
  checkoutLimiter,
  [
    body('cart_item_ids').isArray({ min: 1 }).withMessage('Select at least one item to checkout'),
    body('cart_item_ids.*').isUUID(),
    body('address_id').notEmpty().isUUID().withMessage('Shipping address required'),
    body('courier').trim().notEmpty().withMessage('Courier required'),
    body('courier_service').trim().notEmpty().withMessage('Courier service required'),
    body('coupon_code').optional().trim(),
    body('notes').optional().trim().isLength({ max: 500 }),
  ],
  validate,
  ctrl.reserve.bind(ctrl)
);

// POST /api/v1/checkout/pay
router.post(
  '/pay',
  authenticate,
  checkoutLimiter,
  [body('order_id').notEmpty().isUUID().withMessage('order_id required')],
  validate,
  ctrl.pay.bind(ctrl)
);

// ─── Customer order endpoints (mounted at /api/v1/orders) ────────────────────
// GET /api/v1/orders
router.get('/', authenticate, ctrl.getUserOrders.bind(ctrl));

// GET /api/v1/orders/:id
router.get('/:id', authenticate, ctrl.getOrderDetail.bind(ctrl));

// GET /api/v1/orders/:id/invoice
router.get('/:id/invoice', authenticate, ctrl.downloadInvoice.bind(ctrl));

// POST /api/v1/orders/:id/cancel
router.post('/:id/cancel', authenticate, ctrl.cancelOrder.bind(ctrl));

// POST /api/v1/orders/:id/confirm
router.post('/:id/confirm', authenticate, ctrl.confirmDelivered.bind(ctrl));

// ─── Admin order endpoints (mounted at /api/v1/admin) ────────────────────────
// GET /api/v1/admin/orders
router.get('/admin-orders', authenticate, requireAdmin, ctrl.adminListOrders.bind(ctrl));

// PUT /api/v1/admin/orders/:id/status
router.put(
  '/admin-orders/:id/status',
  authenticate, requireAdmin,
  [
    body('status').notEmpty().withMessage('New status required'),
    body('note').optional().trim(),
  ],
  validate,
  ctrl.adminUpdateStatus.bind(ctrl)
);

// PUT /api/v1/admin/orders/:id/tracking
router.put(
  '/admin-orders/:id/tracking',
  authenticate, requireAdmin,
  [body('tracking_number').trim().notEmpty().withMessage('Tracking number required')],
  validate,
  ctrl.adminSetTracking.bind(ctrl)
);

export default router;
