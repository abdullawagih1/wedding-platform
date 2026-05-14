import { Request, Response, NextFunction } from 'express';
import QRCode from 'qrcode';
import { prisma } from '../utils/prisma';
import { AppError } from '../utils/AppError';
import { analyticsService } from '../services/analyticsService';
import { buildInvitePayload } from '../services/personalisationService';
import { logger } from '../utils/logger';

/**
 * GET /api/invite/:token
 * Returns a fully personalised invite payload for a guest.
 */
export async function resolveInvite(req: Request, res: Response, next: NextFunction) {
  try {
    const { token } = req.params;

    const guest = await prisma.guest.findUnique({
      where: { inviteToken: token },
      include: {
        event: {
          include: { memories: { orderBy: { order: 'asc' } } },
        },
        rsvp: { select: { response: true } },
      },
    });

    if (!guest) {
      throw new AppError('Invitation not found', 404);
    }

    if (!guest.event.isPublished) {
      throw new AppError('Invitation not yet available', 403);
    }

    // Update view tracking (fire-and-forget — failures are non-fatal but must be logged)
    prisma.guest.update({
      where: { id: guest.id },
      data: {
        viewCount: { increment: 1 },
        lastViewedAt: new Date(),
        firstViewedAt: guest.firstViewedAt ?? new Date(),
      },
    }).catch((err) => logger.warn('view count update failed', { guestId: guest.id, error: (err as Error).message }));

    analyticsService.recordView(guest.event.id).catch((err) => logger.warn('analytics recordView failed', { eventId: guest.event.id, error: (err as Error).message }));

    // Build personalised payload
    const payload = buildInvitePayload(guest);

    res.json(payload);
  } catch (err) {
    next(err);
  }
}

/**
 * POST /api/invite/:token/track
 * Records a screen interaction for drop-off analytics.
 */
export async function trackScreenEvent(req: Request, res: Response, next: NextFunction) {
  try {
    const { token } = req.params;
    const { screenId, action, durationMs, metadata } = req.body;

    const guest = await prisma.guest.findUnique({
      where: { inviteToken: token },
      select: { id: true, event: { select: { id: true } } },
    });

    if (!guest) {
      return res.status(204).end(); // silent fail for analytics
    }

    await prisma.screenEvent.create({
      data: {
        guestId: guest.id,
        eventId: guest.event.id,
        screenId,
        action,
        durationMs,
        metadata,
      },
    });

    res.status(204).end();
  } catch (err) {
    next(err);
  }
}

/**
 * GET /api/invite/:token/qr
 * Returns a real QR code PNG as base64 pointing to the venue map link.
 */
export async function generateQr(req: Request, res: Response, next: NextFunction) {
  try {
    const { token } = req.params;

    const guest = await prisma.guest.findUnique({
      where: { inviteToken: token },
      select: { event: { select: { mapLink: true, venueName: true } } },
    });

    if (!guest) {
      throw new AppError('Not found', 404);
    }

    const url = guest.event.mapLink || `https://maps.google.com/?q=${encodeURIComponent(guest.event.venueName)}`;
    const qrDataUrl = await QRCode.toDataURL(url, {
      width: 200,
      margin: 2,
      color: { dark: '#1a1830', light: '#ffffff' },
    });

    res.json({ qr: qrDataUrl, url });
  } catch (err) {
    next(err);
  }
}
