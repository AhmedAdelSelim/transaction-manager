import { Test, TestingModule } from '@nestjs/testing';
import { getModelToken } from '@nestjs/sequelize';
import { getQueueToken } from '@nestjs/bull';
import { TransactionService } from '../transaction.service';
import { Transaction } from '../../../shared/models/transaction.model';
import { ProcessorType, TransactionType } from '../../../shared/interfaces/transaction.interface';

describe('TransactionService', () => {
  let service: TransactionService;
  let mockTransactionModel: any;
  let mockQueue: any;

  beforeEach(async () => {
    mockTransactionModel = {
      findAndCountAll: jest.fn(),
      create: jest.fn(),
      findOne: jest.fn(),
    };

    mockQueue = {
      add: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        TransactionService,
        {
          provide: getModelToken(Transaction),
          useValue: mockTransactionModel,
        },
        {
          provide: getQueueToken('transaction-processing'),
          useValue: mockQueue,
        },
      ],
    }).compile();

    service = module.get<TransactionService>(TransactionService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('processTransaction', () => {
    it('should queue transaction for processing', async () => {
      const request = {
        processor: ProcessorType.PROCESSOR_1,
        transactionData: JSON.stringify({
          id: '2035ed99-38ab-4a42-8125-fcbd906dba7a',
          message_type: 'AUTHORIZATION',
          transaction_type: 'PURCHASE',
          transaction_amount: 2425,
          transaction_currency: 'AED',
          billing_amount: 245,
          billing_currency: 'AED',
          card_id: '21407f60-ff6d-40b9-9798-3c77496982f6',
          card_last4_digits: '3014',
          card_first6_digits: '123456',
          merchant_id: 'DPBF70N6PGMGOEZ',
          merchant_name: 'SP SOFTWARESTORE',
          merchant_country: 'USA',
          network: 'MASTERCARD',
          status_code: '0000',
          status_description: 'Transaction approved',
          transaction_timestamp: '2024-06-04T08:27:44.410Z',
          user_id: '7398d3a1-cf56-469b-ade8-cb86263560b2',
          account_id1: 'pemo27105551',
        }),
      };

      mockQueue.add.mockResolvedValue({ id: 'job-123' });

      const result = await service.processTransaction({
        processor: ProcessorType.PROCESSOR_1,
        transactionData: JSON.stringify({
          id: '2035ed99-38ab-4a42-8125-fcbd906dba7a',
          message_type: 'AUTHORIZATION' as const,
          transaction_type: 'PURCHASE',
          transaction_amount: 2425,
          transaction_currency: 'AED',
          billing_amount: 245,
          billing_currency: 'AED',
          card_id: '21407f60-ff6d-40b9-9798-3c77496982f6',
          card_last4_digits: '3014',
          card_first6_digits: '123456',
          merchant_id: 'DPBF70N6PGMGOEZ',
          merchant_name: 'SP SOFTWARESTORE',
          merchant_country: 'USA',
          network: 'MASTERCARD',
          status_code: '0000',
          status_description: 'Transaction approved',
          transaction_timestamp: '2024-06-04T08:27:44.410Z',
          user_id: '7398d3a1-cf56-469b-ade8-cb86263560b2',
          account_id1: 'pemo27105551',
        }),
      });

      expect(result.success).toBe(true);
      expect(result.transaction_id).toBe('job-123');
      expect(mockQueue.add).toHaveBeenCalledWith('process-transaction', request);
    });
  });

  describe('getTransactions', () => {
    it('should return paginated transactions', async () => {
      const mockTransactions = [
        {
          id: '1',
          type: TransactionType.AUTHORIZATION,
          amount: 100,
          toJSON: () => ({ id: '1', type: TransactionType.AUTHORIZATION, amount: 100 }),
        },
      ];

      mockTransactionModel.findAndCountAll.mockResolvedValue({
        rows: mockTransactions,
        count: 1,
      });

      const result = await service.getTransactions({
        limit: 10,
        offset: 0,
      });

      expect(result.transactions).toHaveLength(1);
      expect(result.total).toBe(1);
    });
  });
});