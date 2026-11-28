import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { PrismaModule } from './prisma/prisma.module';
import { BlockchainModule } from './blockchain/blockchain.module';
import { BusinessesModule } from './businesses/businesses.module';
import { PaymentLinksModule } from './payment-links/payment-links.module';
import { TransactionsModule } from './transactions/transactions.module';
import { AppController } from './app.controller';

@Module({
  imports: [ConfigModule.forRoot({ isGlobal: true }), PrismaModule, BlockchainModule, BusinessesModule, PaymentLinksModule, TransactionsModule],
  controllers: [AppController],
})
export class AppModule {}
