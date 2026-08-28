import sequelize from '../../database/connection';
import {
  Order, OrderItem, OrderStatusHistory, Payment, Shipment, Invoice,
  Address, User, Coupon, ProductVariant, Product,
} from '../../database/models';
import { ApiError } from '../../common/utils/ApiError';
import { InventoryService } from '../inventory/inventory.service';
import { ORDER_TRANSITIONS, OrderStatus } from '../../database/models/Order';
import { Op } from 'sequelize';
import * as fs from 'fs';
import * as path from 'path';

const inventoryService = new InventoryService();

export class OrderService {

  /** Get all orders for a customer with status filter */
  async getUserOrders(userId: string, query: any) {
    const where: any = { user_id: userId };
    if (query.status) where.status = query.status;

    const page = Math.max(1, parseInt(query.page || '1', 10));
    const limit = Math.min(20, parseInt(query.limit || '10', 10));
    const offset = (page - 1) * limit;

    const { rows, count } = await Order.findAndCountAll({
      where,
      order: [['created_at', 'DESC']],
      limit,
      offset,
      include: [
        {
          model: OrderItem,
          as: 'items',
          include: [{
            model: ProductVariant, as: 'variant',
            include: [{ model: Product, as: 'product', attributes: ['id', 'name', 'slug'] }],
          }],
        },
        { model: Payment, as: 'payment', attributes: ['status', 'method', 'paid_at'] },
      ],
      distinct: true,
    });

    return { orders: rows, total: count, page, limit, totalPages: Math.ceil(count / limit) };
  }

  /** Get full order detail including status timeline */
  async getOrderDetail(userId: string, orderId: string) {
    const order = await Order.findOne({
      where: { id: orderId, user_id: userId },
      include: [
        {
          model: OrderItem, as: 'items',
          include: [{
            model: ProductVariant, as: 'variant',
            include: [{ model: Product, as: 'product', attributes: ['id', 'name', 'slug'] }],
          }],
        },
        { model: Address, as: 'address' },
        { model: Coupon, as: 'coupon', attributes: ['code', 'type', 'value'] },
        { model: Payment, as: 'payment' },
        { model: Shipment, as: 'shipment' },
        { model: Invoice, as: 'invoice', attributes: ['invoice_number', 'file_url', 'generated_at'] },
        { model: OrderStatusHistory, as: 'statusHistories', order: [['created_at', 'ASC']] },
      ],
    });

    if (!order) throw new ApiError(404, 'Order not found');
    return order;
  }

  /** Customer cancels order — only allowed when status is 'pending_payment' */
  async cancelOrder(userId: string, orderId: string): Promise<void> {
    const order = await Order.findOne({ where: { id: orderId, user_id: userId } });
    if (!order) throw new ApiError(404, 'Order not found');

    if (order.status !== 'pending_payment') {
      throw new ApiError(400, 'Order can only be cancelled when pending payment');
    }

    await sequelize.transaction(async (t) => {
      // Release stock reservations
      const orderItems = await OrderItem.findAll({ where: { order_id: orderId } });
      for (const item of orderItems) {
        await inventoryService.releaseReservation(item.variant_id, item.quantity, orderId, t);
      }

      await order.update({ status: 'cancelled' }, { transaction: t });
      await OrderStatusHistory.create({
        order_id: orderId,
        status: 'cancelled',
        note: 'Cancelled by customer',
        changed_by: `customer:${userId}`,
      }, { transaction: t });
    });
  }

  /**
   * Customer confirms goods received — transitions delivered → completed.
   * PRD §4.5 — konfirmasi barang diterima.
   */
  async confirmDelivered(userId: string, orderId: string): Promise<void> {
    const order = await Order.findOne({ where: { id: orderId, user_id: userId } });
    if (!order) throw new ApiError(404, 'Order not found');

    if (order.status !== 'delivered') {
      throw new ApiError(400, 'Order must be in delivered status to confirm receipt');
    }

    await order.update({ status: 'completed' });
    await OrderStatusHistory.create({
      order_id: orderId,
      status: 'completed',
      note: 'Customer confirmed receipt',
      changed_by: `customer:${userId}`,
    });
  }

  /** Stream invoice PDF to client */
  async getInvoice(userId: string, orderId: string) {
    const order = await Order.findOne({ where: { id: orderId, user_id: userId } });
    if (!order) throw new ApiError(404, 'Order not found');

    const invoice = await Invoice.findOne({ where: { order_id: orderId } });
    if (!invoice) throw new ApiError(404, 'Invoice not yet generated. Please try again later.');

    if (invoice.file_path && fs.existsSync(invoice.file_path)) {
      return { filePath: invoice.file_path, invoiceNumber: invoice.invoice_number };
    }

    if (invoice.file_url) {
      return { fileUrl: invoice.file_url, invoiceNumber: invoice.invoice_number };
    }

    throw new ApiError(404, 'Invoice file not found');
  }

  // ─── Admin Order Management ──────────────────────────────────────────────────

  async adminListOrders(query: any) {
    const where: any = {};
    if (query.status) where.status = query.status;
    if (query.customer) {
      // search by order_number or customer name/email via join
    }
    if (query.date_from) where.created_at = { ...where.created_at, [Op.gte]: new Date(query.date_from) };
    if (query.date_to) where.created_at = { ...where.created_at, [Op.lte]: new Date(query.date_to) };

    const page = Math.max(1, parseInt(query.page || '1', 10));
    const limit = Math.min(50, parseInt(query.limit || '20', 10));
    const offset = (page - 1) * limit;

    const { rows, count } = await Order.findAndCountAll({
      where,
      order: [['created_at', 'DESC']],
      limit,
      offset,
      include: [
        { model: User, as: 'user', attributes: ['id', 'name', 'email'] },
        { model: Payment, as: 'payment', attributes: ['status', 'method', 'paid_at'] },
      ],
      distinct: true,
    });

    return { orders: rows, total: count, page, limit, totalPages: Math.ceil(count / limit) };
  }

  /** Admin updates order status — state machine validated */
  async adminUpdateStatus(orderId: string, newStatus: OrderStatus, note: string, adminId: string): Promise<Order> {
    const order = await Order.findByPk(orderId);
    if (!order) throw new ApiError(404, 'Order not found');

    const validTransitions = ORDER_TRANSITIONS[order.status];
    if (!validTransitions.includes(newStatus)) {
      throw new ApiError(400, `Invalid transition: ${order.status} → ${newStatus}. Valid: ${validTransitions.join(', ')}`);
    }

    await order.update({ status: newStatus });
    await OrderStatusHistory.create({
      order_id: orderId,
      status: newStatus,
      note,
      changed_by: `admin:${adminId}`,
    });

    return order;
  }

  /** Admin sets tracking number — triggers order → shipped */
  async adminSetTracking(orderId: string, trackingNumber: string, adminId: string): Promise<void> {
    const order = await Order.findByPk(orderId, { include: [{ model: Shipment, as: 'shipment' }] });
    if (!order) throw new ApiError(404, 'Order not found');
    if (order.status !== 'processing') throw new ApiError(400, 'Order must be processing to set tracking');

    const shipment = (order as any).shipment;
    if (shipment) await shipment.update({ tracking_number: trackingNumber, status: 'shipped' });

    await order.update({ status: 'shipped' });
    await OrderStatusHistory.create({
      order_id: orderId,
      status: 'shipped',
      note: `Tracking: ${trackingNumber}`,
      changed_by: `admin:${adminId}`,
    });
  }
}
