import { Injectable } from '@nestjs/common';
import { Transaction } from '../../shared/models/transaction.model';
import { CardService } from './card.service';
import { TransactionType } from '../../shared/interfaces/transaction.interface';

@Injectable()
export class EventService {
  constructor(private cardService: CardService) {}

  async handleTransactionEvent(transaction: Transaction): Promise<void> {
    switch (transaction.type) {
      case TransactionType.AUTHORIZATION:
        await this.handleAuthorizationEvent(transaction);
        break;
      case TransactionType.CLEARING:
        await this.handleClearingEvent(transaction);
        break;
    }
  }

  private async handleAuthorizationEvent(transaction: Transaction): Promise<void> {
    // Calculate card utilization
    await this.cardService.updateCardUtilization(transaction.card_id, transaction.amount);
    
    // Notify cardholder (placeholder)
    await this.notifyCardholder(transaction);
  }

  private async handleClearingEvent(transaction: Transaction): Promise<void> {
    // Calculate card utilization (final settlement)
    await this.cardService.finalizeCardUtilization(transaction.card_id, transaction.amount);
    
    // Send analytical event (placeholder)
    await this.sendAnalyticalEvent(transaction);
  }

  private async notifyCardholder(transaction: Transaction): Promise<void> {
    // Placeholder for notification service integration
    console.log(`Notifying cardholder for transaction: ${transaction.id}`);
  }

  private async sendAnalyticalEvent(transaction: Transaction): Promise<void> {
    // Placeholder for analytics service integration
    console.log(`Sending analytical event for transaction: ${transaction.id}`);
  }
}