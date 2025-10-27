import { Test, TestingModule } from '@nestjs/testing';
import { HttpException } from '@nestjs/common';
import { of } from 'rxjs';
import { WebhookController } from '../controllers/webhook.controller';
import { TransactionClientService } from '../services/transaction-client.service';
import { ProcessTransactionResponse } from '../../shared/interfaces/transaction.interface';

describe('WebhookController', () => {
  let controller: WebhookController;
  let mockTransactionClientService: any;

  beforeEach(async () => {
    mockTransactionClientService = {
      processTransaction: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      controllers: [WebhookController],
      providers: [
        {
          provide: TransactionClientService,
          useValue: mockTransactionClientService,
        },
      ],
    }).compile();

    controller = module.get<WebhookController>(WebhookController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  describe('receiveWebhook', () => {
    it('should process processor 1 webhook successfully', async () => {
      mockTransactionClientService.processTransaction.mockReturnValue(of({
        success: true,
        transaction_id: 'test-id',
      }));

      const body = {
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
      };

      const result = await controller.receiveWebhook(body);

      expect(result.success).toBe(true);
      expect(result.transaction_id).toBe('test-id');
      expect(mockTransactionClientService.processTransaction).toHaveBeenCalled();
    });

    it('should process processor 2 webhook successfully', async () => {
      mockTransactionClientService.processTransaction.mockReturnValue(of({
        success: true,
        transaction_id: 'test-id-2',
      }));

      const body = {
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
      };

      const result = await controller.receiveWebhook(body);

      expect(result.success).toBe(true);
      expect(result.transaction_id).toBe('test-id-2');
    });

    it('should throw error for unknown processor type', async () => {
      const body = {
        unknown_field: 'value',
      };

      await expect(controller.receiveWebhook(body)).rejects.toThrow(HttpException);
    });

    it('should handle processing failures', async () => {
      mockTransactionClientService.processTransaction.mockReturnValue(of({
        success: false,
        message: 'Processing failed',
      }));

      const body = {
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
      };

      await expect(controller.receiveWebhook(body)).rejects.toThrow(HttpException);
    });
  });

  describe('receiveWebhookByProcessor', () => {
    it('should process webhook with explicit processor type', async () => {
      mockTransactionClientService.processTransaction.mockReturnValue(of({
        success: true,
        transaction_id: 'explicit-test-id',
      }));

      const body = {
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
      };

      const result = await controller.receiveWebhookByProcessor('processor_1', body);

      expect(result.success).toBe(true);
      expect(result.transaction_id).toBe('explicit-test-id');
      expect(mockTransactionClientService.processTransaction).toHaveBeenCalledWith({
        processor: 'processor_1',
        transactionData: JSON.stringify(body),
      });
    });

    it('should throw error for invalid processor type', async () => {
      const body = {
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
      };

      await expect(controller.receiveWebhookByProcessor('invalid_processor', body))
        .rejects.toThrow(HttpException);
    });
  });
});