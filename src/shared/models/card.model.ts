import {
  Table,
  Column,
  Model,
  DataType,
  PrimaryKey,
  Default,
  CreatedAt,
  UpdatedAt,
  HasMany,
} from 'sequelize-typescript';
import { Transaction } from './transaction.model';

@Table({
  tableName: 'cards',
  timestamps: true,
})
export class Card extends Model {
  @PrimaryKey
  @Default(DataType.UUIDV4)
  @Column(DataType.UUID)
  id!: string;

  @Column({
    type: DataType.STRING,
    allowNull: false,
    unique: true,
  })
  card_number!: string;

  @Column({
    type: DataType.DECIMAL(10, 2),
    allowNull: false,
    defaultValue: 0,
  })
  card_limit!: number;

  @Column({
    type: DataType.DECIMAL(10, 2),
    allowNull: false,
    defaultValue: 0,
  })
  current_utilization!: number;

  @Column({
    type: DataType.STRING,
    allowNull: false,
  })
  cardholder_id!: string;

  @Column({
    type: DataType.BOOLEAN,
    allowNull: false,
    defaultValue: true,
  })
  is_active!: boolean;

  @HasMany(() => Transaction, { foreignKey: 'card_id', sourceKey: 'card_number' })
  transactions!: Transaction[];

  @CreatedAt
  created_at!: Date;

  @UpdatedAt
  updated_at!: Date;
}