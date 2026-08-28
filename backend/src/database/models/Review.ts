import { DataTypes, Model, Optional } from 'sequelize';
import sequelize from '../../database/connection';

export interface ReviewAttributes {
  id: string;
  product_id: string;
  user_id: string;
  order_item_id: string;
  rating: number;
  comment?: string;
  image_urls?: string;
  is_visible: boolean;
  created_at?: Date;
  updated_at?: Date;
}

export class Review extends Model<ReviewAttributes, Optional<ReviewAttributes, 'id' | 'is_visible'>> implements ReviewAttributes {
  public id!: string;
  public product_id!: string;
  public user_id!: string;
  public order_item_id!: string;
  public rating!: number;
  public comment?: string;
  public image_urls?: string;
  public is_visible!: boolean;
  public readonly created_at!: Date;
  public readonly updated_at!: Date;
}

Review.init(
  {
    id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
    product_id: { type: DataTypes.UUID, allowNull: false },
    user_id: { type: DataTypes.UUID, allowNull: false },
    order_item_id: { type: DataTypes.UUID, allowNull: false, unique: true },
    rating: { type: DataTypes.TINYINT, allowNull: false, validate: { min: 1, max: 5 } },
    comment: { type: DataTypes.TEXT, allowNull: true },
    image_urls: { type: DataTypes.TEXT, allowNull: true },
    is_visible: { type: DataTypes.BOOLEAN, defaultValue: true },
  },
  {
    sequelize,
    tableName: 'reviews',
    indexes: [
      { fields: ['product_id'] },
      { fields: ['user_id'] },
      { unique: true, fields: ['order_item_id'] },
    ],
  }
);

export interface InvoiceAttributes {
  id: string;
  order_id: string;
  invoice_number: string;
  file_url?: string;
  file_path?: string;
  generated_at?: Date;
  created_at?: Date;
  updated_at?: Date;
}

export class Invoice extends Model<InvoiceAttributes, Optional<InvoiceAttributes, 'id'>> implements InvoiceAttributes {
  public id!: string;
  public order_id!: string;
  public invoice_number!: string;
  public file_url?: string;
  public file_path?: string;
  public generated_at?: Date;
  public readonly created_at!: Date;
  public readonly updated_at!: Date;
}

Invoice.init(
  {
    id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
    order_id: { type: DataTypes.UUID, allowNull: false, unique: true },
    invoice_number: { type: DataTypes.STRING(50), allowNull: false, unique: true },
    file_url: { type: DataTypes.STRING(500), allowNull: true },
    file_path: { type: DataTypes.STRING(500), allowNull: true },
    generated_at: { type: DataTypes.DATE, allowNull: true },
  },
  { sequelize, tableName: 'invoices', indexes: [{ fields: ['order_id'] }] }
);

export interface EmailLogAttributes {
  id: string;
  user_id?: string;
  recipient_email: string;
  type: string;
  status: 'pending' | 'sent' | 'failed';
  error_message?: string;
  sent_at?: Date;
  created_at?: Date;
  updated_at?: Date;
}

export class EmailLog extends Model<EmailLogAttributes, Optional<EmailLogAttributes, 'id' | 'status'>> implements EmailLogAttributes {
  public id!: string;
  public user_id?: string;
  public recipient_email!: string;
  public type!: string;
  public status!: 'pending' | 'sent' | 'failed';
  public error_message?: string;
  public sent_at?: Date;
  public readonly created_at!: Date;
  public readonly updated_at!: Date;
}

EmailLog.init(
  {
    id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
    user_id: { type: DataTypes.UUID, allowNull: true },
    recipient_email: { type: DataTypes.STRING(150), allowNull: false },
    type: { type: DataTypes.STRING(50), allowNull: false },
    status: { type: DataTypes.ENUM('pending', 'sent', 'failed'), defaultValue: 'pending' },
    error_message: { type: DataTypes.TEXT, allowNull: true },
    sent_at: { type: DataTypes.DATE, allowNull: true },
  },
  { sequelize, tableName: 'email_logs', indexes: [{ fields: ['user_id'] }, { fields: ['type'] }] }
);

export default Review;
