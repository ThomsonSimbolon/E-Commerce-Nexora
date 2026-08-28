import { DataTypes, Model, Optional } from 'sequelize';
import sequelize from '../../database/connection';

export type OrderStatus =
  | 'pending_payment'
  | 'paid'
  | 'processing'
  | 'shipped'
  | 'delivered'
  | 'completed'
  | 'cancelled'
  | 'expired'
  | 'refunded';

// Valid state machine transitions
export const ORDER_TRANSITIONS: Record<OrderStatus, OrderStatus[]> = {
  pending_payment: ['paid', 'cancelled', 'expired'],
  paid: ['processing', 'cancelled'],
  processing: ['shipped', 'cancelled'],
  shipped: ['delivered'],
  delivered: ['completed'],
  completed: [],
  cancelled: [],
  expired: [],
  refunded: [],
};

export interface OrderAttributes {
  id: string;
  user_id: string;
  order_number: string;
  status: OrderStatus;
  subtotal: number;
  discount: number;
  shipping_cost: number;
  tax: number;
  total: number;
  coupon_id?: string | null;
  address_id: string;
  payment_expired_at?: Date | null;
  notes?: string;
  created_at?: Date;
  updated_at?: Date;
}

export class Order extends Model<OrderAttributes, Optional<OrderAttributes, 'id' | 'discount' | 'shipping_cost' | 'tax'>> implements OrderAttributes {
  public id!: string;
  public user_id!: string;
  public order_number!: string;
  public status!: OrderStatus;
  public subtotal!: number;
  public discount!: number;
  public shipping_cost!: number;
  public tax!: number;
  public total!: number;
  public coupon_id?: string | null;
  public address_id!: string;
  public payment_expired_at?: Date | null;
  public notes?: string;
  public readonly created_at!: Date;
  public readonly updated_at!: Date;
}

Order.init(
  {
    id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
    user_id: { type: DataTypes.UUID, allowNull: false },
    order_number: { type: DataTypes.STRING(50), allowNull: false, unique: true },
    status: {
      type: DataTypes.ENUM('pending_payment', 'paid', 'processing', 'shipped', 'delivered', 'completed', 'cancelled', 'expired', 'refunded'),
      defaultValue: 'pending_payment',
    },
    subtotal: { type: DataTypes.DECIMAL(15, 2), allowNull: false },
    discount: { type: DataTypes.DECIMAL(15, 2), defaultValue: 0 },
    shipping_cost: { type: DataTypes.DECIMAL(15, 2), defaultValue: 0 },
    tax: { type: DataTypes.DECIMAL(15, 2), defaultValue: 0 },
    total: { type: DataTypes.DECIMAL(15, 2), allowNull: false },
    coupon_id: { type: DataTypes.UUID, allowNull: true },
    address_id: { type: DataTypes.UUID, allowNull: false },
    payment_expired_at: { type: DataTypes.DATE, allowNull: true },
    notes: { type: DataTypes.TEXT, allowNull: true },
  },
  {
    sequelize,
    tableName: 'orders',
    indexes: [
      { unique: true, fields: ['order_number'] },
      { fields: ['user_id'] },
      { fields: ['status'] },
      { fields: ['created_at'] },
    ],
  }
);

export interface OrderItemAttributes {
  id: string;
  order_id: string;
  variant_id: string;
  product_name_snapshot: string;
  sku_snapshot: string;
  variant_name_snapshot: string;
  price_snapshot: number;
  quantity: number;
  subtotal: number;
  has_reviewed: boolean;
  created_at?: Date;
  updated_at?: Date;
}

export class OrderItem extends Model<OrderItemAttributes, Optional<OrderItemAttributes, 'id' | 'has_reviewed'>> implements OrderItemAttributes {
  public id!: string;
  public order_id!: string;
  public variant_id!: string;
  public product_name_snapshot!: string;
  public sku_snapshot!: string;
  public variant_name_snapshot!: string;
  public price_snapshot!: number;
  public quantity!: number;
  public subtotal!: number;
  public has_reviewed!: boolean;
  public readonly created_at!: Date;
  public readonly updated_at!: Date;
}

OrderItem.init(
  {
    id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
    order_id: { type: DataTypes.UUID, allowNull: false },
    variant_id: { type: DataTypes.UUID, allowNull: false },
    product_name_snapshot: { type: DataTypes.STRING(255), allowNull: false },
    sku_snapshot: { type: DataTypes.STRING(100), allowNull: false },
    variant_name_snapshot: { type: DataTypes.STRING(100), allowNull: false },
    price_snapshot: { type: DataTypes.DECIMAL(15, 2), allowNull: false },
    quantity: { type: DataTypes.INTEGER, allowNull: false },
    subtotal: { type: DataTypes.DECIMAL(15, 2), allowNull: false },
    has_reviewed: { type: DataTypes.BOOLEAN, defaultValue: false },
  },
  {
    sequelize,
    tableName: 'order_items',
    indexes: [{ fields: ['order_id'] }, { fields: ['variant_id'] }],
  }
);

export interface OrderStatusHistoryAttributes {
  id: string;
  order_id: string;
  status: OrderStatus;
  note?: string;
  changed_by?: string;
  created_at?: Date;
  updated_at?: Date;
}

export class OrderStatusHistory extends Model<OrderStatusHistoryAttributes, Optional<OrderStatusHistoryAttributes, 'id'>> implements OrderStatusHistoryAttributes {
  public id!: string;
  public order_id!: string;
  public status!: OrderStatus;
  public note?: string;
  public changed_by?: string;
  public readonly created_at!: Date;
  public readonly updated_at!: Date;
}

OrderStatusHistory.init(
  {
    id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
    order_id: { type: DataTypes.UUID, allowNull: false },
    status: {
      type: DataTypes.ENUM('pending_payment', 'paid', 'processing', 'shipped', 'delivered', 'completed', 'cancelled', 'expired', 'refunded'),
      allowNull: false,
    },
    note: { type: DataTypes.TEXT, allowNull: true },
    changed_by: { type: DataTypes.STRING(100), allowNull: true },
  },
  {
    sequelize,
    tableName: 'order_status_histories',
    indexes: [{ fields: ['order_id'] }],
  }
);

export default Order;
