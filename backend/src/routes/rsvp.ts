import { Router } from 'express';
import { body } from 'express-validator';
import { rateLimiter } from '../middleware/rateLimiter';
import { validate } from '../middleware/validate';
import * as rsvpController from '../controllers/rsvpController';

const router = Router();

/**
 * POST /api/rsvp
 * Submit RSVP for a guest
 */
router.post(
  '/',
  rateLimiter.rsvp,
  [
    body('token').isString().notEmpty().withMessage('Invite token required'),
    body('response').isIn(['YES', 'NO', 'MAYBE']).withMessage('Invalid response'),
    body('message').optional().isString().isLength({ max: 500 }),
    body('plusOne').optional().isBoolean(),
    body('plusOneName').optional().isString().isLength({ max: 100 }),
  ],
  validate,
  rsvpController.submitRsvp
);

/**
 * GET /api/rsvp/:token
 * Get current RSVP status for a guest
 */
router.get('/:token', rsvpController.getRsvpStatus);

export default router;
