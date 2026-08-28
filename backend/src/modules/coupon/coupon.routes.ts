import { Router } from 'express';
import { body } from 'express-validator';
import { CouponController } from './coupon.controller';
import { authenticate, requireAdmin } from '../../common/middleware/auth.middleware';
import { validate } from '../../common/middleware/validate.middleware';

const router = Router();
const ctrl = new CouponController();

// POST /api/v1/checkout/apply-coupon — customer preview during checkout step
router.post(
  '/apply-coupon',
  authenticate,
  [
    body('code').trim().notEmpty().withMessage('Coupon code required'),
    body('subtotal').isFloat({ min: 0 }).withMessage('subtotal required'),
    body('shipping_cost').optional().isFloat({ min: 0 }),
    body('items').optional().isArray(),
  ],
  validate,
  ctrl.applyCouponPreview.bind(ctrl)
);

// ─── Admin CRUD ── mounted at /api/v1/admin/coupons ──────────────────────────
router.get('/admin-list', authenticate, requireAdmin, ctrl.listCoupons.bind(ctrl));
router.get('/:id', authenticate, requireAdmin, ctrl.getCoupon.bind(ctrl));

router.post(
  '/',
  authenticate, requireAdmin,
  [
    body('code').trim().notEmpty(),
    body('type').isIn(['percentage', 'fixed', 'free_shipping']),
    body('value').isFloat({ min: 0 }),
    body('min_purchase').optional().isFloat({ min: 0 }),
    body('quota').optional().isInt({ min: 1 }),
    body('quota_per_user').optional().isInt({ min: 1 }),
    body('start_date').optional().isISO8601(),
    body('end_date').optional().isISO8601(),
  ],
  validate,
  ctrl.createCoupon.bind(ctrl)
);

router.put('/:id', authenticate, requireAdmin, ctrl.updateCoupon.bind(ctrl));
router.delete('/:id', authenticate, requireAdmin, ctrl.deleteCoupon.bind(ctrl));

export default router;
