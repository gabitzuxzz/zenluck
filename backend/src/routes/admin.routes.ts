import { Router, Request, Response, NextFunction } from 'express';
import multer from 'multer';
import path from 'path';
import { z } from 'zod';
import { AdminService } from '../services/admin.service';
import { adminAuth } from '../middleware/adminAuth';

const router = Router();
const adminService = new AdminService();

const storage = multer.diskStorage({
  destination: path.join(__dirname, '..', '..', 'uploads'),
  filename: (_req, file, cb) => {
    const ext = path.extname(file.originalname);
    cb(null, `${Date.now()}-${Math.random().toString(36).slice(2, 8)}${ext}`);
  },
});
const upload = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    const allowed = ['.png', '.jpg', '.jpeg', '.gif', '.webp'];
    const ext = path.extname(file.originalname).toLowerCase();
    if (allowed.includes(ext)) cb(null, true);
    else cb(new Error('Only images allowed'));
  },
});

router.use(adminAuth);

router.get('/stats', async (_req: Request, res: Response, next: NextFunction) => {
  try {
    const stats = await adminService.getStats();
    res.json(stats);
  } catch (err) { next(err); }
});

router.get('/users', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const page = parseInt(req.query.page as string) || 1;
    const limit = parseInt(req.query.limit as string) || 20;
    const search = req.query.search as string | undefined;
    const result = await adminService.getUsers(page, limit, search);
    res.json(result);
  } catch (err) { next(err); }
});

router.get('/users/:id', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const user = await adminService.getUser(req.params.id);
    res.json(user);
  } catch (err) { next(err); }
});

const balanceSchema = z.object({ amount: z.number() });

router.post('/users/:id/balance', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const data = balanceSchema.parse(req.body);
    const result = await adminService.updateBalance(req.params.id, data.amount);
    res.json(result);
  } catch (err) { next(err); }
});

router.put('/users/:id/balance', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const data = balanceSchema.parse(req.body);
    const result = await adminService.setBalance(req.params.id, data.amount);
    res.json(result);
  } catch (err) { next(err); }
});

router.get('/cases', async (_req: Request, res: Response, next: NextFunction) => {
  try {
    const cases = await adminService.getCases();
    res.json(cases);
  } catch (err) { next(err); }
});

router.get('/cases/:id', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const c = await adminService.getCase(req.params.id);
    res.json(c);
  } catch (err) { next(err); }
});

const caseSchema = z.object({
  name: z.string().optional(),
  description: z.string().optional(),
  price: z.number().optional(),
  color: z.string().optional(),
  active: z.boolean().optional(),
});

router.put('/cases/:id', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const data = caseSchema.parse(req.body);
    const c = await adminService.updateCase(req.params.id, data);
    res.json(c);
  } catch (err) { next(err); }
});

const createCaseSchema = z.object({
  name: z.string().min(1),
  slug: z.string().min(1),
  description: z.string().optional(),
  price: z.number().positive(),
  color: z.string().optional(),
});

router.post('/cases', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const data = createCaseSchema.parse(req.body);
    const c = await adminService.createCase(data);
    res.status(201).json(c);
  } catch (err) { next(err); }
});

router.delete('/cases/:id', async (req: Request, res: Response, next: NextFunction) => {
  try {
    await adminService.deleteCase(req.params.id);
    res.json({ deleted: true });
  } catch (err) { next(err); }
});

const itemSchema = z.object({
  name: z.string().min(1),
  rarity: z.string(),
  value: z.number().positive(),
  weight: z.number().positive(),
  imageUrl: z.string().optional(),
});

router.post('/cases/:id/items', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const data = itemSchema.parse(req.body);
    const item = await adminService.addItem(req.params.id, data);
    res.status(201).json(item);
  } catch (err) { next(err); }
});

router.put('/items/:itemId', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const data = itemSchema.partial().parse(req.body);
    const item = await adminService.updateItem(req.params.itemId, data);
    res.json(item);
  } catch (err) { next(err); }
});

router.delete('/items/:itemId', async (req: Request, res: Response, next: NextFunction) => {
  try {
    await adminService.deleteItem(req.params.itemId);
    res.json({ deleted: true });
  } catch (err) { next(err); }
});

router.get('/transactions', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const page = parseInt(req.query.page as string) || 1;
    const limit = parseInt(req.query.limit as string) || 50;
    const status = req.query.status as string | undefined;
    const type = req.query.type as string | undefined;
    const result = await adminService.getTransactions(page, limit, status, type);
    res.json(result);
  } catch (err) { next(err); }
});

router.get('/inventory', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const page = parseInt(req.query.page as string) || 1;
    const limit = parseInt(req.query.limit as string) || 50;
    const result = await adminService.getInventory(page, limit);
    res.json(result);
  } catch (err) { next(err); }
});

router.post('/upload', upload.single('image'), (req: Request, res: Response) => {
  if (!req.file) {
    return res.status(400).json({ error: 'No file uploaded' });
  }
  const url = `/uploads/${req.file.filename}`;
  res.json({ url });
});

const deliverablesSchema = z.object({
  contents: z.array(z.string()).min(1),
});

router.get('/items/:itemId/deliverables', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const result = await adminService.getDeliverables(req.params.itemId);
    res.json(result);
  } catch (err) { next(err); }
});

router.post('/items/:itemId/deliverables', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const data = deliverablesSchema.parse(req.body);
    const result = await adminService.addDeliverables(req.params.itemId, data.contents);
    res.status(201).json(result);
  } catch (err) { next(err); }
});

router.delete('/deliverables/:id', async (req: Request, res: Response, next: NextFunction) => {
  try {
    await adminService.deleteDeliverable(req.params.id);
    res.json({ deleted: true });
  } catch (err) { next(err); }
});

export default router;
