import { Router } from 'express';
import * as inviteController from '../controllers/inviteController';
import { rateLimiter } from '../middleware/rateLimiter';

const router = Router();

/**
 * GET /api/invite/:token
 * Resolve an invite token → returns full event payload personalised for this guest
 */
router.get('/:token', rateLimiter.general, inviteController.resolveInvite);

/**
 * POST /api/invite/:token/track
 * Track a screen view event
 */
router.post('/:token/track', rateLimiter.tracking, inviteController.trackScreenEvent);

/**
 * GET /api/invite/:token/qr
 * Generate a real QR code for the venue map link
 */
router.get('/:token/qr', rateLimiter.general, inviteController.generateQr);

export default router;
