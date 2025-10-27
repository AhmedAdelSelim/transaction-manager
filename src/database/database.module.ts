import { Module } from '@nestjs/common';
import { SequelizeModule } from '@nestjs/sequelize';
import { Transaction } from '../shared/models/transaction.model';
import { Card } from '../shared/models/card.model';

@Module({
  imports: [
    SequelizeModule.forRoot({
      dialect: 'postgres',
      host: process.env.DB_HOST || 'localhost',
      port: parseInt(process.env.DB_PORT || '5432'),
      username: process.env.DB_USERNAME || 'postgres',
      password: process.env.DB_PASSWORD || 'password',
      database: process.env.DB_NAME || 'pemo_transactions',
      models: [Transaction, Card],
      autoLoadModels: true,
      synchronize: process.env.NODE_ENV === 'development',
      logging: process.env.NODE_ENV === 'development' ? console.log : false,
    }),
    SequelizeModule.forFeature([Transaction, Card]),
  ],
  exports: [SequelizeModule],
})
export class DatabaseModule {}