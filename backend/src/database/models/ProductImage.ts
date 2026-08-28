import { DataTypes, Model, Optional } from 'sequelize';
import sequelize from '../../database/connection';

export interface ProductImageAttributes {
  id: string;
  product_id: string;
  url: string;
  alt_text?: string;
  is_primary: boolean;
  sort_order: number;
  created_at?: Date;
  updated_at?: Date;
}

export class ProductImage extends Model<ProductImageAttributes, Optional<ProductImageAttributes, 'id' | 'is_primary' | 'sort_order'>> implements ProductImageAttributes {
  public id!: string;
  public product_id!: string;
  public url!: string;
  public alt_text?: string;
  public is_primary!: boolean;
  public sort_order!: number;
  public readonly created_at!: Date;
  public readonly updated_at!: Date;
}

ProductImage.init(
  {
    id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
    product_id: { type: DataTypes.UUID, allowNull: false },
    url: { type: DataTypes.STRING(500), allowNull: false },
    alt_text: { type: DataTypes.STRING(255), allowNull: true },
    is_primary: { type: DataTypes.BOOLEAN, defaultValue: false },
    sort_order: { type: DataTypes.INTEGER, defaultValue: 0 },
  },
  {
    sequelize,
    tableName: 'product_images',
    indexes: [{ fields: ['product_id'] }],
  }
);

export default ProductImage;
