import { Body, Controller, Get, Param, Post } from '@nestjs/common';
import { IsString, Matches } from 'class-validator';
import { PaymentLinksService } from './payment-links.service';

class CreatePaymentLinkDto {
  @IsString() splitGroupId: string;
  @IsString() title: string;
  @IsString() amount: string;
  @Matches(/^0x[a-fA-F0-9]{40}$/) tokenAddress: string;
}
@Controller()
export class PaymentLinksController {
  constructor(private service: PaymentLinksService) { }
  @Post('businesses/:businessId/payment-links')
  create(@Param('businessId') id: string, @Body() dto: CreatePaymentLinkDto) {
    return this.service.create(id, dto);
  }

  @Get('payment-links/:slug')
  get(@Param('slug') slug: string) {
    return this.service.get(slug);
  }

  @Get('businesses/:businessId/payment-links')
  list(@Param('businessId') id: string) {
    return this.service.list(id);
  }
}
