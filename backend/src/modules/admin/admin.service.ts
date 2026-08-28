import { Op, fn, col, literal } from 'sequelize';
import sequelize from '../../database/connection';
import {
  User, Order, Product, OrderItem, Coupon, CouponUsage, Payment,
} from '../../database/models';
import { ApiError } from '../../common/utils/ApiError';

export class AdminService {

  // ─── Customer Management ─────────────────────────────────────────────────────

  async listCustomers(query: any) {
    const page = Math.max(1, parseInt(query.page || '1', 10));
    const limit = Math.min(50, parseInt(query.limit || '20', 10));
    const offset = (page - 1) * limit;
    const where: any = { role: 'customer' };
    if (query.search) {
      where[Op.or] = [
        { name: { [Op.like]: `%${query.search}%` } },
        { email: { [Op.like]: `%${query.search}%` } },
      ];
    }

    const { rows, count } = await User.findAndCountAll({
      where,
      attributes: ['id', 'name', 'email', 'phone', 'is_active', 'is_verified', 'created_at'],
      order: [['created_at', 'DESC']],
      limit,
      offset,
    });

    return { customers: rows, total: count, page, limit, totalPages: Math.ceil(count / limit) };
  }

  async getCustomerDetail(customerId: string) {
    const user = await User.findOne({
      where: { id: customerId, role: 'customer' },
      attributes: ['id', 'name', 'email', 'phone', 'is_active', 'is_verified', 'created_at'],
    });
    if (!user) throw new ApiError(404, 'Customer not found');

    // Customer Lifetime Value
    const stats = await Order.findOne({
      attributes: [
        [fn('COUNT', col('id')), 'order_count'],
        [fn('SUM', col('total')), 'total_spent'],
      ],
      where: { user_id: customerId, status: ['paid', 'processing', 'shipped', 'delivered', 'completed'] },
    }) as any;

    return {
      ...user.toJSON(),
      order_count: parseInt(stats?.dataValues?.order_count || '0', 10),
      total_spent: parseFloat(stats?.dataValues?.total_spent || '0'),
    };
  }

  async updateCustomerStatus(customerId: string, isActive: boolean): Promise<void> {
    const user = await User.findOne({ where: { id: customerId, role: 'customer' } });
    if (!user) throw new ApiError(404, 'Customer not found');
    await user.update({ is_active: isActive });
  }

  // ─── Sales Dashboard ──────────────────────────────────────────────────────────

  /**
   * KPI Summary: total revenue, order count, AOV, top 5 products.
   * PRD §5.6 — ringkasan KPI.
   */
  async getDashboardSummary(period: 'today' | 'week' | 'month' | 'all' = 'month') {
    const dateFilter: any = {};
    const now = new Date();

    if (period === 'today') {
      const start = new Date(now); start.setHours(0, 0, 0, 0);
      dateFilter.created_at = { [Op.gte]: start };
    } else if (period === 'week') {
      const start = new Date(now); start.setDate(now.getDate() - 7);
      dateFilter.created_at = { [Op.gte]: start };
    } else if (period === 'month') {
      const start = new Date(now); start.setDate(1); start.setHours(0, 0, 0, 0);
      dateFilter.created_at = { [Op.gte]: start };
    }

    const paidStatuses = ['paid', 'processing', 'shipped', 'delivered', 'completed'];

    const revenueResult = await Order.findOne({
      attributes: [
        [fn('COUNT', col('id')), 'order_count'],
        [fn('SUM', col('total')), 'total_revenue'],
        [fn('AVG', col('total')), 'avg_order_value'],
      ],
      where: { status: paidStatuses, ...dateFilter },
    }) as any;

    const pendingCount = await Order.count({ where: { status: 'pending_payment' } });

    // Top 5 products by quantity sold
    const topProducts = await OrderItem.findAll({
      attributes: [
        'product_name_snapshot',
        [fn('SUM', col('quantity')), 'total_sold'],
        [fn('SUM', col('subtotal')), 'total_revenue'],
      ],
      include: [{
        model: Order, as: 'order',
        attributes: [],
        where: { status: paidStatuses, ...dateFilter },
        required: true,
      }],
      group: ['product_name_snapshot'],
      order: [[literal('total_sold'), 'DESC']],
      limit: 5,
    });

    return {
      period,
      order_count: parseInt(revenueResult?.dataValues?.order_count || '0', 10),
      total_revenue: parseFloat(revenueResult?.dataValues?.total_revenue || '0'),
      avg_order_value: parseFloat(revenueResult?.dataValues?.avg_order_value || '0'),
      pending_orders: pendingCount,
      top_products: topProducts,
    };
  }

  /**
   * Sales chart data — daily revenue for last N days.
   * PRD §5.6 — grafik penjualan berdasarkan rentang waktu.
   */
  async getSalesChart(days = 30) {
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - days);
    startDate.setHours(0, 0, 0, 0);

    const results = await Order.findAll({
      attributes: [
        [fn('DATE', col('created_at')), 'date'],
        [fn('COUNT', col('id')), 'order_count'],
        [fn('SUM', col('total')), 'revenue'],
      ],
      where: {
        status: ['paid', 'processing', 'shipped', 'delivered', 'completed'],
        created_at: { [Op.gte]: startDate },
      },
      group: [fn('DATE', col('created_at'))],
      order: [[fn('DATE', col('created_at')), 'ASC']],
    });

    return results.map((r: any) => ({
      date: r.dataValues.date,
      order_count: parseInt(r.dataValues.order_count, 10),
      revenue: parseFloat(r.dataValues.revenue || '0'),
    }));
  }

  /**
   * Coupon performance report.
   * PRD §5.6 — laporan performa kupon.
   */
  async getCouponReport() {
    return CouponUsage.findAll({
      attributes: [
        'coupon_id',
        [fn('COUNT', col('CouponUsage.id')), 'usage_count'],
      ],
      include: [{ model: Coupon, as: 'coupon', attributes: ['code', 'type', 'value'] }],
      group: ['coupon_id', 'coupon.id'],
      order: [[literal('usage_count'), 'DESC']],
    });
  }
}
