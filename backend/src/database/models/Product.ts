import { DataTypes, Model, Optional } from 'sequelize';
import sequelize from '../../database/connection';

export interface ProductAttributes {
  id: string;
  category_id: string;
  name: string;
  slug: string;
  description?: string;
  price: number;
  weight: number;
  is_active: boolean;
  avg_rating: number;
  review_count: number;
  sold_count: number;
  created_at?: Date;
  updated_at?: Date;
}

export interface ProductCreationAttributes extends Optional<ProductAttributes, 'id' | 'is_active' | 'avg_rating' | 'review_count' | 'sold_count'> {}

export class Product extends Model<ProductAttributes, ProductCreationAttributes> implements ProductAttributes {
  public id!: string;
  public category_id!: string;
  public name!: string;
  public slug!: string;
  public description?: string;
  public price!: number;
  public weight!: number;
  public is_active!: boolean;
  public avg_rating!: number;
  public review_count!: number;
  public sold_count!: number;
  public readonly created_at!: Date;
  public readonly updated_at!: Date;
}

Product.init(
  {
    id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
    category_id: { type: DataTypes.UUID, allowNull: false },
    name: { type: DataTypes.STRING(255), allowNull: false },
    slug: { type: DataTypes.STRING(270), allowNull: false, unique: true },
    description: { type: DataTypes.TEXT('long'), allowNull: true },
    price: { type: DataTypes.DECIMAL(15, 2), allowNull: false },
    weight: { type: DataTypes.DECIMAL(8, 2), allowNull: false, comment: 'weight in grams' },
    is_active: { type: DataTypes.BOOLEAN, defaultValue: true },
    avg_rating: { type: DataTypes.DECIMAL(3, 2), defaultValue: 0 },
    review_count: { type: DataTypes.INTEGER, defaultValue: 0 },
    sold_count: { type: DataTypes.INTEGER, defaultValue: 0 },
  },
  {
    sequelize,
    tableName: 'products',
    indexes: [
      { unique: true, fields: ['slug'] },
      { fields: ['category_id'] },
      { fields: ['is_active'] },
      { fields: ['price'] },
      { fields: ['avg_rating'] },
      { type: 'FULLTEXT', fields: ['name', 'description'] },
    ],
  }
);

export default Product;
