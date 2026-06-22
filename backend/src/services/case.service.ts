import prisma from '../utils/prisma';
import { AppError } from '../utils/errors';

export class CaseService {
  async getCases() {
    return prisma.case.findMany({
      where: { active: true },
      include: {
        items: {
          orderBy: { weight: 'desc' },
        },
      },
    });
  }

  async getCaseBySlug(slug: string) {
    const caseItem = await prisma.case.findUnique({
      where: { slug },
      include: {
        items: {
          orderBy: { weight: 'desc' },
        },
      },
    });
    if (!caseItem) {
      throw new AppError('Case not found', 404, 'NOT_FOUND');
    }
    return caseItem;
  }

  async openCase(userId: string, caseId: string) {
    const caseItem = await prisma.case.findUnique({
      where: { id: caseId },
      include: { items: true },
    });
    if (!caseItem) {
      throw new AppError('Case not found', 404, 'NOT_FOUND');
    }

    const wallet = await prisma.wallet.findUnique({ where: { userId } });
    if (!wallet) {
      throw new AppError('Wallet not found', 404, 'NOT_FOUND');
    }
    if (wallet.balance < caseItem.price) {
      throw new AppError('Insufficient balance', 400, 'INSUFFICIENT_BALANCE');
    }

    const winningItem = this.weightedRandom(caseItem.items);

    const roll = Math.random() * 100;

    const [openHistory, inventoryItem, updatedWallet] = await prisma.$transaction([
      prisma.openHistory.create({
        data: {
          userId,
          caseId: caseItem.id,
          caseItemId: winningItem.id,
          roll,
        },
      }),
      prisma.inventoryItem.create({
        data: {
          userId,
          caseItemId: winningItem.id,
        },
        include: {
          caseItem: true,
        },
      }),
      prisma.wallet.update({
        where: { id: wallet.id },
        data: { balance: { decrement: caseItem.price } },
      }),
      prisma.transaction.create({
        data: {
          userId,
          walletId: wallet.id,
          type: 'CASE_OPEN',
          amount: -caseItem.price,
          status: 'CONFIRMED',
          description: `Opened case: ${caseItem.name}`,
        },
      }),
    ]);

    const availableDeliverable = await prisma.deliverable.findFirst({
      where: { caseItemId: winningItem.id, status: 'AVAILABLE' },
    });
    let deliverableId: string | null = null;
    if (availableDeliverable) {
      await prisma.deliverable.update({
        where: { id: availableDeliverable.id },
        data: { status: 'DELIVERED', userId, deliveredAt: new Date() },
      });
      deliverableId = availableDeliverable.id;
    }

    return {
      item: winningItem,
      roll,
      balance: updatedWallet.balance,
      historyId: openHistory.id,
      deliverableId,
      hasDeliverable: !!availableDeliverable,
    };
  }

  private weightedRandom(items: { id: string; weight: number }[]): { id: string; weight: number } {
    const totalWeight = items.reduce((sum, item) => sum + item.weight, 0);
    let random = Math.random() * totalWeight;

    for (const item of items) {
      random -= item.weight;
      if (random <= 0) {
        return item;
      }
    }

    return items[items.length - 1];
  }
}
