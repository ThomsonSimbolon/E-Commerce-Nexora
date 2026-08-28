import { Transaction, Op } from 'sequelize';
import sequelize from '../../database/connection';
import { Coupon, CouponUsage } from '../../database/models';
import { ApiError } from '../../common/utils/ApiError';
import { calculateCouponDiscount } from '../../common/utils/helpers';

interface CouponValidationResult {
  coupon: Coupon;
  discount: number;
}

interface CheckoutItem {
  product_id: string;
  category_id: string;
  subtotal: number;
}

export class CouponService {

  /**
   * Validate coupon rules without consuming the quota.
   * Called on frontend preview (no transaction needed).
   */
  async validateCoupon(
    code: string,
    userId: string,
    subtotal: number,
    shippingCost: number,
    items: CheckoutItem[]
  ): Promise<CouponValidationResult> {
    const coupon = await Coupon.findOne({ where: { code: code.toUpperCase(), is_active: true } });
    if (!coupon) throw new ApiError(404, 'Coupon code not found or inactive');

    const now = new Date();

    // Date validity
    if (coupon.start_date && now < coupon.start_date) {
      throw new ApiError(400, 'Coupon is not yet valid');
    }
    if (coupon.end_date && now > coupon.end_date) {
      throw new ApiError(400, 'Coupon has expired');
    }

    // Minimum purchase
    if (subtotal < coupon.min_purchase) {
      throw new ApiError(400, `Minimum purchase of Rp ${coupon.min_purchase.toLocaleString('id-ID')} required for this coupon`);
    }

    // Total quota
    if (coupon.quota !== null && coupon.used_count >= coupon.quota) {
      throw new ApiError(400, 'Coupon quota has been exhausted');
    }

    // Per-user quota
    if (coupon.quota_per_user !== null) {
      const userUsageCount = await CouponUsage.count({
        where: { coupon_id: coupon.id, user_id: userId },
      });
      if (userUsageCount >= coupon.quota_per_user) {
        throw new ApiError(400, 'You have already used this coupon the maximum number of times');
      }
    }

    // Applicable category / product check
    if (coupon.applicable_product_id) {
      const applicable = items.some(i => i.product_id === coupon.applicable_product_id);
      if (!applicable) throw new ApiError(400, 'Coupon is not applicable to items in your cart');
    }

    if (coupon.applicable_category_id) {
      const applicable = items.some(i => i.category_id === coupon.applicable_category_id);
      if (!applicable) throw new ApiError(400, 'Coupon is not applicable to categories in your cart');
    }

    const discount = calculateCouponDiscount(coupon.type, coupon.value, subtotal, shippingCost);

    return { coupon, discount };
  }

  /**
   * Apply coupon — called during checkout inside a DB transaction.
   * Uses SELECT ... FOR UPDATE to prevent race conditions on coupon quota.
   * PRD §15 — concurrent coupon handling.
   */
  async applyCoupon(
    couponId: string,
    userId: string,
    orderId: string,
    subtotal: number,
    shippingCost: number,
    items: CheckoutItem[],
    t: Transaction
  ): Promise<number> {
    // Lock the coupon row
    const coupon = await Coupon.findOne({
      where: { id: couponId, is_active: true },
      lock: t.LOCK.UPDATE,
      transaction: t,
    });

    if (!coupon) throw new ApiError(404, 'Coupon not found');

    const now = new Date();
    if (coupon.start_date && now < coupon.start_date) throw new ApiError(400, 'Coupon not yet valid');
    if (coupon.end_date && now > coupon.end_date) throw new ApiError(400, 'Coupon expired');

    // Re-check total quota inside transaction (race condition safe)
    if (coupon.quota !== null && coupon.used_count >= coupon.quota) {
      throw new ApiError(400, 'Coupon quota exhausted');
    }

    // Re-check per-user quota inside transaction
    if (coupon.quota_per_user !== null) {
      const userCount = await CouponUsage.count({
        where: { coupon_id: coupon.id, user_id: userId },
        transaction: t,
      });
      if (userCount >= coupon.quota_per_user) {
        throw new ApiError(400, 'Coupon per-user quota exhausted');
      }
    }

    // Increment used_count atomically
    await Coupon.update(
      { used_count: sequelize.literal('used_count + 1') as any },
      { where: { id: coupon.id }, transaction: t }
    );

    // Record usage
    await CouponUsage.create({
      coupon_id: coupon.id,
      user_id: userId,
      order_id: orderId,
    }, { transaction: t });

    return calculateCouponDiscount(coupon.type, coupon.value, subtotal, shippingCost);
  }

  // ─── Admin CRUD ──────────────────────────────────────────────────────────────

  async listCoupons(page = 1, limit = 20, includeExpired = false) {
    const where: any = {};
    if (!includeExpired) {
      where[Op.or] = [
        { end_date: null },
        { end_date: { [Op.gte]: new Date() } },
      ];
    }
    const offset = (page - 1) * limit;
    const { rows, count } = await Coupon.findAndCountAll({ where, limit, offset, order: [['created_at', 'DESC']] });
    return { coupons: rows, total: count, page, limit, totalPages: Math.ceil(count / limit) };
  }

  async createCoupon(dto: Partial<Coupon>) {
    if (dto.code) dto.code = (dto.code as string).toUpperCase();
    return Coupon.create(dto as any);
  }

  async updateCoupon(id: string, dto: Partial<Coupon>) {
    const coupon = await Coupon.findByPk(id);
    if (!coupon) throw new ApiError(404, 'Coupon not found');
    if (dto.code) dto.code = (dto.code as string).toUpperCase() as any;
    await coupon.update(dto);
    return coupon;
  }

  async deleteCoupon(id: string): Promise<void> {
    const coupon = await Coupon.findByPk(id);
    if (!coupon) throw new ApiError(404, 'Coupon not found');
    await coupon.update({ is_active: false });
  }

  async getCouponById(id: string) {
    const coupon = await Coupon.findByPk(id, {
      include: [{ model: CouponUsage, as: 'usages' }],
    });
    if (!coupon) throw new ApiError(404, 'Coupon not found');
    return coupon;
  }
}
