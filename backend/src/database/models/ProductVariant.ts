import { DataTypes, Model, Optional } from 'sequelize';
import sequelize from '../../database/connection';

export interface ProductVariantAttributes {
  id: string;
  product_id: string;
  sku: string;
  name: string;
  price_adjustment: number;
  is_active: boolean;
  created_at?: Date;
  updated_at?: Date;
}

export interface ProductVariantCreationAttributes extends Optional<ProductVariantAttributes, 'id' | 'price_adjustment' | 'is_active'> {}

export class ProductVariant extends Model<ProductVariantAttributes, ProductVariantCreationAttributes> implements ProductVariantAttributes {
  public id!: string;
  public product_id!: string;
  public sku!: string;
  public name!: string;
  public price_adjustment!: number;
  public is_active!: boolean;
  public readonly created_at!: Date;
  public readonly updated_at!: Date;
}

ProductVariant.init(
  {
    id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
    product_id: { type: DataTypes.UUID, allowNull: false },
    sku: { type: DataTypes.STRING(100), allowNull: false, unique: true },
    name: { type: DataTypes.STRING(100), allowNull: false },
    price_adjustment: { type: DataTypes.DECIMAL(15, 2), defaultValue: 0 },
    is_active: { type: DataTypes.BOOLEAN, defaultValue: true },
  },
  {
    sequelize,
    tableName: 'product_variants',
    indexes: [
      { unique: true, fields: ['sku'] },
      { fields: ['product_id'] },
    ],
  }
);

export default ProductVariant;
