import { Test, TestingModule } from '@nestjs/testing';
  import { getModelToken } from '@nestjs/sequelize';
  import { getQueueToken } from '@nestjs/bull';
  import { TransactionService } from '../services/transaction.service';
  import { Transaction } from '../../shared/models/transaction.model';
  import { ProcessorType, TransactionType, TransactionStatus } from '../../shared/interfaces/transaction.interface';

  describe('TransactionService', () => {
    let service: TransactionService;
    let mockTransactionModel: any;
    let mockQueue: any;

    beforeEach(async () => {
      mockTransactionModel = {
        findAndCountAll: jest.fn(),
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
        expect(result.message).toBe('Transaction queued for processing');
        expect(mockQueue.add).toHaveBeenCalledWith('process-transaction', request);
      });

      it('should handle queue errors gracefully', async () => {
        const request = {
          processor: ProcessorType.PROCESSOR_2,
          transactionData: JSON.stringify({
            id: '7caacd90-73f8-4e47-bd1f-9d8d89458ef9',
            type: 'ACCOUNT_TRANSACTION_CREATED',
            transaction: {
              id: 'f3dbd518-87da-40ea-b3fb-522cba86afa6',
              type: 'CARD_MASTERCARD_E_COMMERCE',
              dr_cr: 'DEBIT',
              amount: '3124',
              status: 'PENDING',
              details: {
                network: 'MC',
                scheme_mcc: '9399',
                scheme_tx_amount: '3000',
                scheme_tx_currency: '784',
                scheme_billing_amount: '3064',
                scheme_billing_currency: '682',
                scheme_acceptor_id: '900100',
                scheme_acceptor_name: 'SmartDXBGov-RTA',
                scheme_acceptor_country: 'ARE',
                paymentology_tid: '2465530403729673400',
              },
              reference: '2465530403729673400',
              account_id: 'a3c2a78b-587a-4052-a354-47bea047d12c',
              created_at: '2023-10-02T14:44:01.790772Z',
              scheme_merchant_id: '900100',
            },
          }),
        };

        mockQueue.add.mockRejectedValue(new Error('Queue error'));

        const result = await service.processTransaction(request);

        expect(result.success).toBe(false);
        expect(result.transaction_id).toBe('');
        expect(result.message).toBe('Queue error');
      });
    });

    describe('getTransactions', () => {
      it('should return transactions with filters', async () => {
        const mockTransactions = [
          { 
            id: '1', 
            type: TransactionType.AUTHORIZATION,
            status: TransactionStatus.PENDING,
            toJSON: () => ({ 
              id: '1', 
              type: TransactionType.AUTHORIZATION,
              status: TransactionStatus.PENDING 
            }) 
          },
          { 
            id: '2', 
            type: TransactionType.CLEARING,
            status: TransactionStatus.SETTLED,
            toJSON: () => ({ 
              id: '2', 
              type: TransactionType.CLEARING,
              status: TransactionStatus.SETTLED 
            }) 
          },
        ];

        mockTransactionModel.findAndCountAll.mockResolvedValue({
          count: 2,
          rows: mockTransactions,
        });

        const request = {
          card_id: '4111111111111111',
          limit: 10,
          offset: 0,
        };

        const result = await service.getTransactions(request);

        expect(result.transactions).toHaveLength(2);
        expect(result.total).toBe(2);
        expect(mockTransactionModel.findAndCountAll).toHaveBeenCalledWith({
          where: { card_id: '4111111111111111' },
          limit: 10,
          offset: 0,
          order: [['created_at', 'DESC']],
        });
      });

      it('should return transactions with multiple filters', async () => {
        const mockTransactions = [
          { 
            id: '3', 
            toJSON: () => ({ id: '3' }) 
          },
        ];

        mockTransactionModel.findAndCountAll.mockResolvedValue({
          count: 1,
          rows: mockTransactions,
        });

        const request = {
          card_id: '4111111111111111',
          processor: ProcessorType.PROCESSOR_1,
          status: TransactionStatus.SETTLED,
          limit: 5,
          offset: 10,
        };

        const result = await service.getTransactions(request);

        expect(result.transactions).toHaveLength(1);
        expect(result.total).toBe(1);
        expect(mockTransactionModel.findAndCountAll).toHaveBeenCalledWith({
          where: { 
            card_id: '4111111111111111',
            processor: ProcessorType.PROCESSOR_1,
            status: TransactionStatus.SETTLED,
          },
          limit: 5,
          offset: 10,
          order: [['created_at', 'DESC']],
        });
      });

      it('should use default pagination when not provided', async () => {
        mockTransactionModel.findAndCountAll.mockResolvedValue({
          count: 0,
          rows: [],
        });

        const request = {};

        const result = await service.getTransactions(request);

        expect(result.transactions).toHaveLength(0);
        expect(result.total).toBe(0);
        expect(mockTransactionModel.findAndCountAll).toHaveBeenCalledWith({
          where: {},
          limit: 50, // default limit
          offset: 0, // default offset
          order: [['created_at', 'DESC']],
        });
      });
    });
  });