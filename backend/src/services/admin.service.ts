import prisma from '../utils/prisma';
import { AppError, NotFoundError } from '../utils/errors';

export class AdminService {
  async getStats() {
    const [totalUsers, totalCases, totalTransactions, totalDeposits, totalSpent, recentTransactions] =
      await Promise.all([
        prisma.user.count(),
        prisma.case.count(),
        prisma.transaction.count(),
        prisma.transaction.aggregate({
          where: { type: 'DEPOSIT', status: 'CONFIRMED' },
          _sum: { amount: true },
        }),
        prisma.transaction.aggregate({
          where: { type: 'CASE_OPEN', status: 'CONFIRMED' },
          _sum: { amount: true },
        }),
        prisma.transaction.findMany({
          orderBy: { createdAt: 'desc' },
          take: 20,
          include: { user: { select: { id: true, username: true, email: true } } },
        }),
      ]);

    return {
      totalUsers,
      totalCases,
      totalTransactions,
      totalDeposits: totalDeposits._sum.amount || 0,
      totalSpent: Math.abs(totalSpent._sum.amount || 0),
      recentTransactions,
    };
  }

  async getUsers(page: number = 1, limit: number = 20, search?: string) {
    const where = search
      ? {
          OR: [
            { username: { contains: search, mode: 'insensitive' as const } },
            { email: { contains: search, mode: 'insensitive' as const } },
          ],
        }
      : {};

    const [users, total] = await Promise.all([
      prisma.user.findMany({
        where,
        include: { wallet: true },
        skip: (page - 1) * limit,
        take: limit,
        orderBy: { createdAt: 'desc' },
      }),
      prisma.user.count({ where }),
    ]);

    return { users, total, page, limit, pages: Math.ceil(total / limit) };
  }

  async getUser(userId: string) {
    const user = await prisma.user.findUnique({
      where: { id: userId },
      include: { wallet: true },
    });
    if (!user) throw new NotFoundError('User not found');
    return user;
  }

  async updateBalance(userId: string, amount: number) {
    const wallet = await prisma.wallet.findUnique({ where: { userId } });
    if (!wallet) throw new NotFoundError('Wallet not found');

    const newBalance = Math.max(0, wallet.balance + amount);

    const [updatedWallet, transaction] = await prisma.$transaction([
      prisma.wallet.update({
        where: { id: wallet.id },
        data: { balance: newBalance },
      }),
      prisma.transaction.create({
        data: {
          userId,
          walletId: wallet.id,
          type: 'DEPOSIT',
          amount,
          status: 'CONFIRMED',
          description: amount > 0 ? 'Admin credit' : 'Admin deduction',
        },
      }),
    ]);

    return { balance: updatedWallet.balance, transaction };
  }

  async setBalance(userId: string, newBalance: number) {
    const wallet = await prisma.wallet.findUnique({ where: { userId } });
    if (!wallet) throw new NotFoundError('Wallet not found');

    const diff = newBalance - wallet.balance;

    const [updatedWallet, transaction] = await prisma.$transaction([
      prisma.wallet.update({
        where: { id: wallet.id },
        data: { balance: Math.max(0, newBalance) },
      }),
      prisma.transaction.create({
        data: {
          userId,
          walletId: wallet.id,
          type: 'DEPOSIT',
          amount: diff,
          status: 'CONFIRMED',
          description: 'Admin balance adjustment',
        },
      }),
    ]);

    return { balance: updatedWallet.balance, transaction };
  }

  async getCases() {
    return prisma.case.findMany({
      include: { items: { orderBy: { weight: 'desc' } } },
      orderBy: { createdAt: 'desc' },
    });
  }

  async getCase(caseId: string) {
    const c = await prisma.case.findUnique({
      where: { id: caseId },
      include: { items: { orderBy: { weight: 'desc' } } },
    });
    if (!c) throw new NotFoundError('Case not found');
    return c;
  }

  async updateCase(caseId: string, data: { name?: string; description?: string; price?: number; color?: string; active?: boolean }) {
    const c = await prisma.case.findUnique({ where: { id: caseId } });
    if (!c) throw new NotFoundError('Case not found');

    return prisma.case.update({
      where: { id: caseId },
      data,
      include: { items: true },
    });
  }

  async createCase(data: { name: string; slug: string; description?: string; price: number; color?: string }) {
    const existing = await prisma.case.findUnique({ where: { slug: data.slug } });
    if (existing) throw new AppError('Slug already exists', 409, 'CONFLICT');

    return prisma.case.create({
      data: {
        name: data.name,
        slug: data.slug,
        description: data.description,
        price: data.price,
        color: data.color || '#2ecc71',
      },
      include: { items: true },
    });
  }

  async deleteCase(caseId: string) {
    const c = await prisma.case.findUnique({ where: { id: caseId }, include: { openHistories: true } });
    if (!c) throw new NotFoundError('Case not found');
    if (c.openHistories.length > 0) throw new AppError('Cannot delete case with existing opens', 400, 'HAS_OPENS');

    await prisma.caseItem.deleteMany({ where: { caseId } });
    return prisma.case.delete({ where: { id: caseId } });
  }

  async addItem(caseId: string, data: { name: string; rarity: string; value: number; weight: number; imageUrl?: string }) {
    const c = await prisma.case.findUnique({ where: { id: caseId } });
    if (!c) throw new NotFoundError('Case not found');

    return prisma.caseItem.create({
      data: {
        caseId,
        name: data.name,
        rarity: data.rarity as any,
        value: data.value,
        weight: data.weight,
        imageUrl: data.imageUrl,
      },
    });
  }

  async updateItem(itemId: string, data: { name?: string; rarity?: string; value?: number; weight?: number; imageUrl?: string }) {
    const item = await prisma.caseItem.findUnique({ where: { id: itemId } });
    if (!item) throw new NotFoundError('Item not found');

    return prisma.caseItem.update({
      where: { id: itemId },
      data: data as any,
    });
  }

  async deleteItem(itemId: string) {
    const item = await prisma.caseItem.findUnique({ where: { id: itemId } });
    if (!item) throw new NotFoundError('Item not found');

    return prisma.caseItem.delete({ where: { id: itemId } });
  }

  async getTransactions(page: number = 1, limit: number = 50, status?: string, type?: string) {
    const where: any = {};
    if (status) where.status = status;
    if (type) where.type = type;

    const [transactions, total] = await Promise.all([
      prisma.transaction.findMany({
        where,
        include: { user: { select: { id: true, username: true, email: true } } },
        skip: (page - 1) * limit,
        take: limit,
        orderBy: { createdAt: 'desc' },
      }),
      prisma.transaction.count({ where }),
    ]);

    return { transactions, total, page, limit, pages: Math.ceil(total / limit) };
  }

  async getInventory(page: number = 1, limit: number = 50) {
    const [items, total] = await Promise.all([
      prisma.inventoryItem.findMany({
        include: {
          user: { select: { id: true, username: true, email: true } },
          caseItem: { include: { case: true } },
        },
        skip: (page - 1) * limit,
        take: limit,
        orderBy: { createdAt: 'desc' },
      }),
      prisma.inventoryItem.count(),
    ]);

    return { items, total, page, limit, pages: Math.ceil(total / limit) };
  }

  async getDeliverables(caseItemId: string) {
    return prisma.deliverable.findMany({
      where: { caseItemId },
      include: { user: { select: { id: true, username: true, email: true } } },
      orderBy: { createdAt: 'desc' },
    });
  }

  async addDeliverables(caseItemId: string, contents: string[]) {
    const item = await prisma.caseItem.findUnique({ where: { id: caseItemId } });
    if (!item) throw new NotFoundError('Item not found');

    const created = await prisma.deliverable.createMany({
      data: contents
        .filter((c) => c.trim().length > 0)
        .map((content) => ({
          caseItemId,
          content: content.trim(),
        })),
    });

    return { count: created.count };
  }

  async deleteDeliverable(id: string) {
    const d = await prisma.deliverable.findUnique({ where: { id } });
    if (!d) throw new NotFoundError('Deliverable not found');
    if (d.status !== 'AVAILABLE') throw new AppError('Cannot delete a delivered deliverable', 400, 'ALREADY_DELIVERED');
    return prisma.deliverable.delete({ where: { id } });
  }
}
