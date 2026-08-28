import { DataTypes, Model, Optional } from 'sequelize';
import sequelize from '../../database/connection';

export interface CategoryAttributes {
  id: string;
  parent_id?: string | null;
  name: string;
  slug: string;
  description?: string;
  image_url?: string;
  is_active: boolean;
  sort_order: number;
  created_at?: Date;
  updated_at?: Date;
}

export interface CategoryCreationAttributes extends Optional<CategoryAttributes, 'id' | 'is_active' | 'sort_order'> {}

export class Category extends Model<CategoryAttributes, CategoryCreationAttributes> implements CategoryAttributes {
  public id!: string;
  public parent_id?: string | null;
  public name!: string;
  public slug!: string;
  public description?: string;
  public image_url?: string;
  public is_active!: boolean;
  public sort_order!: number;
  public readonly created_at!: Date;
  public readonly updated_at!: Date;
}

Category.init(
  {
    id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
    parent_id: { type: DataTypes.UUID, allowNull: true },
    name: { type: DataTypes.STRING(100), allowNull: false },
    slug: { type: DataTypes.STRING(120), allowNull: false, unique: true },
    description: { type: DataTypes.TEXT, allowNull: true },
    image_url: { type: DataTypes.STRING(500), allowNull: true },
    is_active: { type: DataTypes.BOOLEAN, defaultValue: true },
    sort_order: { type: DataTypes.INTEGER, defaultValue: 0 },
  },
  {
    sequelize,
    tableName: 'categories',
    indexes: [
      { unique: true, fields: ['slug'] },
      { fields: ['parent_id'] },
      { fields: ['is_active'] },
    ],
  }
);

export default Category;
