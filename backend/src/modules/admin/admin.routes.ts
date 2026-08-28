import { Router } from 'express';
import { body } from 'express-validator';
import { AdminController } from './admin.controller';
import { InventoryController } from '../inventory/inventory.controller';
import { CouponController } from '../coupon/coupon.controller';
import { CategoryController } from '../product/category.controller';
import { authenticate, requireAdmin } from '../../common/middleware/auth.middleware';
import { validate } from '../../common/middleware/validate.middleware';

const router = Router();
const adminCtrl = new AdminController();
const inventoryCtrl = new InventoryController();
const couponCtrl = new CouponController();
const categoryCtrl = new CategoryController();

// All admin routes require admin role
router.use(authenticate, requireAdmin);

// ─── Dashboard ────────────────────────────────────────────────────────────────
// GET /api/v1/admin/dashboard/summary?period=month
router.get('/dashboard/summary', adminCtrl.getDashboardSummary.bind(adminCtrl));
// GET /api/v1/admin/dashboard/sales-chart?days=30
router.get('/dashboard/sales-chart', adminCtrl.getSalesChart.bind(adminCtrl));
// GET /api/v1/admin/dashboard/coupon-report
router.get('/dashboard/coupon-report', adminCtrl.getCouponReport.bind(adminCtrl));

// ─── Customer Management ─────────────────────────────────────────────────────
// GET  /api/v1/admin/customers
router.get('/customers', adminCtrl.listCustomers.bind(adminCtrl));
// GET  /api/v1/admin/customers/:id
router.get('/customers/:id', adminCtrl.getCustomerDetail.bind(adminCtrl));
// PUT  /api/v1/admin/customers/:id/status
router.put(
  '/customers/:id/status',
  [body('is_active').isBoolean()],
  validate,
  adminCtrl.updateCustomerStatus.bind(adminCtrl)
);

// ─── Order Management ─────────────────────────────────────────────────────────
// GET  /api/v1/admin/orders
router.get('/orders', adminCtrl.listOrders.bind(adminCtrl));
// PUT  /api/v1/admin/orders/:id/status
router.put(
  '/orders/:id/status',
  [body('status').notEmpty(), body('note').optional().trim()],
  validate,
  adminCtrl.updateOrderStatus.bind(adminCtrl)
);
// PUT  /api/v1/admin/orders/:id/tracking
router.put(
  '/orders/:id/tracking',
  [body('tracking_number').trim().notEmpty()],
  validate,
  adminCtrl.setOrderTracking.bind(adminCtrl)
);

// ─── Inventory Management ─────────────────────────────────────────────────────
// GET  /api/v1/admin/inventory
router.get('/inventory', inventoryCtrl.listInventory.bind(inventoryCtrl));
// GET  /api/v1/admin/inventory/low-stock
router.get('/inventory/low-stock', inventoryCtrl.getLowStockItems.bind(inventoryCtrl));
// GET  /api/v1/admin/inventory/:variantId
router.get('/inventory/:variantId', inventoryCtrl.getInventoryByVariant.bind(inventoryCtrl));
// GET  /api/v1/admin/inventory/:variantId/ledger
router.get('/inventory/:variantId/ledger', inventoryCtrl.getStockLedger.bind(inventoryCtrl));
// PUT  /api/v1/admin/inventory/:variantId
router.put(
  '/inventory/:variantId',
  [
    body('quantity_delta').isInt().withMessage('quantity_delta must be an integer'),
    body('reason').trim().notEmpty(),
  ],
  validate,
  inventoryCtrl.adjustStock.bind(inventoryCtrl)
);

// ─── Category Management ──────────────────────────────────────────────────────
// GET  /api/v1/admin/categories
router.get('/categories', categoryCtrl.getCategories.bind(categoryCtrl));
// POST /api/v1/admin/categories
router.post('/categories', [body('name').trim().notEmpty()], validate, categoryCtrl.createCategory.bind(categoryCtrl));
// PUT  /api/v1/admin/categories/reorder
router.put('/categories/reorder', [body('orders').isArray()], validate, categoryCtrl.reorderCategories.bind(categoryCtrl));
// PUT  /api/v1/admin/categories/:id
router.put('/categories/:id', categoryCtrl.updateCategory.bind(categoryCtrl));
// DELETE /api/v1/admin/categories/:id
router.delete('/categories/:id', categoryCtrl.deleteCategory.bind(categoryCtrl));

// ─── Coupon Management ────────────────────────────────────────────────────────
// GET  /api/v1/admin/coupons
router.get('/coupons', couponCtrl.listCoupons.bind(couponCtrl));
// GET  /api/v1/admin/coupons/:id
router.get('/coupons/:id', couponCtrl.getCoupon.bind(couponCtrl));
// POST /api/v1/admin/coupons
router.post(
  '/coupons',
  [
    body('code').trim().notEmpty(),
    body('type').isIn(['percentage', 'fixed', 'free_shipping']),
    body('value').isFloat({ min: 0 }),
  ],
  validate,
  couponCtrl.createCoupon.bind(couponCtrl)
);
// PUT  /api/v1/admin/coupons/:id
router.put('/coupons/:id', couponCtrl.updateCoupon.bind(couponCtrl));
// DELETE /api/v1/admin/coupons/:id
router.delete('/coupons/:id', couponCtrl.deleteCoupon.bind(couponCtrl));

export default router;
