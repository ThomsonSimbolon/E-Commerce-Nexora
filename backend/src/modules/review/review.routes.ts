import { Router } from 'express';
import { body } from 'express-validator';
import { ReviewController } from './review.controller';
import { authenticate } from '../../common/middleware/auth.middleware';
import { validate } from '../../common/middleware/validate.middleware';

const router = Router();
const ctrl = new ReviewController();

// POST /api/v1/reviews — authenticated customer only (verified purchase enforced in service)
router.post(
  '/',
  authenticate,
  [
    body('order_item_id').notEmpty().isUUID().withMessage('order_item_id is required'),
    body('rating').isInt({ min: 1, max: 5 }).withMessage('Rating must be between 1 and 5'),
    body('comment').optional().trim().isLength({ max: 2000 }),
    body('image_urls').optional().isArray(),
    body('image_urls.*').optional().isURL(),
  ],
  validate,
  ctrl.submitReview.bind(ctrl)
);

// GET /api/v1/reviews/product/:productId — public
router.get('/product/:productId', ctrl.getProductReviews.bind(ctrl));

// GET /api/v1/reviews/my — authenticated user's own reviews
router.get('/my', authenticate, ctrl.getUserReviews.bind(ctrl));

export default router;
