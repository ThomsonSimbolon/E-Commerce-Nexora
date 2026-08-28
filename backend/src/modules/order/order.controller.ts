import { Request, Response, NextFunction } from 'express';
import * as fs from 'fs';
import { CheckoutService } from './checkout.service';
import { OrderService } from './order.service';
import { MidtransService } from '../payment/midtrans.service';
import { sendSuccess, sendPaginated } from '../../common/utils/response';
import { AuthRequest } from '../../common/middleware/auth.middleware';
import { Payment } from '../../database/models';

const checkoutService = new CheckoutService();
const orderService = new OrderService();
const midtransService = new MidtransService();

export class OrderController {
  // ─── Checkout ─────────────────────────────────────────────────────────────

  /** POST /api/v1/checkout/reserve — create order + reserve stock */
  async reserve(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      const result = await checkoutService.initiateCheckout(req.user!.id, req.body);
      sendSuccess(res, result, 'Order created successfully', 201);
    } catch (e) { next(e); }
  }

  /** POST /api/v1/checkout/pay — create payment token via Midtrans */
  async pay(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      const { order_id } = req.body;
      const payment = await Payment.findOne({ where: { order_id } });
      if (!payment) throw { statusCode: 404, message: 'Payment not found' };

      const snapResult = await midtransService.createTransaction(order_id, req.user!.id);
      sendSuccess(res, snapResult, 'Payment token created');
    } catch (e) { next(e); }
  }

  // ─── Customer Order ────────────────────────────────────────────────────────

  async getUserOrders(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      const result = await orderService.getUserOrders(req.user!.id, req.query);
      sendPaginated(res, result.orders, result.total, result.page, result.limit);
    } catch (e) { next(e); }
  }

  async getOrderDetail(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      const order = await orderService.getOrderDetail(req.user!.id, req.params.id);
      sendSuccess(res, order);
    } catch (e) { next(e); }
  }

  async cancelOrder(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      await orderService.cancelOrder(req.user!.id, req.params.id);
      sendSuccess(res, null, 'Order cancelled');
    } catch (e) { next(e); }
  }

  async confirmDelivered(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      await orderService.confirmDelivered(req.user!.id, req.params.id);
      sendSuccess(res, null, 'Order marked as completed');
    } catch (e) { next(e); }
  }

  async downloadInvoice(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      const { filePath, fileUrl, invoiceNumber } = await orderService.getInvoice(req.user!.id, req.params.id);

      if (filePath) {
        res.download(filePath, `invoice-${invoiceNumber}.pdf`);
        return;
      }

      if (fileUrl) {
        res.redirect(fileUrl);
        return;
      }

      res.status(404).json({ success: false, message: 'Invoice file not found' });
    } catch (e) { next(e); }
  }

  // ─── Admin Order ──────────────────────────────────────────────────────────

  async adminListOrders(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const result = await orderService.adminListOrders(req.query);
      sendPaginated(res, result.orders, result.total, result.page, result.limit);
    } catch (e) { next(e); }
  }

  async adminUpdateStatus(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      const { status, note = '' } = req.body;
      const order = await orderService.adminUpdateStatus(req.params.id, status, note, req.user!.id);
      sendSuccess(res, order, 'Order status updated');
    } catch (e) { next(e); }
  }

  async adminSetTracking(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      await orderService.adminSetTracking(req.params.id, req.body.tracking_number, req.user!.id);
      sendSuccess(res, null, 'Tracking number set and order shipped');
    } catch (e) { next(e); }
  }
}
