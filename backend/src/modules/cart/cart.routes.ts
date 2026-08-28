import { Router } from 'express';
import { body, param } from 'express-validator';
import { CartController } from './cart.controller';
import { authenticate } from '../../common/middleware/auth.middleware';
import { validate } from '../../common/middleware/validate.middleware';

const router = Router();
const ctrl = new CartController();

// All cart & wishlist routes require authentication
router.use(authenticate);

// ─── Cart endpoints ── mounted at /api/v1/cart ────────────────────────────────
// GET  /api/v1/cart
router.get('/', ctrl.getCart.bind(ctrl));

// POST /api/v1/cart/items
router.post(
  '/items',
  [
    body('variant_id').notEmpty().isUUID().withMessage('variant_id must be a UUID'),
    body('quantity').optional().isInt({ min: 1 }).withMessage('Quantity must be >= 1'),
  ],
  validate,
  ctrl.addToCart.bind(ctrl)
);

// PUT /api/v1/cart/items/:itemId
router.put(
  '/items/:itemId',
  [
    param('itemId').isUUID(),
    body('quantity').isInt({ min: 1 }).withMessage('Quantity must be >= 1'),
  ],
  validate,
  ctrl.updateCartItem.bind(ctrl)
);

// DELETE /api/v1/cart/items/:itemId
router.delete('/items/:itemId', ctrl.removeCartItem.bind(ctrl));

// DELETE /api/v1/cart
router.delete('/', ctrl.clearCart.bind(ctrl));

// POST /api/v1/cart/merge  — merge guest cart on login
router.post(
  '/merge',
  [body('items').isArray().withMessage('items must be an array')],
  validate,
  ctrl.mergeGuestCart.bind(ctrl)
);

// ─── Wishlist endpoints ── mounted at /api/v1/wishlist ───────────────────────
// GET  /api/v1/wishlist
router.get('/wishlist', ctrl.getWishlist.bind(ctrl));

// POST /api/v1/wishlist
router.post(
  '/wishlist',
  [body('product_id').notEmpty().isUUID().withMessage('product_id must be a UUID')],
  validate,
  ctrl.addToWishlist.bind(ctrl)
);

// DELETE /api/v1/wishlist/:productId
router.delete('/wishlist/:productId', ctrl.removeFromWishlist.bind(ctrl));

// POST /api/v1/wishlist/:productId/move-to-cart
router.post(
  '/wishlist/:productId/move-to-cart',
  [
    body('variant_id').notEmpty().isUUID(),
    body('quantity').optional().isInt({ min: 1 }),
  ],
  validate,
  ctrl.moveToCart.bind(ctrl)
);

export default router;
