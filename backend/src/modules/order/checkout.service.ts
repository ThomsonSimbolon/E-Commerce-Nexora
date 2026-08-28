import sequelize from '../../database/connection';
import {
  Cart, CartItem, ProductVariant, Inventory, Product, Address,
  Order, OrderItem, OrderStatusHistory, Payment, Shipment,
  Coupon, User,
} from '../../database/models';
import { ApiError } from '../../common/utils/ApiError';
import { generateOrderNumber } from '../../common/utils/helpers';
import { InventoryService } from '../inventory/inventory.service';
import { CouponService } from '../coupon/coupon.service';
import { ShippingService } from '../shipping/shipping.service';
import { config } from '../../common/config';
import { queueEmail, queueStockRelease } from '../../common/queue/queue';

const inventoryService = new InventoryService();
const couponService = new CouponService();
const shippingService = new ShippingService();

export interface CheckoutDto {
  cart_item_ids: string[];   // partial checkout
  address_id: string;
  courier: string;
  courier_service: string;
  coupon_code?: string;
  notes?: string;
}

export class CheckoutService {

  /**
   * Main checkout flow — executes all steps inside a single DB transaction.
   * PRD §4.4 — 8-step checkout flow with stock reservation.
   *
   * Steps:
   * 1. Validate cart items & address
   * 2. Verify stock availability
   * 3. Reserve stock (SELECT...FOR UPDATE for each variant)
   * 4. Calculate shipping cost
   * 5. Validate & apply coupon (if provided, inside same transaction)
   * 6. Calculate totals (subtotal, discount, shipping, tax, grand total)
   * 7. Create Order + OrderItems + OrderStatusHistory
   * 8. Create Payment record (pending)
   * 9. Return order_id for payment gateway step
   */
  async initiateCheckout(userId: string, dto: CheckoutDto) {
    // ── Pre-transaction validations ───────────────────────────────────────────
    const address = await Address.findOne({ where: { id: dto.address_id, user_id: userId } });
    if (!address) throw new ApiError(404, 'Shipping address not found');

    const cart = await Cart.findOne({
      where: { user_id: userId },
      include: [{
        model: CartItem,
        as: 'items',
        where: { id: dto.cart_item_ids },
        include: [{
          model: ProductVariant,
          as: 'variant',
          include: [
            { model: Inventory, as: 'inventory' },
            { model: Product, as: 'product', attributes: ['id', 'name', 'category_id', 'weight', 'is_active'] },
          ],
        }],
      }],
    });

    if (!cart || !(cart as any).items?.length) {
      throw new ApiError(400, 'No items found in cart for checkout');
    }

    const cartItems: any[] = (cart as any).items;

    // Validate all products are active
    for (const item of cartItems) {
      if (!item.variant?.product?.is_active) {
        throw new ApiError(400, `Product "${item.variant?.product?.name}" is no longer available`);
      }
    }

    // Calculate total weight for shipping
    const totalWeightGrams = cartItems.reduce((sum: number, item: any) => {
      return sum + (item.variant?.product?.weight || 0) * item.quantity;
    }, 0);

    // Calculate shipping cost
    const shippingCost = await shippingService.getShippingCost(
      address.city,
      totalWeightGrams,
      dto.courier,
      dto.courier_service
    );

    // Calculate subtotal
    const subtotal = cartItems.reduce((sum: number, item: any) => {
      const unitPrice = Number(item.variant?.product?.price || 0) + Number(item.variant?.price_adjustment || 0);
      return sum + unitPrice * item.quantity;
    }, 0);

    // ── Execute inside transaction ─────────────────────────────────────────────
    return sequelize.transaction(async (t) => {
      const orderNumber = generateOrderNumber();
      let discount = 0;
      let appliedCouponId: string | null = null;

      // Validate & apply coupon inside transaction (concurrent-safe)
      if (dto.coupon_code) {
        const coupon = await Coupon.findOne({
          where: { code: dto.coupon_code.toUpperCase(), is_active: true },
          transaction: t,
        });

        if (!coupon) throw new ApiError(404, 'Coupon code not found');

        // We need orderId for coupon usage — create order first, then apply
        // This is handled below by passing orderId after order creation
        appliedCouponId = coupon.id;
      }

      // Create order (placeholder, will be finalized after coupon discount calc)
      const order = await Order.create({
        user_id: userId,
        order_number: orderNumber,
        status: 'pending_payment',
        subtotal,
        discount: 0, // placeholder
        shipping_cost: shippingCost,
        tax: 0,
        total: subtotal + shippingCost, // placeholder
        coupon_id: appliedCouponId,
        address_id: dto.address_id,
        payment_expired_at: new Date(Date.now() + config.stockReservation.ttlMinutes * 60 * 1000),
        notes: dto.notes,
      }, { transaction: t });

      // Apply coupon now that we have orderId
      if (appliedCouponId && dto.coupon_code) {
        const checkoutItems = cartItems.map((item: any) => ({
          product_id: item.variant.product.id,
          category_id: item.variant.product.category_id,
          subtotal: (Number(item.variant?.product?.price || 0) + Number(item.variant?.price_adjustment || 0)) * item.quantity,
        }));

        discount = await couponService.applyCoupon(
          appliedCouponId,
          userId,
          order.id,
          subtotal,
          shippingCost,
          checkoutItems,
          t
        );

        const grandTotal = Math.max(0, subtotal - discount + shippingCost);
        await order.update({ discount, total: grandTotal }, { transaction: t });
      }

      // Create order items (with price snapshot)
      for (const item of cartItems) {
        const unitPrice = Number(item.variant?.product?.price || 0) + Number(item.variant?.price_adjustment || 0);

        await OrderItem.create({
          order_id: order.id,
          variant_id: item.variant_id,
          product_name_snapshot: item.variant.product.name,
          sku_snapshot: item.variant.sku,
          variant_name_snapshot: item.variant.name,
          price_snapshot: unitPrice,
          quantity: item.quantity,
          subtotal: unitPrice * item.quantity,
        }, { transaction: t });

        // Reserve stock (SELECT...FOR UPDATE — PRD §6.1)
        await inventoryService.reserveStock(item.variant_id, item.quantity, order.id, t);
      }

      // Create order status history entry
      await OrderStatusHistory.create({
        order_id: order.id,
        status: 'pending_payment',
        note: 'Order created, awaiting payment',
        changed_by: 'system',
      }, { transaction: t });

      // Create payment record
      await Payment.create({
        order_id: order.id,
        gateway: 'midtrans',
        status: 'pending',
        gross_amount: order.total,
      }, { transaction: t });

      // Create shipment record
      await Shipment.create({
        order_id: order.id,
        courier: dto.courier,
        service: dto.courier_service,
        shipping_cost: shippingCost,
        status: 'pending',
      }, { transaction: t });

      // Remove checked-out items from cart
      await CartItem.destroy({
        where: { id: dto.cart_item_ids, cart_id: cart.id },
        transaction: t,
      });

      // Queue delayed stock release job (fires after payment TTL expires)
      // PRD §6.1 — stok otomatis dikembalikan jika reservasi expired
      const releaseItems = cartItems.map((item: any) => ({
        variantId: item.variant_id,
        quantity: item.quantity,
      }));
      const delayMs = config.stockReservation.ttlMinutes * 60 * 1000;
      await queueStockRelease({ orderId: order.id, items: releaseItems }, delayMs);

      // Queue order confirmation email — PRD §6.7
      const orderUser = await User.findByPk(userId, { attributes: ['name', 'email'] });
      if (orderUser) {
        await queueEmail({
          type: 'order_confirmation',
          email: orderUser.email,
          name: orderUser.name,
          orderNumber: order.order_number,
          total: Number(order.total),
        });
      }

      return {
        order_id: order.id,
        order_number: order.order_number,
        subtotal: order.subtotal,
        discount: order.discount,
        shipping_cost: order.shipping_cost,
        total: order.total,
        payment_expired_at: order.payment_expired_at,
      };
    });
  }
}
