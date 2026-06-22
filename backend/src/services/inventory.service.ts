import prisma from '../utils/prisma';
import { NotFoundError, AppError } from '../utils/errors';

export class InventoryService {
  async getInventory(userId: string, rarity?: string) {
    const where: any = { userId };
    if (rarity) {
      where.caseItem = { rarity };
    }
    return prisma.inventoryItem.findMany({
      where,
      include: {
        caseItem: {
          include: { case: true },
        },
        deliverable: true,
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  async claimDeliverable(userId: string, inventoryItemId: string) {
    const item = await prisma.inventoryItem.findUnique({
      where: { id: inventoryItemId },
      include: { caseItem: true, deliverable: true },
    });
    if (!item) throw new NotFoundError('Item not found');
    if (item.userId !== userId) throw new AppError('Not your item', 403, 'FORBIDDEN');
    if (item.deliverable) {
      return { alreadyClaimed: true, content: item.deliverable.content };
    }

    const deliverable = await prisma.deliverable.findFirst({
      where: { caseItemId: item.caseItemId, status: 'DELIVERED', userId },
    });
    if (!deliverable) {
      return { noDeliverable: true };
    }

    const updated = await prisma.deliverable.update({
      where: { id: deliverable.id },
      data: { status: 'CLAIMED' },
    });

    await prisma.inventoryItem.update({
      where: { id: inventoryItemId },
      data: { deliverableId: updated.id },
    });

    return { content: updated.content };
  }
}
