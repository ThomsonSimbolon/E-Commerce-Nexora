import { Router } from 'express';
import { PaymentController } from './payment.controller';
import { authenticate } from '../../common/middleware/auth.middleware';

const router = Router();
const ctrl = new PaymentController();

// POST /api/v1/payment/webhook — no auth, validated by Midtrans signature
// Note: raw body parsing configured in app.ts for this route
router.post('/webhook', ctrl.webhook.bind(ctrl));

// GET /api/v1/payment/:orderId/status — authenticated customer
router.get('/:orderId/status', authenticate, ctrl.getPaymentStatus.bind(ctrl));

export default router;
