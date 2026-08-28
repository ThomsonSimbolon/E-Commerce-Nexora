import { Request, Response, NextFunction } from 'express';
import { CouponService } from './coupon.service';
import { sendSuccess, sendPaginated } from '../../common/utils/response';
import { AuthRequest } from '../../common/middleware/auth.middleware';

const couponService = new CouponService();

export class CouponController {
  /** POST /api/v1/checkout/apply-coupon — validate coupon preview during checkout */
  async applyCouponPreview(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      const { code, subtotal, shipping_cost = 0, items = [] } = req.body;
      const result = await couponService.validateCoupon(code, req.user!.id, subtotal, shipping_cost, items);
      sendSuccess(res, {
        coupon_id: result.coupon.id,
        code: result.coupon.code,
        type: result.coupon.type,
        value: result.coupon.value,
        discount: result.discount,
      }, 'Coupon applied');
    } catch (e) { next(e); }
  }

  // ─── Admin ─────────────────────────────────────────────────────────────────
  async listCoupons(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const page = Number(req.query.page) || 1;
      const limit = Number(req.query.limit) || 20;
      const includeExpired = req.query.include_expired === 'true';
      const result = await couponService.listCoupons(page, limit, includeExpired);
      sendPaginated(res, result.coupons, result.total, page, limit);
    } catch (e) { next(e); }
  }

  async getCoupon(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const data = await couponService.getCouponById(req.params.id);
      sendSuccess(res, data);
    } catch (e) { next(e); }
  }

  async createCoupon(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const data = await couponService.createCoupon(req.body);
      sendSuccess(res, data, 'Coupon created', 201);
    } catch (e) { next(e); }
  }

  async updateCoupon(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const data = await couponService.updateCoupon(req.params.id, req.body);
      sendSuccess(res, data, 'Coupon updated');
    } catch (e) { next(e); }
  }

  async deleteCoupon(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      await couponService.deleteCoupon(req.params.id);
      sendSuccess(res, null, 'Coupon deactivated');
    } catch (e) { next(e); }
  }
}
