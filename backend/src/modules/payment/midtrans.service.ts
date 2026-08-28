import crypto from 'crypto';
import sequelize from '../../database/connection';
import { Order, OrderItem, OrderStatusHistory, Payment, Invoice, User } from '../../database/models';
import { ApiError } from '../../common/utils/ApiError';
import { config } from '../../common/config';
import { InventoryService } from '../inventory/inventory.service';
import { generateInvoiceNumber } from '../../common/utils/helpers';
import { queueEmail, queueInvoice, queueStockRelease } from '../../common/queue/queue';

const inventoryService = new InventoryService();

// Lazy import to avoid circular deps at startup
const getMidtransSnap = () => {
  try {
    // eslint-disable-next-line @typescript-eslint/no-var-requires
    const midtransClient = require('midtrans-client');
    return new midtransClient.Snap({
      isProduction: config.midtrans.isProduction,
      serverKey: config.midtrans.serverKey,
      clientKey: config.midtrans.clientKey,
    });
  } catch {
    return null;
  }
};

export class MidtransService {

  /**
   * Create a Midtrans Snap transaction.
   * PRD §6.4 — Integrasi Midtrans Snap Sandbox.
   */
  async createTransaction(orderId: string, userId: string) {
    const order = await Order.findByPk(orderId, {
      include: [{ model: User, as: 'user', attributes: ['name', 'email', 'phone'] }],
    });
    if (!order) throw new ApiError(404, 'Order not found');
    if (order.status !== 'pending_payment') throw new ApiError(400, 'Order is not awaiting payment');

    const user = (order as any).user;

    const snap = getMidtransSnap();

    if (!snap || !config.midtrans.serverKey) {
      // Sandbox/dev fallback: return mock token when Midtrans is not configured
      const mockToken = `MOCK-${order.order_number}-${Date.now()}`;
      await Payment.update(
        { snap_token: mockToken, snap_redirect_url: `http://localhost:3000/payment?token=${mockToken}` },
        { where: { order_id: orderId } }
      );
      return { snap_token: mockToken, redirect_url: `http://localhost:3000/payment?token=${mockToken}`, mock: true };
    }

    const parameter = {
      transaction_details: {
        order_id: order.order_number,
        gross_amount: Math.round(Number(order.total)),
      },
      customer_details: {
        first_name: user?.name || 'Customer',
        email: user?.email || '',
        phone: user?.phone || '',
      },
      expiry: {
        unit: 'minutes',
        duration: config.stockReservation.ttlMinutes,
      },
    };

    const snapResponse = await snap.createTransaction(parameter);

    await Payment.update(
      { snap_token: snapResponse.token, snap_redirect_url: snapResponse.redirect_url },
      { where: { order_id: orderId } }
    );

    return { snap_token: snapResponse.token, redirect_url: snapResponse.redirect_url };
  }

  /**
   * Verify Midtrans webhook signature.
   * Signature = SHA512(order_id + status_code + gross_amount + server_key)
   * PRD §6.4 — validasi signature untuk keamanan.
   */
  verifySignature(orderId: string, statusCode: string, grossAmount: string, receivedSignature: string): boolean {
    const hash = crypto
      .createHash('sha512')
      .update(`${orderId}${statusCode}${grossAmount}${config.midtrans.serverKey}`)
      .digest('hex');
    return hash === receivedSignature;
  }

  /**
   * Process Midtrans webhook callback.
   * PRD §6.4 — Idempotency: notifikasi duplikat tidak memproses order dua kali.
   * PRD §6.5 — State machine transitions on payment events.
   */
  async processWebhook(payload: any): Promise<void> {
    const {
      order_id: midtransOrderId, // This is our order_number
      transaction_id,
      transaction_status,
      fraud_status,
      status_code,
      gross_amount,
      signature_key,
      payment_type,
    } = payload;

    // Verify signature
    if (config.midtrans.serverKey) {
      const isValid = this.verifySignature(midtransOrderId, status_code, gross_amount, signature_key);
      if (!isValid) throw new ApiError(401, 'Invalid webhook signature');
    }

    // Find order by order_number
    const order = await Order.findOne({ where: { order_number: midtransOrderId } });
    if (!order) {
      console.warn(`[Webhook] Order not found: ${midtransOrderId}`);
      return;
    }

    // Find payment
    const payment = await Payment.findOne({ where: { order_id: order.id } });
    if (!payment) return;

    // ── IDEMPOTENCY CHECK ─────────────────────────────────────────────────────
    // PRD §6.4 — jika transaction_id sudah diproses, abaikan
    if (payment.transaction_id === transaction_id && payment.status === 'paid') {
      console.log(`[Webhook] Duplicate notification for transaction ${transaction_id}, skipping`);
      return;
    }

    const isSuccess =
      (transaction_status === 'settlement' || transaction_status === 'capture') &&
      (fraud_status === 'accept' || fraud_status === undefined);

    const isExpired = transaction_status === 'expire';
    const isDenied = transaction_status === 'deny' || transaction_status === 'cancel' || transaction_status === 'failure';

    await sequelize.transaction(async (t) => {
      if (isSuccess) {
        // Only process if order is still pending_payment
        if (order.status !== 'pending_payment') return;

        // Update payment
        await payment.update({
          status: 'paid',
          transaction_id,
          payment_type,
          paid_at: new Date(),
          gateway_response: JSON.stringify(payload),
        }, { transaction: t });

        // Update order status
        await order.update({ status: 'paid' }, { transaction: t });

        await OrderStatusHistory.create({
          order_id: order.id,
          status: 'paid',
          note: `Payment confirmed via Midtrans (${payment_type})`,
          changed_by: 'midtrans_webhook',
        }, { transaction: t });

        // Confirm stock sale (move from reserved → sold)
        const orderItems = await OrderItem.findAll({ where: { order_id: order.id }, transaction: t });
        for (const item of orderItems) {
          await inventoryService.confirmSale(item.variant_id, item.quantity, order.id, t);
        }

        // Create invoice placeholder
        const invoiceNumber = generateInvoiceNumber();
        const newInvoice = await Invoice.create({
          order_id: order.id,
          invoice_number: invoiceNumber,
        }, { transaction: t });

        // Queue invoice generation (PDF) — PRD §6.6
        await queueInvoice({ orderId: order.id, invoiceId: newInvoice.id });

        // Queue payment success email — PRD §6.7
        const orderUser = await User.findByPk(order.user_id);
        if (orderUser) {
          await queueEmail({
            type: 'payment_success',
            email: orderUser.email,
            name: orderUser.name,
            orderNumber: order.order_number,
            total: Number(order.total),
          });
        }

        console.log(`[Webhook] Order ${order.order_number} paid. Invoice queued: ${invoiceNumber}`);

      } else if (isExpired) {
        if (!['cancelled', 'expired'].includes(order.status)) {
          await payment.update({ status: 'expired', gateway_response: JSON.stringify(payload) }, { transaction: t });
          await order.update({ status: 'expired' }, { transaction: t });

          await OrderStatusHistory.create({
            order_id: order.id,
            status: 'expired',
            note: 'Payment expired',
            changed_by: 'midtrans_webhook',
          }, { transaction: t });

          // Release stock reservations
          const orderItems = await OrderItem.findAll({ where: { order_id: order.id }, transaction: t });
          for (const item of orderItems) {
            await inventoryService.releaseReservation(item.variant_id, item.quantity, order.id, t);
          }

          // Queue cancellation email
          const expiredUser = await User.findByPk(order.user_id);
          if (expiredUser) {
            await queueEmail({
              type: 'order_cancelled',
              email: expiredUser.email,
              name: expiredUser.name,
              orderNumber: order.order_number,
              reason: 'Payment time expired',
            });
          }
        }

      } else if (isDenied) {
        await payment.update({ status: 'failed', gateway_response: JSON.stringify(payload) }, { transaction: t });
      }
    });
  }
}
