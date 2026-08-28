import { DataTypes, Model, Optional } from 'sequelize';
import sequelize from '../../database/connection';

export type CouponType = 'percentage' | 'fixed' | 'free_shipping';

export interface CouponAttributes {
  id: string;
  code: string;
  type: CouponType;
  value: number;
  min_purchase: number;
  quota: number | null;
  quota_per_user: number | null;
  used_count: number;
  applicable_category_id?: string | null;
  applicable_product_id?: string | null;
  start_date?: Date | null;
  end_date?: Date | null;
  is_active: boolean;
  created_at?: Date;
  updated_at?: Date;
}

export class Coupon extends Model<CouponAttributes, Optional<CouponAttributes, 'id' | 'used_count' | 'is_active' | 'min_purchase'>> implements CouponAttributes {
  public id!: string;
  public code!: string;
  public type!: CouponType;
  public value!: number;
  public min_purchase!: number;
  public quota!: number | null;
  public quota_per_user!: number | null;
  public used_count!: number;
  public applicable_category_id?: string | null;
  public applicable_product_id?: string | null;
  public start_date?: Date | null;
  public end_date?: Date | null;
  public is_active!: boolean;
  public readonly created_at!: Date;
  public readonly updated_at!: Date;
}

Coupon.init(
  {
    id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
    code: { type: DataTypes.STRING(50), allowNull: false, unique: true },
    type: { type: DataTypes.ENUM('percentage', 'fixed', 'free_shipping'), allowNull: false },
    value: { type: DataTypes.DECIMAL(15, 2), allowNull: false },
    min_purchase: { type: DataTypes.DECIMAL(15, 2), defaultValue: 0 },
    quota: { type: DataTypes.INTEGER, allowNull: true },
    quota_per_user: { type: DataTypes.INTEGER, allowNull: true },
    used_count: { type: DataTypes.INTEGER, defaultValue: 0 },
    applicable_category_id: { type: DataTypes.UUID, allowNull: true },
    applicable_product_id: { type: DataTypes.UUID, allowNull: true },
    start_date: { type: DataTypes.DATE, allowNull: true },
    end_date: { type: DataTypes.DATE, allowNull: true },
    is_active: { type: DataTypes.BOOLEAN, defaultValue: true },
  },
  {
    sequelize,
    tableName: 'coupons',
    indexes: [{ unique: true, fields: ['code'] }, { fields: ['is_active'] }],
  }
);

export interface CouponUsageAttributes {
  id: string;
  coupon_id: string;
  user_id: string;
  order_id: string;
  created_at?: Date;
  updated_at?: Date;
}

export class CouponUsage extends Model<CouponUsageAttributes, Optional<CouponUsageAttributes, 'id'>> implements CouponUsageAttributes {
  public id!: string;
  public coupon_id!: string;
  public user_id!: string;
  public order_id!: string;
  public readonly created_at!: Date;
  public readonly updated_at!: Date;
}

CouponUsage.init(
  {
    id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
    coupon_id: { type: DataTypes.UUID, allowNull: false },
    user_id: { type: DataTypes.UUID, allowNull: false },
    order_id: { type: DataTypes.UUID, allowNull: false },
  },
  {
    sequelize,
    tableName: 'coupon_usages',
    indexes: [
      { fields: ['coupon_id'] },
      { fields: ['user_id'] },
      { fields: ['coupon_id', 'user_id'] },
    ],
  }
);

export default Coupon;
