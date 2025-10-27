import { Injectable, Inject, OnModuleInit } from '@nestjs/common';
import { ClientGrpc } from '@nestjs/microservices';
import { Observable } from 'rxjs';
import {
  ProcessTransactionRequest,
  ProcessTransactionResponse,
  GetTransactionsRequest,
  GetTransactionsResponse,
} from '../../shared/interfaces/transaction.interface';

interface TransactionGrpcClient {
  processTransaction(request: ProcessTransactionRequest): Observable<ProcessTransactionResponse>;
  getTransactions(request: GetTransactionsRequest): Observable<GetTransactionsResponse>;
}

@Injectable()
export class TransactionGrpcService implements OnModuleInit {
  private transactionService!: TransactionGrpcClient;

  constructor(@Inject('TRANSACTION_SERVICE') private client: ClientGrpc) {}

  onModuleInit() {
    this.transactionService = this.client.getService<TransactionGrpcClient>('TransactionService');
  }

  async processTransaction(request: ProcessTransactionRequest): Promise<ProcessTransactionResponse> {
    return new Promise((resolve, reject) => {
      this.transactionService.processTransaction(request).subscribe({
        next: (response) => resolve(response),
        error: (error) => reject(error),
      });
    });
  }

  async getTransactions(request: GetTransactionsRequest): Promise<GetTransactionsResponse> {
    return new Promise((resolve, reject) => {
      this.transactionService.getTransactions(request).subscribe({
        next: (response) => resolve(response),
        error: (error) => reject(error),
      });
    });
  }
}