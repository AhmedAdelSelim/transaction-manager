import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/sequelize';
import { Card } from '../../shared/models/card.model';

@Injectable()
export class CardService {
  constructor(
    @InjectModel(Card)
    private cardModel: typeof Card,
  ) {}

  async updateCardUtilization(cardId: string, amount: number): Promise<void> {
    const card = await this.cardModel.findByPk(cardId);
    if (card) {
      await card.update({
        current_utilization: card.current_utilization + amount,
      });
    }
  }

  async finalizeCardUtilization(cardId: string, amount: number): Promise<void> {
    // For clearing transactions, we might need to adjust the utilization
    // This is a simplified implementation
    const card = await this.cardModel.findByPk(cardId);
    if (card) {
      // In a real scenario, you might need more complex logic here
      console.log(`Finalizing utilization for card ${cardId} with amount ${amount}`);
    }
  }

  async getCardUtilization(cardId: string): Promise<{ current: number; limit: number; percentage: number }> {
    const card = await this.cardModel.findByPk(cardId);
    if (!card) {
      throw new Error('Card not found');
    }

    return {
      current: card.current_utilization,
      limit: card.card_limit,
      percentage: (card.current_utilization / card.card_limit) * 100,
    };
  }
}