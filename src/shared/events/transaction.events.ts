export enum TransactionEventType {
  AUTHORIZATION_PROCESSED = 'authorization.processed',
  CLEARING_PROCESSED = 'clearing.processed',
  TRANSACTION_FAILED = 'transaction.failed',
  CARD_UTILIZATION_UPDATED = 'card.utilization.updated',
  CARDHOLDER_NOTIFICATION = 'cardholder.notification',
  ANALYTICAL_EVENT = 'analytical.event'
}

export interface TransactionEvent {
  type: TransactionEventType;
  transaction_id: string;
  card_id: string;
  timestamp: Date;
  data: Record<string, any>;
}

export interface CardUtilizationEvent extends TransactionEvent {
  type: TransactionEventType.CARD_UTILIZATION_UPDATED;
  data: {
    previous_utilization: number;
    new_utilization: number;
    card_limit: number;
    amount: number;
  };
}

export interface CardholderNotificationEvent extends TransactionEvent {
  type: TransactionEventType.CARDHOLDER_NOTIFICATION;
  data: {
    notification_type: 'authorization' | 'clearing';
    amount: number;
    merchant_id: string;
    currency: string;
  };
}

export interface AnalyticalEvent extends TransactionEvent {
  type: TransactionEventType.ANALYTICAL_EVENT;
  data: {
    transaction_type: string;
    amount: number;
    currency: string;
    merchant_id: string;
    processor: string;
  };
}