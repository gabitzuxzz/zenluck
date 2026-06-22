import { Request, Response, NextFunction } from 'express';
import { config } from '../config';
import { UnauthorizedError } from '../utils/errors';

export function adminAuth(req: Request, _res: Response, next: NextFunction) {
  const header = req.headers.authorization;
  if (!header || !header.startsWith('Bearer ')) {
    throw new UnauthorizedError('Admin token required');
  }

  const token = header.slice(7);
  if (token !== config.adminToken) {
    throw new UnauthorizedError('Invalid admin token');
  }

  next();
}
