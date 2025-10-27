import {
  Table,
  Column,
  Model,
  DataType,
  PrimaryKey,
  Default,
  CreatedAt,
  UpdatedAt,
  Index,
} from 'sequelize-typescript';
import { TransactionType, TransactionStatus, ProcessorType } from '../../shared/interfaces/transaction.interface';

@Table({
  tableName: 'transactions',
  timestamps: true,
})
export class Transaction extends Model {
  @PrimaryKey
  @Default(DataType.UUIDV4)
  @Column(DataType.UUID)
  id!: string;

  @Column({
    type: DataType.ENUM(...Object.values(TransactionType)),
    allowNull: false,
  })
  type!: TransactionType;

  @Column({
    type: DataType.ENUM(...Object.values(TransactionStatus)),
    allowNull: false,
    defaultValue: TransactionStatus.PENDING,
  })
  status!: TransactionStatus;

  @Index
  @Column({
    type: DataType.ENUM(...Object.values(ProcessorType)),
    allowNull: false,
  })
  processor!: ProcessorType;

  @Column({
    type: DataType.DECIMAL(10, 2),
    allowNull: false,
  })
  amount!: number;

  @Column({
    type: DataType.STRING(3),
    allowNull: false,
  })
  currency!: string;

  @Index
  @Column({
    type: DataType.STRING,
    allowNull: false,
  })
  card_id!: string;

  @Column({
    type: DataType.STRING,
    allowNull: true,
  })
  merchant_id?: string;

  @Index
  @Column({
    type: DataType.STRING,
    allowNull: true,
  })
  external_id?: string; // Original transaction ID from processor

  @Column({
    type: DataType.STRING,
    allowNull: true,
  })
  parent_transaction_id?: string; // For linking clearing to authorization

  @Column({
    type: DataType.JSONB,
    allowNull: false,
  })
  raw_data!: Record<string, any>;

  @CreatedAt
  created_at!: Date;

  @UpdatedAt
  updated_at!: Date;
}