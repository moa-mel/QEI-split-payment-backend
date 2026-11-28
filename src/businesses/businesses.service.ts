import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class BusinessesService {
  constructor(private prisma: PrismaService) {}
  create(data: { name: string; ownerWallet: string }) {
    return this.prisma.business.create({ data: { ...data, ownerWallet: data.ownerWallet.toLowerCase() } });
  }
  async get(id: string) {
    const business = await this.prisma.business.findUnique({ where: { id }, include: { recipients: true, splitGroups: true } });
    if (!business) throw new NotFoundException('Business not found');
    return business;
  }
  async addRecipient(businessId: string, data: { name: string; wallet: string; email?: string }) {
    await this.get(businessId);
    return this.prisma.recipient.create({ data: { ...data, wallet: data.wallet.toLowerCase(), businessId } });
  }
}
