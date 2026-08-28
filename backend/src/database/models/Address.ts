import { DataTypes, Model, Optional } from 'sequelize';
import sequelize from '../../database/connection';

export interface AddressAttributes {
  id: string;
  user_id: string;
  label: string;
  recipient: string;
  phone: string;
  address: string;
  city: string;
  province: string;
  postal_code: string;
  is_default: boolean;
  created_at?: Date;
  updated_at?: Date;
}

export interface AddressCreationAttributes extends Optional<AddressAttributes, 'id' | 'is_default'> {}

export class Address extends Model<AddressAttributes, AddressCreationAttributes> implements AddressAttributes {
  public id!: string;
  public user_id!: string;
  public label!: string;
  public recipient!: string;
  public phone!: string;
  public address!: string;
  public city!: string;
  public province!: string;
  public postal_code!: string;
  public is_default!: boolean;
  public readonly created_at!: Date;
  public readonly updated_at!: Date;
}

Address.init(
  {
    id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
    user_id: { type: DataTypes.UUID, allowNull: false },
    label: { type: DataTypes.STRING(50), allowNull: false },
    recipient: { type: DataTypes.STRING(100), allowNull: false },
    phone: { type: DataTypes.STRING(20), allowNull: false },
    address: { type: DataTypes.TEXT, allowNull: false },
    city: { type: DataTypes.STRING(100), allowNull: false },
    province: { type: DataTypes.STRING(100), allowNull: false },
    postal_code: { type: DataTypes.STRING(10), allowNull: false },
    is_default: { type: DataTypes.BOOLEAN, defaultValue: false },
  },
  {
    sequelize,
    tableName: 'addresses',
    indexes: [{ fields: ['user_id'] }],
  }
);

export default Address;
