import sequelize from '../../database/connection';
import { Cart, CartItem, ProductVariant, Inventory, Product, ProductImage } from '../../database/models';
import { ApiError } from '../../common/utils/ApiError';

export class CartService {

  /** Get or create cart for user, include full item details */
  async getCart(userId: string) {
    const [cart] = await Cart.findOrCreate({ where: { user_id: userId } });

    const cartWithItems = await Cart.findByPk(cart.id, {
      include: [{
        model: CartItem,
        as: 'items',
        include: [{
          model: ProductVariant,
          as: 'variant',
          include: [
            {
              model: Product,
              as: 'product',
              attributes: ['id', 'name', 'slug', 'price', 'is_active'],
              include: [{ model: ProductImage, as: 'images', where: { is_primary: true }, required: false, limit: 1 }],
            },
            { model: Inventory, as: 'inventory', attributes: ['stock_available'] },
          ],
        }],
      }],
    });

    return cartWithItems;
  }

  /** Add item to cart. If item already exists, increment quantity */
  async addToCart(userId: string, variantId: string, quantity: number) {
    if (quantity < 1) throw new ApiError(400, 'Quantity must be at least 1');

    // Validate variant & stock
    const variant = await ProductVariant.findOne({
      where: { id: variantId, is_active: true },
      include: [
        { model: Inventory, as: 'inventory' },
        { model: Product, as: 'product', where: { is_active: true } },
      ],
    });
    if (!variant) throw new ApiError(404, 'Product variant not found or unavailable');

    const available = (variant as any).inventory?.stock_available ?? 0;
    if (available < quantity) {
      throw new ApiError(400, `Only ${available} units available`);
    }

    const [cart] = await Cart.findOrCreate({ where: { user_id: userId } });

    const [cartItem, created] = await CartItem.findOrCreate({
      where: { cart_id: cart.id, variant_id: variantId },
      defaults: { cart_id: cart.id, variant_id: variantId, quantity },
    });

    if (!created) {
      const newQty = cartItem.quantity + quantity;
      if (newQty > available) {
        throw new ApiError(400, `Cannot add ${quantity} more. Only ${available - cartItem.quantity} units remaining`);
      }
      await cartItem.update({ quantity: newQty });
    }

    return this.getCart(userId);
  }

  /** Update cart item quantity */
  async updateCartItem(userId: string, itemId: string, quantity: number) {
    if (quantity < 1) throw new ApiError(400, 'Quantity must be at least 1');

    const cart = await Cart.findOne({ where: { user_id: userId } });
    if (!cart) throw new ApiError(404, 'Cart not found');

    const cartItem = await CartItem.findOne({
      where: { id: itemId, cart_id: cart.id },
      include: [{
        model: ProductVariant, as: 'variant',
        include: [{ model: Inventory, as: 'inventory' }],
      }],
    });
    if (!cartItem) throw new ApiError(404, 'Cart item not found');

    const available = (cartItem as any).variant?.inventory?.stock_available ?? 0;
    if (quantity > available) {
      throw new ApiError(400, `Only ${available} units available`);
    }

    await cartItem.update({ quantity });
    return this.getCart(userId);
  }

  /** Remove a single item from cart */
  async removeCartItem(userId: string, itemId: string) {
    const cart = await Cart.findOne({ where: { user_id: userId } });
    if (!cart) throw new ApiError(404, 'Cart not found');

    const deleted = await CartItem.destroy({ where: { id: itemId, cart_id: cart.id } });
    if (!deleted) throw new ApiError(404, 'Cart item not found');

    return this.getCart(userId);
  }

  /** Clear entire cart */
  async clearCart(userId: string): Promise<void> {
    const cart = await Cart.findOne({ where: { user_id: userId } });
    if (cart) {
      await CartItem.destroy({ where: { cart_id: cart.id } });
    }
  }

  /**
   * Merge guest items (sent from frontend localStorage) into DB cart.
   * Called after user logs in. Guest items are an array of { variantId, quantity }.
   * PRD §4.3 — cart merge on login.
   */
  async mergeGuestCart(userId: string, guestItems: { variantId: string; quantity: number }[]) {
    if (!guestItems?.length) return this.getCart(userId);

    const [cart] = await Cart.findOrCreate({ where: { user_id: userId } });

    for (const { variantId, quantity } of guestItems) {
      // Validate variant exists and has stock
      const variant = await ProductVariant.findOne({
        where: { id: variantId, is_active: true },
        include: [{ model: Inventory, as: 'inventory' }],
      });
      if (!variant) continue;

      const available = (variant as any).inventory?.stock_available ?? 0;
      const safeQty = Math.min(quantity, available);
      if (safeQty < 1) continue;

      const [existing] = await CartItem.findOrCreate({
        where: { cart_id: cart.id, variant_id: variantId },
        defaults: { cart_id: cart.id, variant_id: variantId, quantity: safeQty },
      });

      if (existing && !existing.isNewRecord) {
        const newQty = Math.min(existing.quantity + safeQty, available);
        await existing.update({ quantity: newQty });
      }
    }

    return this.getCart(userId);
  }
}
