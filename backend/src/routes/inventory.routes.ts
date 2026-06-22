import { Router, Request, Response, NextFunction } from 'express';
import { z } from 'zod';
import { InventoryService } from '../services/inventory.service';
import { authenticate } from '../middleware/auth';

const router = Router();
const inventoryService = new InventoryService();

router.get('/', authenticate, async (req: Request, res: Response, next: NextFunction) => {
  try {
    const rarity = req.query.rarity as string | undefined;
    const items = await inventoryService.getInventory(req.userId!, rarity);
    res.json(items);
  } catch (err) {
    next(err);
  }
});

const claimSchema = z.object({ inventoryItemId: z.string().uuid() });

router.post('/claim', authenticate, async (req: Request, res: Response, next: NextFunction) => {
  try {
    const data = claimSchema.parse(req.body);
    const result = await inventoryService.claimDeliverable(req.userId!, data.inventoryItemId);
    res.json(result);
  } catch (err) {
    next(err);
  }
});

export default router;
