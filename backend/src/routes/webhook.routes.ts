import { Router, Request, Response, NextFunction } from 'express';
import { WalletService } from '../services/wallet.service';

const router = Router();
const walletService = new WalletService();

router.post('/nowpayments', async (req: Request, res: Response, next: NextFunction) => {
  try {
    await walletService.handlePaymentWebhook(req.body);
    res.json({ received: true });
  } catch (err) {
    next(err);
  }
});

export default router;
