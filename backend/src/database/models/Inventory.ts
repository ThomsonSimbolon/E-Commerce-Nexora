import { DataTypes, Model, Optional } from 'sequelize';
import sequelize from '../../database/connection';

export interface InventoryAttributes {
  id: string;
  variant_id: string;
  stock_available: number;
  stock_reserved: number;
  stock_sold: number;
  low_stock_threshold: number;
  created_at?: Date;
  updated_at?: Date;
}

export class Inventory extends Model<InventoryAttributes, Optional<InventoryAttributes, 'id' | 'stock_available' | 'stock_reserved' | 'stock_sold' | 'low_stock_threshold'>> implements InventoryAttributes {
  public id!: string;
  public variant_id!: string;
  public stock_available!: number;
  public stock_reserved!: number;
  public stock_sold!: number;
  public low_stock_threshold!: number;
  public readonly created_at!: Date;
  public readonly updated_at!: Date;
}

Inventory.init(
  {
    id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
    variant_id: { type: DataTypes.UUID, allowNull: false, unique: true },
    stock_available: { type: DataTypes.INTEGER, defaultValue: 0 },
    stock_reserved: { type: DataTypes.INTEGER, defaultValue: 0 },
    stock_sold: { type: DataTypes.INTEGER, defaultValue: 0 },
    low_stock_threshold: { type: DataTypes.INTEGER, defaultValue: 5 },
  },
  {
    sequelize,
    tableName: 'inventories',
    indexes: [{ unique: true, fields: ['variant_id'] }],
  }
);

export default Inventory;
