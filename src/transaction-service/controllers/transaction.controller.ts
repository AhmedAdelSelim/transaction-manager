import { Controller } from '@nestjs/common';
import { GrpcMethod } from '@nestjs/microservices';
import { TransactionService } from '../services/transaction.service';
import {
  ProcessTransactionRequest,
  ProcessTransactionResponse,
  GetTransactionsRequest,
  GetTransactionsResponse,
} from '../../shared/interfaces/transaction.interface';

@Controller()
export class TransactionController {
  constructor(private readonly transactionService: TransactionService) {}

  @GrpcMethod('TransactionService', 'ProcessTransaction')
  async processTransaction(
    data: ProcessTransactionRequest,
  ): Promise<ProcessTransactionResponse> {
    return this.transactionService.processTransaction(data);
  }

  @GrpcMethod('TransactionService', 'GetTransactions')
  async getTransactions(
    data: GetTransactionsRequest,
  ): Promise<GetTransactionsResponse> {
    return this.transactionService.getTransactions(data);
  }
}