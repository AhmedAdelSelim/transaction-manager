import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/sequelize';
import { InjectQueue } from '@nestjs/bull';
import { Queue } from 'bull';
import { Transaction } from '../../shared/models/transaction.model';
import {
  ProcessTransactionRequest,
  ProcessTransactionResponse,
  GetTransactionsRequest,
  GetTransactionsResponse,
  TransactionStatus,
} from '../../shared/interfaces/transaction.interface';

@Injectable()
export class TransactionService {
  constructor(
    @InjectModel(Transaction)
    private transactionModel: typeof Transaction,
    @InjectQueue('transaction-processing')
    private transactionQueue: Queue,
  ) {}

  async processTransaction(
    request: ProcessTransactionRequest,
  ): Promise<ProcessTransactionResponse> {
    try {
      console.log('SERVICE DEBUG - Full request:', JSON.stringify(request, null, 2));
      console.log('SERVICE DEBUG - Request keys:', Object.keys(request));
      console.log('SERVICE DEBUG - transactionData type:', typeof request.transactionData);
      
      // Add transaction to processing queue
      const job = await this.transactionQueue.add('process-transaction', request);
      
      return {
        success: true,
        transaction_id: job.id.toString(),
        message: 'Transaction queued for processing',
      };
    } catch (error) {
      return {
        success: false,
        transaction_id: '',
        message: error instanceof Error ? error.message : 'Unknown error occurred',
      };
    }
  }

  async getTransactions(
    request: GetTransactionsRequest,
  ): Promise<GetTransactionsResponse> {
    const { card_id, processor, status, limit = 50, offset = 0 } = request;

    const whereClause: any = {};
    if (card_id) whereClause.card_id = card_id;
    if (processor) whereClause.processor = processor;
    if (status) whereClause.status = status;

    const { rows: transactions, count: total } = await this.transactionModel.findAndCountAll({
      where: whereClause,
      limit,
      offset,
      order: [['created_at', 'DESC']],
    });

    return {
      transactions: transactions.map(t => t.toJSON()),
      total,
    };
  }
}