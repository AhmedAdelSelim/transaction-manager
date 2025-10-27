import { Controller, Get, Query } from '@nestjs/common';
import { TransactionClientService } from '../services/transaction-client.service';
import { GetTransactionsQueryDto } from '../dto/get-transactions.dto';
import { firstValueFrom } from 'rxjs';

@Controller('transactions')
export class TransactionController {
  constructor(private readonly transactionClient: TransactionClientService) {}

  @Get()
  async getTransactions(@Query() query: GetTransactionsQueryDto) {
    return firstValueFrom(this.transactionClient.getTransactions(query));
  }
}