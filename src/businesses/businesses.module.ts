
import { Module } from '@nestjs/common';

import { BlockchainModule } from '../blockchain/blockchain.module';
import { BusinessesController } from './businesses.controller';
import { BusinessesService } from './businesses.service';

@Module({
  imports: [BlockchainModule],
  controllers: [BusinessesController],
  providers: [BusinessesService],
})
export class BusinessesModule {}
