import { Router } from 'express';
import { body } from 'express-validator';
import { ShippingController } from './shipping.controller';
import { authenticate } from '../../common/middleware/auth.middleware';
import { validate } from '../../common/middleware/validate.middleware';

const router = Router();
const ctrl = new ShippingController();

// POST /api/v1/checkout/shipping-cost
router.post(
  '/shipping-cost',
  authenticate,
  [
    body('destination_city').trim().notEmpty().withMessage('destination_city required'),
    body('weight_grams').isFloat({ min: 1 }).withMessage('weight_grams must be > 0'),
    body('courier').optional().isString(),
  ],
  validate,
  ctrl.calculateShipping.bind(ctrl)
);

export default router;
