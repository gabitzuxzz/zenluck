import crypto from 'crypto';
import { config } from '../config';
import prisma from '../utils/prisma';
import { AppError } from '../utils/errors';

export class WalletService {
  async getWallet(userId: string) {
    const wallet = await prisma.wallet.findUnique({
      where: { userId },
      include: {
        transactions: { orderBy: { createdAt: 'desc' }, take: 50 },
      },
    });
    if (!wallet) {
      throw new AppError('Wallet not found', 404, 'NOT_FOUND');
    }
    return wallet;
  }

  async createDeposit(userId: string, amount: number, currency: string = 'usd') {
    const wallet = await prisma.wallet.findUnique({ where: { userId } });
    if (!wallet) {
      throw new AppError('Wallet not found', 404, 'NOT_FOUND');
    }

    const response = await fetch(`${config.nowpayments.apiUrl}/invoice`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': config.nowpayments.apiKey,
      },
      body: JSON.stringify({
        price_amount: amount,
        price_currency: currency,
        order_id: `${userId}_${Date.now()}`,
        order_description: `ZenLuck deposit - $${amount}`,
        ipn_callback_url: `${config.frontendUrl}/api/webhook/nowpayments`,
        success_url: `${config.frontendUrl}/wallet?success=true`,
        cancel_url: `${config.frontendUrl}/wallet?canceled=true`,
      }),
    });

    if (!response.ok) {
      throw new AppError('Failed to create payment invoice', 502, 'PAYMENT_ERROR');
    }

    const invoice = (await response.json()) as Record<string, any>;

    await prisma.transaction.create({
      data: {
        userId,
        walletId: wallet.id,
        type: 'DEPOSIT',
        amount,
        status: 'PENDING',
        paymentReference: invoice.id?.toString() || invoice.payment_id?.toString(),
        description: `Deposit of $${amount}`,
      },
    });

    return invoice;
  }

  async handlePaymentWebhook(body: any) {
    const hmac = crypto.createHmac('sha512', config.nowpayments.ipnSecret);
    const signature = hmac.update(JSON.stringify(body)).digest('hex');

    if (body.ipn_mode === 'hmac' && body.ipn_type === 'deposit') {
      const isValid = body.actual_payment_received >= body.price_amount;
      if (!isValid) return;

      const transaction = await prisma.transaction.findFirst({
        where: { paymentReference: body.payment_id?.toString() || body.order_id?.toString() },
        include: { wallet: true },
      });
      if (!transaction) return;

      const relatedAmount = body.actually_paid || body.price_amount;

      await prisma.$transaction([
        prisma.wallet.update({
          where: { id: transaction.walletId! },
          data: { balance: { increment: relatedAmount } },
        }),
        prisma.transaction.update({
          where: { id: transaction.id },
          data: { status: 'CONFIRMED' },
        }),
      ]);
    }
  }

  async getHistory(userId: string) {
    return prisma.transaction.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' },
      take: 100,
    });
  }
}
