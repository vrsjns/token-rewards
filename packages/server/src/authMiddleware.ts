import type { Request, Response, NextFunction } from 'express';
import { verifyToken } from './auth';

declare global {
  namespace Express {
    interface Request {
      walletAddress?: string;
    }
  }
}

export async function requireAuth(req: Request, res: Response, next: NextFunction) {
  const header = req.headers.authorization;
  if (!header?.startsWith('Bearer ')) {
    res.status(401).json({ error: 'Missing authorization token' });
    return;
  }

  const token = header.slice(7);
  try {
    const payload = await verifyToken(token);
    if (typeof payload.sub !== 'string') {
      res.status(401).json({ error: 'Invalid token payload' });
      return;
    }
    req.walletAddress = payload.sub;
    next();
  } catch {
    res.status(401).json({ error: 'Invalid or expired token' });
  }
}
