import { Injectable, Inject, OnModuleInit } from '@nestjs/common';
import { ClientGrpc } from '@nestjs/microservices';
import { Observable } from 'rxjs';
import {
  ProcessTransactionRequest,
  ProcessTransactionResponse,
  GetTransactionsRequest,
  GetTransactionsResponse,
} from '../../shared/interfaces/transaction.interface';

interface TransactionServiceGrpc {
  processTransaction(data: ProcessTransactionRequest): Observable<ProcessTransactionResponse>;
  getTransactions(data: GetTransactionsRequest): Observable<GetTransactionsResponse>;
}

@Injectable()
export class TransactionClientService implements OnModuleInit {
  private transactionService!: TransactionServiceGrpc;

  constructor(@Inject('TRANSACTION_SERVICE') private client: ClientGrpc) {}

  onModuleInit() {
    this.transactionService = this.client.getService<TransactionServiceGrpc>('TransactionService');
  }

  processTransaction(data: ProcessTransactionRequest): Observable<ProcessTransactionResponse> {
    return this.transactionService.processTransaction(data);
  }

  getTransactions(data: GetTransactionsRequest): Observable<GetTransactionsResponse> {
    return this.transactionService.getTransactions(data);
  }
}