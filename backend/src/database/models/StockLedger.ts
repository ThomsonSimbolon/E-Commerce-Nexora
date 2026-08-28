import { DataTypes, Model, Optional } from 'sequelize';
import sequelize from '../../database/connection';

export type StockLedgerType = 'in' | 'out' | 'reserve' | 'release' | 'adjustment';

export interface StockLedgerAttributes {
  id: string;
  variant_id: string;
  type: StockLedgerType;
  quantity: number;
  stock_before: number;
  stock_after: number;
  reference_id?: string;
  reference_type?: string;
  note?: string;
  created_at?: Date;
  updated_at?: Date;
}

export class StockLedger extends Model<StockLedgerAttributes, Optional<StockLedgerAttributes, 'id'>> implements StockLedgerAttributes {
  public id!: string;
  public variant_id!: string;
  public type!: StockLedgerType;
  public quantity!: number;
  public stock_before!: number;
  public stock_after!: number;
  public reference_id?: string;
  public reference_type?: string;
  public note?: string;
  public readonly created_at!: Date;
  public readonly updated_at!: Date;
}

StockLedger.init(
  {
    id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
    variant_id: { type: DataTypes.UUID, allowNull: false },
    type: { type: DataTypes.ENUM('in', 'out', 'reserve', 'release', 'adjustment'), allowNull: false },
    quantity: { type: DataTypes.INTEGER, allowNull: false },
    stock_before: { type: DataTypes.INTEGER, allowNull: false },
    stock_after: { type: DataTypes.INTEGER, allowNull: false },
    reference_id: { type: DataTypes.UUID, allowNull: true },
    reference_type: { type: DataTypes.STRING(50), allowNull: true },
    note: { type: DataTypes.TEXT, allowNull: true },
  },
  {
    sequelize,
    tableName: 'stock_ledgers',
    indexes: [
      { fields: ['variant_id'] },
      { fields: ['reference_id', 'reference_type'] },
    ],
  }
);

export default StockLedger;
