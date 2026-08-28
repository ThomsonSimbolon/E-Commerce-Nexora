import { Cart, Wishlist, CartItem, Product, ProductImage, ProductVariant, Inventory } from '../../database/models';
import { ApiError } from '../../common/utils/ApiError';

export class WishlistService {

  async getWishlist(userId: string) {
    return Wishlist.findAll({
      where: { user_id: userId },
      include: [{
        model: Product,
        as: 'product',
        where: { is_active: true },
        required: true,
        include: [
          { model: ProductImage, as: 'images', where: { is_primary: true }, required: false, limit: 1 },
          {
            model: ProductVariant, as: 'variants',
            where: { is_active: true }, required: false,
            include: [{ model: Inventory, as: 'inventory', attributes: ['stock_available'] }],
          },
        ],
      }],
      order: [['created_at', 'DESC']],
    });
  }

  async addToWishlist(userId: string, productId: string) {
    const product = await Product.findOne({ where: { id: productId, is_active: true } });
    if (!product) throw new ApiError(404, 'Product not found');

    const [item, created] = await Wishlist.findOrCreate({
      where: { user_id: userId, product_id: productId },
    });

    return { item, created };
  }

  async removeFromWishlist(userId: string, productId: string) {
    const deleted = await Wishlist.destroy({ where: { user_id: userId, product_id: productId } });
    if (!deleted) throw new ApiError(404, 'Wishlist item not found');
  }

  /** Move wishlist item to cart — add to cart then remove from wishlist */
  async moveToCart(userId: string, productId: string, variantId: string, quantity = 1) {
    // Validate variant belongs to product and has stock
    const variant = await ProductVariant.findOne({
      where: { id: variantId, product_id: productId, is_active: true },
      include: [{ model: Inventory, as: 'inventory' }],
    });
    if (!variant) throw new ApiError(404, 'Variant not found for this product');

    const available = (variant as any).inventory?.stock_available ?? 0;
    if (available < quantity) throw new ApiError(400, `Only ${available} units available`);

    const [cart] = await Cart.findOrCreate({ where: { user_id: userId } });
    const [cartItem, created] = await CartItem.findOrCreate({
      where: { cart_id: cart.id, variant_id: variantId },
      defaults: { cart_id: cart.id, variant_id: variantId, quantity },
    });

    if (!created) {
      const newQty = Math.min(cartItem.quantity + quantity, available);
      await cartItem.update({ quantity: newQty });
    }

    // Remove from wishlist
    await Wishlist.destroy({ where: { user_id: userId, product_id: productId } });

    return cartItem;
  }
}
