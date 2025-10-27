import { IsNotEmpty, IsObject } from 'class-validator';

export class WebhookDto {
  @IsNotEmpty()
  @IsObject()
  data: any;
}