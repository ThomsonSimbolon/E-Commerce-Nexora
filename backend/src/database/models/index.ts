// Central model exports and associations setup
import { User } from './User';
import { Address } from './Address';
import { Category } from './Category';
import { Product } from './Product';
import { ProductVariant } from './ProductVariant';
import { ProductImage } from './ProductImage';
import { Inventory } from './Inventory';
import { StockLedger } from './StockLedger';
import { Cart, CartItem, Wishlist } from './Cart';
import { Coupon, CouponUsage } from './Coupon';
import { Order, OrderItem, OrderStatusHistory } from './Order';
import { Payment, Shipment, Refund } from './Payment';
import { Review, Invoice, EmailLog } from './Review';

// ─── User Associations ───────────────────────────────────────────
User.hasMany(Address, { foreignKey: 'user_id', as: 'addresses' });
Address.belongsTo(User, { foreignKey: 'user_id', as: 'user' });

User.hasOne(Cart, { foreignKey: 'user_id', as: 'cart' });
Cart.belongsTo(User, { foreignKey: 'user_id', as: 'user' });

User.hasMany(Order, { foreignKey: 'user_id', as: 'orders' });
Order.belongsTo(User, { foreignKey: 'user_id', as: 'user' });

User.hasMany(Review, { foreignKey: 'user_id', as: 'reviews' });
Review.belongsTo(User, { foreignKey: 'user_id', as: 'user' });

User.hasMany(Wishlist, { foreignKey: 'user_id', as: 'wishlists' });
Wishlist.belongsTo(User, { foreignKey: 'user_id', as: 'user' });

// ─── Category Associations ────────────────────────────────────────
Category.hasMany(Category, { foreignKey: 'parent_id', as: 'children' });
Category.belongsTo(Category, { foreignKey: 'parent_id', as: 'parent' });
Category.hasMany(Product, { foreignKey: 'category_id', as: 'products' });
Product.belongsTo(Category, { foreignKey: 'category_id', as: 'category' });

// ─── Product Associations ─────────────────────────────────────────
Product.hasMany(ProductVariant, { foreignKey: 'product_id', as: 'variants' });
ProductVariant.belongsTo(Product, { foreignKey: 'product_id', as: 'product' });

Product.hasMany(ProductImage, { foreignKey: 'product_id', as: 'images' });
ProductImage.belongsTo(Product, { foreignKey: 'product_id', as: 'product' });

Product.hasMany(Review, { foreignKey: 'product_id', as: 'reviews' });
Review.belongsTo(Product, { foreignKey: 'product_id', as: 'product' });

Product.hasMany(Wishlist, { foreignKey: 'product_id', as: 'wishlists' });
Wishlist.belongsTo(Product, { foreignKey: 'product_id', as: 'product' });

// ─── Variant Associations ─────────────────────────────────────────
ProductVariant.hasOne(Inventory, { foreignKey: 'variant_id', as: 'inventory' });
Inventory.belongsTo(ProductVariant, { foreignKey: 'variant_id', as: 'variant' });

ProductVariant.hasMany(StockLedger, { foreignKey: 'variant_id', as: 'stockLedgers' });
StockLedger.belongsTo(ProductVariant, { foreignKey: 'variant_id', as: 'variant' });

// ─── Cart Associations ────────────────────────────────────────────
Cart.hasMany(CartItem, { foreignKey: 'cart_id', as: 'items' });
CartItem.belongsTo(Cart, { foreignKey: 'cart_id', as: 'cart' });
CartItem.belongsTo(ProductVariant, { foreignKey: 'variant_id', as: 'variant' });

// ─── Order Associations ───────────────────────────────────────────
Order.belongsTo(Address, { foreignKey: 'address_id', as: 'address' });
Order.belongsTo(Coupon, { foreignKey: 'coupon_id', as: 'coupon' });
Order.hasMany(OrderItem, { foreignKey: 'order_id', as: 'items' });
OrderItem.belongsTo(Order, { foreignKey: 'order_id', as: 'order' });
OrderItem.belongsTo(ProductVariant, { foreignKey: 'variant_id', as: 'variant' });

Order.hasMany(OrderStatusHistory, { foreignKey: 'order_id', as: 'statusHistories' });
OrderStatusHistory.belongsTo(Order, { foreignKey: 'order_id', as: 'order' });

Order.hasOne(Payment, { foreignKey: 'order_id', as: 'payment' });
Payment.belongsTo(Order, { foreignKey: 'order_id', as: 'order' });

Order.hasOne(Shipment, { foreignKey: 'order_id', as: 'shipment' });
Shipment.belongsTo(Order, { foreignKey: 'order_id', as: 'order' });

Order.hasMany(Refund, { foreignKey: 'order_id', as: 'refunds' });
Refund.belongsTo(Order, { foreignKey: 'order_id', as: 'order' });

Order.hasOne(Invoice, { foreignKey: 'order_id', as: 'invoice' });
Invoice.belongsTo(Order, { foreignKey: 'order_id', as: 'order' });

// ─── Review Associations ──────────────────────────────────────────
Review.belongsTo(OrderItem, { foreignKey: 'order_item_id', as: 'orderItem' });
OrderItem.hasOne(Review, { foreignKey: 'order_item_id', as: 'review' });

// ─── Coupon Associations ──────────────────────────────────────────
Coupon.hasMany(CouponUsage, { foreignKey: 'coupon_id', as: 'usages' });
CouponUsage.belongsTo(Coupon, { foreignKey: 'coupon_id', as: 'coupon' });
CouponUsage.belongsTo(User, { foreignKey: 'user_id', as: 'user' });
CouponUsage.belongsTo(Order, { foreignKey: 'order_id', as: 'order' });

export {
  User, Address, Category, Product, ProductVariant, ProductImage,
  Inventory, StockLedger, Cart, CartItem, Wishlist,
  Coupon, CouponUsage, Order, OrderItem, OrderStatusHistory,
  Payment, Shipment, Refund, Review, Invoice, EmailLog,
};
