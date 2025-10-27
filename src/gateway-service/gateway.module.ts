import { Module } from '@nestjs/common';
import { ClientsModule, Transport } from '@nestjs/microservices';
import { WebhookController } from './controllers/webhook.controller';
import { TransactionController } from './controllers/transaction.controller';
import { TransactionClientService } from './services/transaction-client.service';
import { join } from 'path';

@Module({
  imports: [
    ClientsModule.register([
      {
        name: 'TRANSACTION_SERVICE',
        transport: Transport.GRPC,
        options: {
          package: 'transaction',
          protoPath: join(__dirname, '../shared/proto/transaction.proto'),
          url: process.env.TRANSACTION_SERVICE_URL || 'localhost:50051',
        },
      },
    ]),
  ],
  controllers: [WebhookController, TransactionController],
  providers: [TransactionClientService],
})
export class GatewayModule {}