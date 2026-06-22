import { Router, Request, Response, NextFunction } from 'express';
import { z } from 'zod';
import { WalletService } from '../services/wallet.service';
import { authenticate } from '../middleware/auth';

const router = Router();
const walletService = new WalletService();

router.get('/', authenticate, async (req: Request, res: Response, next: NextFunction) => {
  try {
    const wallet = await walletService.getWallet(req.userId!);
    res.json(wallet);
  } catch (err) {
    next(err);
  }
});

const depositSchema = z.object({
  amount: z.number().positive(),
  currency: z.string().optional().default('usd'),
});

router.post('/deposit', authenticate, async (req: Request, res: Response, next: NextFunction) => {
  try {
    const data = depositSchema.parse(req.body);
    const invoice = await walletService.createDeposit(req.userId!, data.amount, data.currency);
    res.json(invoice);
  } catch (err) {
    next(err);
  }
});

router.get('/history', authenticate, async (req: Request, res: Response, next: NextFunction) => {
  try {
    const history = await walletService.getHistory(req.userId!);
    res.json(history);
  } catch (err) {
    next(err);
  }
});

export default router;
