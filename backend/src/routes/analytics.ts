import { Router } from 'express';
import { requireAuth } from '../controllers/authController';
import { analyticsService } from '../services/analyticsService';
import { prisma } from '../utils/prisma';
import { AppError } from '../middleware/errorHandler';

const router = Router();
router.use(requireAuth);

router.get('/event/:slug', async (req, res, next) => {
  try {
    const user = (req as any).user;
    const { slug } = req.params;

    const event = await prisma.event.findUnique({ where: { slug } });
    if (!event) throw new AppError('Not found', 404);
    if (event.ownerEmail !== user.email) throw new AppError('Forbidden', 403);

    const stats = await analyticsService.getDashboardStats(event.id);
    res.json(stats);
  } catch (err) {
    next(err);
  }
});

export default router;
