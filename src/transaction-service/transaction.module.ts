import { Module } from '@nestjs/common';
import { SequelizeModule } from '@nestjs/sequelize';
import { BullModule } from '@nestjs/bull';
import { TransactionController } from './controllers/transaction.controller';
import { TransactionService } from './services/transaction.service';
import { TransactionProcessor } from './processors/transaction.processor';
import { EventService } from './services/event.service';
import { CardService } from './services/card.service';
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
      synchronize: true,
    }),
    SequelizeModule.forFeature([Transaction, Card]),
    BullModule.forRoot({
      redis: {
        host: process.env.REDIS_HOST || 'localhost',
        port: parseInt(process.env.REDIS_PORT || '6379'),
      },
    }),
    BullModule.registerQueue({
      name: 'transaction-processing',
    }),
  ],
  controllers: [TransactionController],
  providers: [TransactionService, TransactionProcessor, EventService, CardService],
})
export class TransactionModule {}