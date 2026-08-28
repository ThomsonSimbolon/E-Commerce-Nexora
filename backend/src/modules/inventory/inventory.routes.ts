import { Router } from 'express';
import { body } from 'express-validator';
import { InventoryController } from './inventory.controller';
import { authenticate, requireAdmin } from '../../common/middleware/auth.middleware';
import { validate } from '../../common/middleware/validate.middleware';

const router = Router();
const ctrl = new InventoryController();

// All inventory routes are admin-only
router.use(authenticate, requireAdmin);

// GET  /api/v1/admin/inventory
router.get('/', ctrl.listInventory.bind(ctrl));

// GET  /api/v1/admin/inventory/low-stock
router.get('/low-stock', ctrl.getLowStockItems.bind(ctrl));

// GET  /api/v1/admin/inventory/:variantId
router.get('/:variantId', ctrl.getInventoryByVariant.bind(ctrl));

// GET  /api/v1/admin/inventory/:variantId/ledger
router.get('/:variantId/ledger', ctrl.getStockLedger.bind(ctrl));

// PUT  /api/v1/admin/inventory/:variantId  — manual stock adjustment (stock opname)
router.put(
  '/:variantId',
  [
    body('quantity_delta').isInt().withMessage('quantity_delta must be an integer (positive or negative)'),
    body('reason').trim().notEmpty().withMessage('Reason is required for stock adjustment'),
  ],
  validate,
  ctrl.adjustStock.bind(ctrl)
);

export default router;
