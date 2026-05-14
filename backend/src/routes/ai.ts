import { Router } from 'express';
import { requireAuth } from '../controllers/authController';
import { rateLimiter } from '../middleware/rateLimiter';
import { aiService } from '../services/aiService';

const router = Router();

router.post('/generate-story', requireAuth, rateLimiter.ai, async (req, res, next) => {
  try {
    const chapters = await aiService.generateStoryChapters(req.body);
    res.json({ chapters });
  } catch (err) {
    next(err);
  }
});

router.post('/guest-message', requireAuth, rateLimiter.ai, async (req, res, next) => {
  try {
    const message = await aiService.generateGuestMessage(req.body);
    res.json({ message });
  } catch (err) {
    next(err);
  }
});

router.post('/ai-logs', rateLimiter.general, async (req, res, next) => {
  try {
    const { guestName, answers } = req.body;
    const logs = await aiService.generateAiLogs(guestName, answers);
    res.json({ logs });
  } catch (err) {
    next(err);
  }
});

export default router;
