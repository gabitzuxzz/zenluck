import { Router, Request, Response, NextFunction } from 'express';
import { z } from 'zod';
import { CaseService } from '../services/case.service';
import { authenticate } from '../middleware/auth';

const router = Router();
const caseService = new CaseService();

router.get('/', async (_req: Request, res: Response, next: NextFunction) => {
  try {
    const cases = await caseService.getCases();
    res.json(cases);
  } catch (err) {
    next(err);
  }
});

router.get('/:slug', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const caseItem = await caseService.getCaseBySlug(req.params.slug);
    res.json(caseItem);
  } catch (err) {
    next(err);
  }
});

const openSchema = z.object({
  caseId: z.string().uuid(),
});

router.post('/open', authenticate, async (req: Request, res: Response, next: NextFunction) => {
  try {
    const data = openSchema.parse(req.body);
    const result = await caseService.openCase(req.userId!, data.caseId);
    res.json(result);
  } catch (err) {
    next(err);
  }
});

export default router;
