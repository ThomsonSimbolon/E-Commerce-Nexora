import { DataTypes, Model, Optional } from 'sequelize';
import sequelize from '../../database/connection';

export interface CartAttributes {
  id: string;
  user_id: string;
  created_at?: Date;
  updated_at?: Date;
}

export class Cart extends Model<CartAttributes, Optional<CartAttributes, 'id'>> implements CartAttributes {
  public id!: string;
  public user_id!: string;
  public readonly created_at!: Date;
  public readonly updated_at!: Date;
}

Cart.init(
  {
    id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
    user_id: { type: DataTypes.UUID, allowNull: false, unique: true },
  },
  { sequelize, tableName: 'carts' }
);

export interface CartItemAttributes {
  id: string;
  cart_id: string;
  variant_id: string;
  quantity: number;
  created_at?: Date;
  updated_at?: Date;
}

export class CartItem extends Model<CartItemAttributes, Optional<CartItemAttributes, 'id'>> implements CartItemAttributes {
  public id!: string;
  public cart_id!: string;
  public variant_id!: string;
  public quantity!: number;
  public readonly created_at!: Date;
  public readonly updated_at!: Date;
}

CartItem.init(
  {
    id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
    cart_id: { type: DataTypes.UUID, allowNull: false },
    variant_id: { type: DataTypes.UUID, allowNull: false },
    quantity: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 1 },
  },
  {
    sequelize,
    tableName: 'cart_items',
    indexes: [
      { fields: ['cart_id'] },
      { unique: true, fields: ['cart_id', 'variant_id'] },
    ],
  }
);

export interface WishlistAttributes {
  id: string;
  user_id: string;
  product_id: string;
  created_at?: Date;
  updated_at?: Date;
}

export class Wishlist extends Model<WishlistAttributes, Optional<WishlistAttributes, 'id'>> implements WishlistAttributes {
  public id!: string;
  public user_id!: string;
  public product_id!: string;
  public readonly created_at!: Date;
  public readonly updated_at!: Date;
}

Wishlist.init(
  {
    id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
    user_id: { type: DataTypes.UUID, allowNull: false },
    product_id: { type: DataTypes.UUID, allowNull: false },
  },
  {
    sequelize,
    tableName: 'wishlists',
    indexes: [{ unique: true, fields: ['user_id', 'product_id'] }],
  }
);

export default Cart;
