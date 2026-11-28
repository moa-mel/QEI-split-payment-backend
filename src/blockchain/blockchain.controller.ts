import { Controller, Get, Param } from '@nestjs/common';
import { BlockchainService } from './blockchain.service';

@Controller('blockchain')
export class BlockchainController {
  constructor(private readonly blockchain: BlockchainService) {}
  @Get('groups/:id') getGroup(@Param('id') id: string) { return this.blockchain.getGroup(id); }
  @Get('transactions/:hash/verify') verify(@Param('hash') hash: string) { return this.blockchain.verifyTransaction(hash); }
}
