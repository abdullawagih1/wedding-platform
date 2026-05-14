import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import dotenv from 'dotenv';

import { errorHandler } from './middleware/errorHandler';
import { rateLimiter } from './middleware/rateLimiter';
import { logger } from './utils/logger';

import authRoutes from './routes/auth';
import eventRoutes from './routes/events';
import guestRoutes from './routes/guests';
import inviteRoutes from './routes/invites';
import rsvpRoutes from './routes/rsvp';
import analyticsRoutes from './routes/analytics';
import uploadRoutes from './routes/uploads';
import aiRoutes from './routes/ai';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 4000;

// ─── Security ───────────────────────────────────────────
app.use(helmet());
app.use(cors({
  origin: process.env.FRONTEND_URL || 'http://localhost:3000',
  credentials: true,
}));

// ─── Body parsing ───────────────────────────────────────
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));

// ─── Logging ────────────────────────────────────────────
app.use(morgan('combined', {
  stream: { write: (msg) => logger.info(msg.trim()) },
}));

// ─── Rate limiting ──────────────────────────────────────
app.use('/api/', rateLimiter.general);

// ─── Health check ───────────────────────────────────────
app.get('/health', (_req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// ─── Routes ─────────────────────────────────────────────
app.use('/api/auth',      authRoutes);
app.use('/api/events',    eventRoutes);
app.use('/api/guests',    guestRoutes);
app.use('/api/invite',    inviteRoutes);
app.use('/api/rsvp',      rsvpRoutes);
app.use('/api/analytics', analyticsRoutes);
app.use('/api/uploads',   uploadRoutes);
app.use('/api/ai',        aiRoutes);

// ─── Error handling ─────────────────────────────────────
app.use(errorHandler);

// ─── Start ──────────────────────────────────────────────
app.listen(PORT, () => {
  logger.info(`🚀 API server running on port ${PORT}`);
});

export default app;
