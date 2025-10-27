export enum TransactionType {
  AUTHORIZATION = 'authorization',
  CLEARING = 'clearing'
}

export enum TransactionStatus {
  PENDING = 'pending',
  SETTLED = 'settled',
  FAILED = 'failed'
}

export enum ProcessorType {
  PROCESSOR_1 = 'processor_1',
  PROCESSOR_2 = 'processor_2'
}

export interface BaseTransaction {
  id: string;
  type: TransactionType;
  status: TransactionStatus;
  processor: ProcessorType;
  amount: number;
  currency: string;
  card_id: string;
  merchant_id?: string;
  created_at: Date;
  updated_at: Date;
  raw_data: Record<string, any>;
}

export interface Processor1Transaction {
  id: string;
  message_type: 'AUTHORIZATION' | 'CLEARING';
  transaction_type: string;
  transaction_amount: number;
  transaction_currency: string;
  billing_amount: number;
  billing_currency: string;
  card_id: string;
  card_last4_digits: string;
  card_first6_digits: string;
  merchant_id: string;
  merchant_name: string;
  merchant_country: string;
  network: string;
  status_code: string;
  status_description: string;
  transaction_timestamp: string;
  parent_transaction_id?: string; // For clearing transactions
  user_id: string;
  account_id1: string;
  [key: string]: any; // For additional fields
}

export interface Processor2Transaction {
  id: string;
  type: string; // Event type like 'ACCOUNT_TRANSACTION_CREATED' or 'ACCOUNT_TRANSACTION_POSTED'
  created_at?: string;
  transaction: {
    id: string;
    type: string;
    dr_cr: string;
    amount: string;
    status: string;
    details: {
      network: string;
      scheme_mcc: string;
      scheme_tx_amount: string;
      scheme_tx_currency: string;
      scheme_billing_amount: string;
      scheme_billing_currency: string;
      scheme_acceptor_id: string;
      scheme_acceptor_name: string;
      scheme_acceptor_country: string;
      paymentology_tid: string;
      [key: string]: any;
    };
    reference: string;
    account_id: string;
    created_at: string;
    updated_at?: string;
    posted_at?: string;
    scheme_merchant_id: string;
    [key: string]: any;
  };
  [key: string]: any;
}

export interface ProcessTransactionRequest {
  processor: ProcessorType;
  transactionData: string; // JSON string as defined in gRPC proto
}

export interface ProcessTransactionResponse {
  success: boolean;
  transaction_id: string;
  message?: string;
}

export interface GetTransactionsRequest {
  card_id?: string;
  processor?: ProcessorType;
  status?: TransactionStatus;
  limit?: number;
  offset?: number;
}

export interface GetTransactionsResponse {
  transactions: BaseTransaction[];
  total: number;
}