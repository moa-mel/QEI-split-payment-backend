import { Injectable, BadRequestException, NotFoundException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { ethers } from 'ethers';
import splitAbi from '../../../shared/split-payment.abi.json';

@Injectable()
export class BlockchainService {
  private provider: ethers.JsonRpcProvider;
  private contract: ethers.Contract;

  constructor(private config: ConfigService) {
    const rpc = this.config.get<string>('QIE_RPC_URL', 'https://rpc4testnet.qie.digital');
    const address = this.config.get<string>('SPLIT_PAYMENT_ADDRESS');
    this.provider = new ethers.JsonRpcProvider(rpc);
    if (address) this.contract = new ethers.Contract(address, splitAbi, this.provider);
  }

  async getGroup(groupId: string) {
    if (!this.contract) throw new BadRequestException('SPLIT_PAYMENT_ADDRESS is not configured');
    try {
      const [group, recipients] = await this.contract.getSplitGroup(BigInt(groupId));
      return {
        id: group.id.toString(), business: group.business, token: group.token,
        primaryRecipient: group.primaryRecipient, name: group.name,
        splitType: Number(group.splitType), active: group.active,
        recipients: recipients.map((r: any) => ({ wallet: r.wallet, value: r.value.toString() })),
      };
    } catch {
      throw new NotFoundException('Split group not found on-chain');
    }
  }

  async verifyTransaction(txHash: string) {
    if (!ethers.isHexString(txHash, 32)) throw new BadRequestException('Invalid transaction hash');
    const receipt = await this.provider.getTransactionReceipt(txHash);
    if (!receipt) return { confirmed: false, status: 'PENDING' };
    return {
      confirmed: receipt.status === 1,
      status: receipt.status === 1 ? 'CONFIRMED' : 'FAILED',
      transactionHash: receipt.hash,
      blockNumber: receipt.blockNumber,
      from: receipt.from,
      to: receipt.to,
      chainId: Number(this.config.get('QIE_CHAIN_ID', '1983')),
    };
  }
}
