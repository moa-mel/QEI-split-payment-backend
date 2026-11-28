
import {
  Body,
  Controller,
  Get,
  Param,
  Post,
} from '@nestjs/common';

import {
  IsEmail,
  IsOptional,
  IsString,
  Matches,
} from 'class-validator';

import { BusinessesService } from './businesses.service';

class CreateBusinessDto {
  @IsString()
  name: string;

  @Matches(/^0x[a-fA-F0-9]{40}$/)
  ownerWallet: string;
}

class CreateRecipientDto {
  @IsString()
  name: string;

  @Matches(/^0x[a-fA-F0-9]{40}$/)
  wallet: string;

  @IsOptional()
  @IsEmail()
  email?: string;
}

class RegisterSplitGroupDto {
  @IsString()
  onChainGroupId: string;

  @Matches(/^0x[a-fA-F0-9]{64}$/)
  txHash: string;
}

@Controller('businesses')
export class BusinessesController {
  constructor(private service: BusinessesService) {}

  @Post()
  create(@Body() dto: CreateBusinessDto) {
    return this.service.create(dto);
  }

  @Get('wallet/:wallet')
  getByWallet(@Param('wallet') wallet: string) {
    return this.service.getByWallet(wallet);
  }

  @Get(':id')
  get(@Param('id') id: string) {
    return this.service.get(id);
  }

  @Post(':id/recipients')
  addRecipient(
    @Param('id') id: string,
    @Body() dto: CreateRecipientDto,
  ) {
    return this.service.addRecipient(id, dto);
  }

  @Post(':id/split-groups')
  registerSplitGroup(
    @Param('id') id: string,
    @Body() dto: RegisterSplitGroupDto,
  ) {
    return this.service.registerSplitGroup(id, dto);
  }
}
