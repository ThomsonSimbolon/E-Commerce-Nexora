import { DataTypes, Model, Optional } from 'sequelize';
import sequelize from '../../database/connection';

export type PaymentStatus = 'pending' | 'paid' | 'failed' | 'expired' | 'refunded';

export interface PaymentAttributes {
  id: string;
  order_id: string;
  gateway: string;
  method?: string;
  status: PaymentStatus;
  gross_amount: number;
  transaction_id?: string;
  snap_token?: string;
  snap_redirect_url?: string;
  payment_type?: string;
  paid_at?: Date;
  gateway_response?: string;
  created_at?: Date;
  updated_at?: Date;
}

export class Payment extends Model<PaymentAttributes, Optional<PaymentAttributes, 'id' | 'status'>> implements PaymentAttributes {
  public id!: string;
  public order_id!: string;
  public gateway!: string;
  public method?: string;
  public status!: PaymentStatus;
  public gross_amount!: number;
  public transaction_id?: string;
  public snap_token?: string;
  public snap_redirect_url?: string;
  public payment_type?: string;
  public paid_at?: Date;
  public gateway_response?: string;
  public readonly created_at!: Date;
  public readonly updated_at!: Date;
}

Payment.init(
  {
    id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
    order_id: { type: DataTypes.UUID, allowNull: false, unique: true },
    gateway: { type: DataTypes.STRING(50), allowNull: false },
    method: { type: DataTypes.STRING(50), allowNull: true },
    status: {
      type: DataTypes.ENUM('pending', 'paid', 'failed', 'expired', 'refunded'),
      defaultValue: 'pending',
    },
    gross_amount: { type: DataTypes.DECIMAL(15, 2), allowNull: false },
    transaction_id: { type: DataTypes.STRING(255), allowNull: true, unique: true },
    snap_token: { type: DataTypes.TEXT, allowNull: true },
    snap_redirect_url: { type: DataTypes.TEXT, allowNull: true },
    payment_type: { type: DataTypes.STRING(50), allowNull: true },
    paid_at: { type: DataTypes.DATE, allowNull: true },
    gateway_response: { type: DataTypes.TEXT, allowNull: true },
  },
  {
    sequelize,
    tableName: 'payments',
    indexes: [
      { fields: ['order_id'] },
      { fields: ['transaction_id'] },
      { fields: ['status'] },
    ],
  }
);

export interface ShipmentAttributes {
  id: string;
  order_id: string;
  courier: string;
  service: string;
  tracking_number?: string;
  shipping_cost: number;
  estimated_days?: number;
  status: string;
  created_at?: Date;
  updated_at?: Date;
}

export class Shipment extends Model<ShipmentAttributes, Optional<ShipmentAttributes, 'id' | 'status'>> implements ShipmentAttributes {
  public id!: string;
  public order_id!: string;
  public courier!: string;
  public service!: string;
  public tracking_number?: string;
  public shipping_cost!: number;
  public estimated_days?: number;
  public status!: string;
  public readonly created_at!: Date;
  public readonly updated_at!: Date;
}

Shipment.init(
  {
    id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
    order_id: { type: DataTypes.UUID, allowNull: false, unique: true },
    courier: { type: DataTypes.STRING(50), allowNull: false },
    service: { type: DataTypes.STRING(50), allowNull: false },
    tracking_number: { type: DataTypes.STRING(100), allowNull: true },
    shipping_cost: { type: DataTypes.DECIMAL(15, 2), allowNull: false },
    estimated_days: { type: DataTypes.INTEGER, allowNull: true },
    status: { type: DataTypes.STRING(50), defaultValue: 'pending' },
  },
  { sequelize, tableName: 'shipments', indexes: [{ fields: ['order_id'] }] }
);

export interface RefundAttributes {
  id: string;
  order_id: string;
  payment_id: string;
  amount: number;
  reason?: string;
  status: 'pending' | 'approved' | 'rejected' | 'completed';
  gateway_refund_id?: string;
  requested_by?: string;
  created_at?: Date;
  updated_at?: Date;
}

export class Refund extends Model<RefundAttributes, Optional<RefundAttributes, 'id' | 'status'>> implements RefundAttributes {
  public id!: string;
  public order_id!: string;
  public payment_id!: string;
  public amount!: number;
  public reason?: string;
  public status!: 'pending' | 'approved' | 'rejected' | 'completed';
  public gateway_refund_id?: string;
  public requested_by?: string;
  public readonly created_at!: Date;
  public readonly updated_at!: Date;
}

Refund.init(
  {
    id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
    order_id: { type: DataTypes.UUID, allowNull: false },
    payment_id: { type: DataTypes.UUID, allowNull: false },
    amount: { type: DataTypes.DECIMAL(15, 2), allowNull: false },
    reason: { type: DataTypes.TEXT, allowNull: true },
    status: { type: DataTypes.ENUM('pending', 'approved', 'rejected', 'completed'), defaultValue: 'pending' },
    gateway_refund_id: { type: DataTypes.STRING(255), allowNull: true },
    requested_by: { type: DataTypes.STRING(100), allowNull: true },
  },
  { sequelize, tableName: 'refunds', indexes: [{ fields: ['order_id'] }] }
);

export default Payment;
