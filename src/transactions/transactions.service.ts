import { Injectable, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { BlockchainService } from '../blockchain/blockchain.service';

@Injectable()
export class TransactionsService {
  constructor(private prisma: PrismaService, private chain: BlockchainService) { }
  async record(dto: { paymentLinkSlug: string; txHash: string; payerWallet: string; amount: string }) {
    const link = await this.prisma.paymentLink.findUnique({ where: { slug: dto.paymentLinkSlug } });
    if (!link || !link.active) throw new BadRequestException('Payment link is invalid');
    const verification = await this.chain.verifyTransaction(dto.txHash);
    if (!verification.confirmed) throw new BadRequestException('Transaction is not confirmed successfully on QIE');
    return this.prisma.paymentTransaction.create({
      data: { paymentLinkId: link.id, txHash: dto.txHash.toLowerCase(), payerWallet: dto.payerWallet.toLowerCase(), amount: dto.amount, status: 'CONFIRMED', chainId: verification.chainId },
    });
  }

  async listForBusiness(businessId: string) {
    return this.prisma.paymentTransaction.findMany({
      where: {
        paymentLink: {
          businessId,
        },
      },
      include: {
        paymentLink: true,
      },
      orderBy: {
        createdAt: 'desc',
      },
    });
  }
}
