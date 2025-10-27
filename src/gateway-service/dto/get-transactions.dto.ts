import { IsOptional, IsString, IsEnum, IsNumberString } from 'class-validator';
import { Transform } from 'class-transformer';
import { ProcessorType, TransactionStatus } from '../../shared/interfaces/transaction.interface';

export class GetTransactionsQueryDto {
  @IsOptional()
  @IsString()
  card_id?: string;

  @IsOptional()
  @IsEnum(ProcessorType)
  processor?: ProcessorType;

  @IsOptional()
  @IsEnum(TransactionStatus)
  status?: TransactionStatus;

  @IsOptional()
  @Transform(({ value }) => value ? parseInt(value) : 50)
  limit?: number;

  @IsOptional()
  @Transform(({ value }) => value ? parseInt(value) : 0)
  offset?: number;
}