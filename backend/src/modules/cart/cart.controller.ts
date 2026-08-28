import { Request, Response, NextFunction } from 'express';
import { CartService } from './cart.service';
import { WishlistService } from './wishlist.service';
import { sendSuccess } from '../../common/utils/response';
import { AuthRequest } from '../../common/middleware/auth.middleware';

const cartService = new CartService();
const wishlistService = new WishlistService();

export class CartController {
  // ─── Cart ─────────────────────────────────────────────────────────────────

  async getCart(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      const cart = await cartService.getCart(req.user!.id);
      sendSuccess(res, cart);
    } catch (e) { next(e); }
  }

  async addToCart(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      const { variant_id, quantity = 1 } = req.body;
      const cart = await cartService.addToCart(req.user!.id, variant_id, Number(quantity));
      sendSuccess(res, cart, 'Item added to cart');
    } catch (e) { next(e); }
  }

  async updateCartItem(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      const cart = await cartService.updateCartItem(req.user!.id, req.params.itemId, Number(req.body.quantity));
      sendSuccess(res, cart, 'Cart updated');
    } catch (e) { next(e); }
  }

  async removeCartItem(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      const cart = await cartService.removeCartItem(req.user!.id, req.params.itemId);
      sendSuccess(res, cart, 'Item removed');
    } catch (e) { next(e); }
  }

  async clearCart(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      await cartService.clearCart(req.user!.id);
      sendSuccess(res, null, 'Cart cleared');
    } catch (e) { next(e); }
  }

  async mergeGuestCart(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      const { items } = req.body; // [{ variantId, quantity }]
      const cart = await cartService.mergeGuestCart(req.user!.id, items);
      sendSuccess(res, cart, 'Cart merged');
    } catch (e) { next(e); }
  }

  // ─── Wishlist ─────────────────────────────────────────────────────────────

  async getWishlist(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      const list = await wishlistService.getWishlist(req.user!.id);
      sendSuccess(res, list);
    } catch (e) { next(e); }
  }

  async addToWishlist(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      const { product_id } = req.body;
      const { item, created } = await wishlistService.addToWishlist(req.user!.id, product_id);
      sendSuccess(res, item, created ? 'Added to wishlist' : 'Already in wishlist', created ? 201 : 200);
    } catch (e) { next(e); }
  }

  async removeFromWishlist(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      await wishlistService.removeFromWishlist(req.user!.id, req.params.productId);
      sendSuccess(res, null, 'Removed from wishlist');
    } catch (e) { next(e); }
  }

  async moveToCart(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      const { variant_id, quantity = 1 } = req.body;
      const item = await wishlistService.moveToCart(req.user!.id, req.params.productId, variant_id, Number(quantity));
      sendSuccess(res, item, 'Moved to cart');
    } catch (e) { next(e); }
  }
}
