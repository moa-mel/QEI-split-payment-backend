import {
  Injectable,
  NotFoundException,
  BadRequestException,
  ConflictException,
} from '@nestjs/common';

import { PrismaService } from '../prisma/prisma.service';
import { BlockchainService } from '../blockchain/blockchain.service';

@Injectable()
export class BusinessesService {
  constructor(
    private prisma: PrismaService,
    private blockchain: BlockchainService,
  ) {}

  async create(data: {
    name: string;
    ownerWallet: string;
  }) {
    const ownerWallet = data.ownerWallet.toLowerCase();

    const existing = await this.prisma.business.findUnique({
      where: { ownerWallet },
    });

    if (existing) return existing;

    try {
      return await this.prisma.business.create({
        data: {
          ...data,
          ownerWallet,
        },
      });
    } catch (error: any) {
      if (error.code === 'P2002') {
        return this.prisma.business.findUniqueOrThrow({
          where: { ownerWallet },
        });
      }

      throw error;
    }
  }

  async getByWallet(wallet: string) {
    const business = await this.prisma.business.findUnique({
      where: {
        ownerWallet: wallet.toLowerCase(),
      },
      include: {
        recipients: true,
        splitGroups: true,
      },
    });

    if (!business) {
      throw new NotFoundException('Business not found');
    }

    return business;
  }

  async get(id: string) {
    const business = await this.prisma.business.findUnique({
      where: { id },
      include: {
        recipients: true,
        splitGroups: true,
      },
    });

    if (!business) {
      throw new NotFoundException('Business not found');
    }

    return business;
  }

  async addRecipient(
    businessId: string,
    data: {
      name: string;
      wallet: string;
      email?: string;
    },
  ) {
    await this.get(businessId);

    return this.prisma.recipient.create({
      data: {
        ...data,
        wallet: data.wallet.toLowerCase(),
        businessId,
      },
    });
  }

  async registerSplitGroup(
    businessId: string,
    data: {
      onChainGroupId: string;
      txHash: string;
    },
  ) {
    const business = await this.get(businessId);

    if (!/^\d+$/.test(data.onChainGroupId)) {
      throw new BadRequestException(
        'Invalid on-chain group ID',
      );
    }

    const tx = await this.blockchain.verifyTransaction(
      data.txHash,
    );

    if (!tx.confirmed) {
      throw new BadRequestException(
        'Split creation transaction is not confirmed',
      );
    }

    const group = await this.blockchain.getGroup(
      data.onChainGroupId,
    );

    if (
      group.business.toLowerCase() !==
      business.ownerWallet.toLowerCase()
    ) {
      throw new ConflictException(
        'This split group does not belong to your business wallet',
      );
    }

    const configuredToken = process.env.TOKEN_ADDRESS;

    if (
      configuredToken &&
      group.token.toLowerCase() !== configuredToken.toLowerCase()
    ) {
      throw new BadRequestException(
        'Split group uses an unexpected token',
      );
    }

    return this.prisma.splitGroup.upsert({
      where: {
        businessId_onChainGroupId: {
          businessId,
          onChainGroupId: data.onChainGroupId,
        },
      },

      create: {
        businessId,
        onChainGroupId: data.onChainGroupId,
        name: group.name,
        tokenAddress: group.token.toLowerCase(),
        splitType:
          Number(group.splitType) === 0
            ? 'PERCENTAGE'
            : 'FIXED',
        txHash: data.txHash,
      },

      update: {
        txHash: data.txHash,
      },
    });
  }
}
