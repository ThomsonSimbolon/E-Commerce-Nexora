import { Request, Response, NextFunction } from 'express';
import { AdminService } from './admin.service';
import { OrderService } from '../order/order.service';
import { CategoryService } from '../product/category.service';
import { InventoryController } from '../inventory/inventory.controller';
import { CouponController } from '../coupon/coupon.controller';
import { sendSuccess, sendPaginated } from '../../common/utils/response';
import { AuthRequest } from '../../common/middleware/auth.middleware';

const adminService = new AdminService();
const orderService = new OrderService();
const categoryService = new CategoryService();

export class AdminController {
  // ─── Dashboard ──────────────────────────────────────────────────────────────

  async getDashboardSummary(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const period = (req.query.period as any) || 'month';
      const data = await adminService.getDashboardSummary(period);
      sendSuccess(res, data);
    } catch (e) { next(e); }
  }

  async getSalesChart(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const days = Number(req.query.days) || 30;
      const data = await adminService.getSalesChart(days);
      sendSuccess(res, data);
    } catch (e) { next(e); }
  }

  async getCouponReport(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const data = await adminService.getCouponReport();
      sendSuccess(res, data);
    } catch (e) { next(e); }
  }

  // ─── Customer Management ─────────────────────────────────────────────────────

  async listCustomers(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const result = await adminService.listCustomers(req.query);
      sendPaginated(res, result.customers, result.total, result.page, result.limit);
    } catch (e) { next(e); }
  }

  async getCustomerDetail(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const data = await adminService.getCustomerDetail(req.params.id);
      sendSuccess(res, data);
    } catch (e) { next(e); }
  }

  async updateCustomerStatus(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { is_active } = req.body;
      await adminService.updateCustomerStatus(req.params.id, Boolean(is_active));
      sendSuccess(res, null, `Customer ${is_active ? 'activated' : 'blocked'}`);
    } catch (e) { next(e); }
  }

  // ─── Order Management (delegates to OrderService) ────────────────────────────

  async listOrders(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const result = await orderService.adminListOrders(req.query);
      sendPaginated(res, result.orders, result.total, result.page, result.limit);
    } catch (e) { next(e); }
  }

  async updateOrderStatus(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      const { status, note = '' } = req.body;
      const order = await orderService.adminUpdateStatus(req.params.id, status, note, req.user!.id);
      sendSuccess(res, order, 'Order status updated');
    } catch (e) { next(e); }
  }

  async setOrderTracking(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      await orderService.adminSetTracking(req.params.id, req.body.tracking_number, req.user!.id);
      sendSuccess(res, null, 'Tracking number set');
    } catch (e) { next(e); }
  }
}
