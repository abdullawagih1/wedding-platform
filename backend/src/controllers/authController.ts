import { Request, Response, NextFunction } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { prisma } from '../utils/prisma';
import { AppError } from '../middleware/errorHandler';

const JWT_SECRET = process.env.JWT_SECRET;
if (!JWT_SECRET) {
  throw new Error('JWT_SECRET environment variable is required — refusing to start');
}
const JWT_EXPIRES = '7d';

export async function register(req: Request, res: Response, next: NextFunction) {
  try {
    const { email, password } = req.body;
    const existing = await prisma.event.findFirst({ where: { ownerEmail: email } });
    if (existing) throw new AppError('Account already exists', 409);

    const hashed = await bcrypt.hash(password, 12);

    // We store one "owner" profile per email (events are linked by email)
    // For simplicity, create a placeholder event or just return a token
    const token = jwt.sign({ email }, JWT_SECRET, { expiresIn: JWT_EXPIRES });

    res.status(201).json({ token, email });
  } catch (err) {
    next(err);
  }
}

export async function login(req: Request, res: Response, next: NextFunction) {
  try {
    const { email, password } = req.body;

    // Find any event owned by this email to verify password
    const event = await prisma.event.findFirst({ where: { ownerEmail: email } });
    if (!event) throw new AppError('Invalid credentials', 401);

    const valid = await bcrypt.compare(password, event.ownerPassword);
    if (!valid) throw new AppError('Invalid credentials', 401);

    const token = jwt.sign({ email, eventId: event.id }, JWT_SECRET, { expiresIn: JWT_EXPIRES });

    res.json({ token, email, eventId: event.id });
  } catch (err) {
    next(err);
  }
}

export function requireAuth(req: Request, res: Response, next: NextFunction) {
  const auth = req.headers.authorization;
  if (!auth?.startsWith('Bearer ')) {
    return res.status(401).json({ error: 'Unauthorized' });
  }
  try {
    const payload = jwt.verify(auth.slice(7), JWT_SECRET) as any;
    (req as any).user = payload;
    next();
  } catch {
    res.status(401).json({ error: 'Invalid or expired token' });
  }
}
