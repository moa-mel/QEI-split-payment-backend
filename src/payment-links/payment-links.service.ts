import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { randomBytes } from 'crypto';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class PaymentLinksService {
  constructor(private prisma: PrismaService) { }
  async create(businessId: string, data: { splitGroupId: string; title: string; amount: string; tokenAddress: string }) {
    const group = await this.prisma.splitGroup.findFirst({ where: { id: data.splitGroupId, businessId } });
    if (!group) throw new NotFoundException('Saved split group metadata not found. Register the on-chain group first.');
    if (!/^\d+(\.\d+)?$/.test(data.amount) || Number(data.amount) <= 0) throw new BadRequestException('Amount must be a positive decimal string');
    return this.prisma.paymentLink.create({ data: { ...data, tokenAddress: data.tokenAddress.toLowerCase(), businessId, slug: randomBytes(8).toString('hex') } });
  }
  
  async get(slug: string) {
    const link = await this.prisma.paymentLink.findUnique({
      where: {
        slug
      },
      include: {
        business: true,
        splitGroup: true
      }
    });
    if (!link || !link.active)
      throw new NotFoundException('Payment link is unavailable');
    return link;
  }

  async list(businessId: string) {
    return this.prisma.paymentLink.findMany({
      where: { businessId },
      include: {
        splitGroup: true,
      },
      orderBy: {
        createdAt: 'desc',
      },
    });
  }
}
