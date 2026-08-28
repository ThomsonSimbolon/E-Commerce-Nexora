import { Request, Response, NextFunction } from 'express';
import { MidtransService } from './midtrans.service';
import { Payment, Order } from '../../database/models';
import { sendSuccess } from '../../common/utils/response';
import { AuthRequest } from '../../common/middleware/auth.middleware';

const midtransService = new MidtransService();

export class PaymentController {
  /**
   * POST /api/v1/payment/webhook
   * Receives Midtrans server-to-server callback.
   * No auth middleware — validated via signature instead (PRD §6.4).
   */
  async webhook(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      // Body is raw Buffer when coming through express.raw()
      const body = Buffer.isBuffer(req.body) ? JSON.parse(req.body.toString()) : req.body;
      await midtransService.processWebhook(body);
      // Always respond 200 to Midtrans, even if already processed
      res.status(200).json({ status: 'ok' });
    } catch (error: any) {
      // Log but still respond 200 to prevent Midtrans retrying permanently
      console.error('[Webhook Error]', error?.message || error);
      res.status(200).json({ status: 'ok' });
    }
  }

  /** GET /api/v1/payment/:orderId/status */
  async getPaymentStatus(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      const order = await Order.findOne({
        where: { id: req.params.orderId, user_id: req.user!.id },
        include: [{ model: Payment, as: 'payment' }],
      });

      if (!order) {
        res.status(404).json({ success: false, message: 'Order not found' });
        return;
      }

      sendSuccess(res, {
        order_id: order.id,
        order_status: order.status,
        payment: (order as any).payment,
      });
    } catch (e) { next(e); }
  }
}
