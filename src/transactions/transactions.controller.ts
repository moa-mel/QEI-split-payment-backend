import { Body, Controller, Get, Param, Post } from '@nestjs/common';
import { IsString, Matches } from 'class-validator';
import { TransactionsService } from './transactions.service';

class RecordTransactionDto {
  @IsString() paymentLinkSlug: string;
  @Matches(/^0x[a-fA-F0-9]{64}$/) txHash: string;
  @Matches(/^0x[a-fA-F0-9]{40}$/) payerWallet: string;
  @IsString() amount: string;
}
@Controller('transactions')
export class TransactionsController {
  constructor(private service: TransactionsService) { }
  @Post('record') record(@Body() dto: RecordTransactionDto) {
    return this.service.record(dto);
  }

  @Get('business/:businessId')
  listForBusiness(@Param('businessId') businessId: string) {
    return this.service.listForBusiness(businessId);
  }
}
