import { Controller, Post, Body, Param, HttpException, HttpStatus } from '@nestjs/common';
import { TransactionClientService } from '../services/transaction-client.service';
import { ProcessorType, ProcessTransactionResponse } from '../../shared/interfaces/transaction.interface';
import { firstValueFrom } from 'rxjs';

@Controller('webhook')
export class WebhookController {
  constructor(private readonly transactionClient: TransactionClientService) {}

  // Main webhook endpoint as specified in requirements
  @Post()
  async receiveWebhook(@Body() transactionData: any): Promise<ProcessTransactionResponse> {
    // Auto-detect processor type based on transaction structure
    const processorType = this.detectProcessorType(transactionData);
    
    if (!processorType) {
      throw new HttpException(
        'Unable to determine processor type from transaction data',
        HttpStatus.BAD_REQUEST,
      );
    }

    const requestData = {
      processor: processorType,
      transactionData: JSON.stringify(transactionData),
    };
    
    console.log('GATEWAY DEBUG - Sending to transaction service:', JSON.stringify(requestData, null, 2));
    
    const result = await firstValueFrom(this.transactionClient.processTransaction(requestData));

    if (!result.success) {
      throw new HttpException(
        result.message || 'Transaction processing failed',
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }

    return result;
  }

  // Specific processor endpoints for explicit routing
  @Post(':processor')
  async receiveWebhookByProcessor(
    @Param('processor') processor: string,
    @Body() transactionData: any,
  ): Promise<ProcessTransactionResponse> {
    const processorType = processor.toLowerCase() as ProcessorType;
    
    if (!Object.values(ProcessorType).includes(processorType)) {
      throw new HttpException(
        `Unknown processor type: ${processor}`,
        HttpStatus.BAD_REQUEST,
      );
    }
    
    const result = await firstValueFrom(this.transactionClient.processTransaction({
      processor: processorType,
      transactionData: JSON.stringify(transactionData),
    }));

    if (!result.success) {
      throw new HttpException(
        result.message || 'Transaction processing failed',
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }

    return result;
  }

  private detectProcessorType(transactionData: any): ProcessorType | null {
    // Processor 1 detection: has message_type field (AUTHORIZATION, CLEARING, etc.)
    // and direct transaction fields like merchant_id, card_id, etc.
    if (transactionData.message_type && transactionData.merchant_id && transactionData.card_id) {
      return ProcessorType.PROCESSOR_1;
    }
    
    // Processor 2 detection: has type field (event type like ACCOUNT_TRANSACTION_CREATED)
    // and nested transaction object
    if (transactionData.type && transactionData.transaction && 
        (transactionData.type.includes('ACCOUNT_TRANSACTION') || 
         transactionData.type.includes('TRANSACTION'))) {
      return ProcessorType.PROCESSOR_2;
    }
    
    return null;
  }
}