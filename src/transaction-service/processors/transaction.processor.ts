import { Process, Processor } from '@nestjs/bull';
import { Job } from 'bull';
import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/sequelize';
import { Transaction } from '../../shared/models/transaction.model';
import { EventService } from '../services/event.service';
import {
  ProcessTransactionRequest,
  ProcessorType,
  TransactionType,
  TransactionStatus,
  Processor1Transaction,
  Processor2Transaction,
} from '../../shared/interfaces/transaction.interface';

@Processor('transaction-processing')
@Injectable()
export class TransactionProcessor {
  constructor(
    @InjectModel(Transaction)
    private transactionModel: typeof Transaction,
    private eventService: EventService,
  ) {}

  @Process('process-transaction')
  async handleTransactionProcessing(job: Job<ProcessTransactionRequest>) {
    try {
      const { processor, transactionData } = job.data;

      // Parse transactionData if it's a JSON string (from gRPC)
      const parsedData = typeof transactionData === 'string'
        ? JSON.parse(transactionData)
        : transactionData;
        
      console.log('DEBUG - Processor:', processor);
      console.log('DEBUG - Raw transactionData:', transactionData);
      console.log('DEBUG - Parsed data:', JSON.stringify(parsedData, null, 2));
      
      const normalizedTransaction = this.normalizeTransaction(processor, parsedData);
      
      // Check for existing transaction (for clearing transactions)
      let transaction: Transaction;
      
      if (normalizedTransaction.type === TransactionType.CLEARING) {
        transaction = await this.handleClearingTransaction(normalizedTransaction);
      } else {
        transaction = await this.handleAuthorizationTransaction(normalizedTransaction);
      }

      // Emit events based on transaction type
      await this.eventService.handleTransactionEvent(transaction);

      return { success: true, transaction_id: transaction.id };
    } catch (error) {
      console.error('Transaction processing failed:', error);
      // Return failure result instead of throwing to prevent job retry loops
      return { 
        success: false, 
        transaction_id: '', 
        error: error instanceof Error ? error.message : 'Unknown error occurred' 
      };
    }
  }

  private async handleAuthorizationTransaction(transactionData: Partial<Transaction>): Promise<Transaction> {
    return this.transactionModel.create({
      ...transactionData,
      status: TransactionStatus.PENDING,
    });
  }

  private async handleClearingTransaction(transactionData: Partial<Transaction>): Promise<Transaction> {
    // For Processor 1, find by parent_external_id
    // For Processor 2, find by external_id (same ID for both auth and clearing)
    let existingTransaction: Transaction | null = null;

    if (transactionData.processor === ProcessorType.PROCESSOR_1) {
      // Only search if parent_external_id exists
      if (transactionData.parent_external_id) {
        existingTransaction = await this.transactionModel.findOne({
          where: { external_id: transactionData.parent_external_id },
        });
      }
    } else {
      // Only search if external_id exists
      if (transactionData.external_id) {
        existingTransaction = await this.transactionModel.findOne({
          where: { external_id: transactionData.external_id },
        });
      }
    }

    if (existingTransaction) {
      // Update existing authorization transaction
      await existingTransaction.update({
        status: TransactionStatus.SETTLED,
        raw_data: {
          ...(existingTransaction.raw_data as Record<string, any>),
          clearing_data: transactionData.raw_data,
        },
      });
      return existingTransaction;
    } else {
      // Create new transaction if authorization not found
      return this.transactionModel.create({
        ...transactionData,
        status: TransactionStatus.SETTLED,
      });
    }
  }

  private normalizeTransaction(
    processor: ProcessorType,
    transactionData: Processor1Transaction | Processor2Transaction,
  ): Partial<Transaction> {
    if (processor === ProcessorType.PROCESSOR_1) {
      const data = transactionData as Processor1Transaction;
      return {
        external_id: data.id,
        parent_external_id: data.parent_transaction_id,
        type: data.message_type === 'AUTHORIZATION' ? TransactionType.AUTHORIZATION : TransactionType.CLEARING,
        processor: ProcessorType.PROCESSOR_1,
        amount: data.transaction_amount,
        currency: data.transaction_currency,
        card_id: data.card_id,
        merchant_id: data.merchant_id,
        raw_data: data,
      };
    } else {
      const data = transactionData as Processor2Transaction;
      const transaction = data.transaction;
      return {
        external_id: transaction.id,
        type: data.type.includes('CREATED') ? TransactionType.AUTHORIZATION : TransactionType.CLEARING,
        processor: ProcessorType.PROCESSOR_2,
        amount: parseFloat(transaction.amount),
        currency: this.getCurrencyFromCode(transaction.details.scheme_billing_currency),
        card_id: transaction.account_id, // Using account_id as card identifier
        merchant_id: transaction.scheme_merchant_id,
        raw_data: data,
      };
    }
  }

  private getCurrencyFromCode(currencyCode: string): string {
    // Common currency code mappings
    const currencyMap: Record<string, string> = {
      '784': 'AED', // UAE Dirham
      '840': 'USD', // US Dollar
      '978': 'EUR', // Euro
      '826': 'GBP', // British Pound
      '682': 'SAR', // Saudi Riyal
    };
    
    return currencyMap[currencyCode] || currencyCode;
  }
}