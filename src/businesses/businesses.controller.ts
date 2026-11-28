import { Body, Controller, Get, Param, Post } from '@nestjs/common';
import { IsEmail, IsOptional, IsString, Matches } from 'class-validator';
import { BusinessesService } from './businesses.service';

class CreateBusinessDto {
  @IsString() name: string;
  @Matches(/^0x[a-fA-F0-9]{40}$/) ownerWallet: string;
}
class CreateRecipientDto {
  @IsString() name: string;
  @Matches(/^0x[a-fA-F0-9]{40}$/) wallet: string;
  @IsOptional() @IsEmail() email?: string;
}

@Controller('businesses')
export class BusinessesController {
  constructor(private service: BusinessesService) {}
  @Post() create(@Body() dto: CreateBusinessDto) { return this.service.create(dto); }
  @Get(':id') get(@Param('id') id: string) { return this.service.get(id); }
  @Post(':id/recipients') addRecipient(@Param('id') id: string, @Body() dto: CreateRecipientDto) { return this.service.addRecipient(id, dto); }
}
