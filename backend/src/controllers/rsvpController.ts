import { Request, Response, NextFunction } from 'express';
import { prisma } from '../utils/prisma';
import { AppError } from '../utils/AppError';
import { analyticsService } from '../services/analyticsService';
import { logger } from '../utils/logger';

const RSVP_MESSAGES = {
  YES: {
    en: "We can't wait to celebrate with you! 🎉",
    ar: "لا نستطيع الانتظار للاحتفال معك! 🎉",
  },
  MAYBE: {
    en: "We hope to see you there — fingers crossed! 🤞",
    ar: "نأمل أن نراك هناك — نتمنى ذلك! 🤞",
  },
  NO: {
    en: "We'll miss you. Thank you for letting us know. 💙",
    ar: "سنفتقدك. شكراً لإعلامنا. 💙",
  },
};

/**
 * POST /api/rsvp
 * Idempotent: allows updating if not yet confirmed
 */
export async function submitRsvp(req: Request, res: Response, next: NextFunction) {
  try {
    const { token, response, message, plusOne, plusOneName } = req.body;

    // Resolve guest by token
    const guest = await prisma.guest.findUnique({
      where: { inviteToken: token },
      include: { rsvp: true, event: { select: { id: true, locale: true } } },
    });

    if (!guest) {
      throw new AppError('Invalid invite token', 404);
    }

    // Prevent update if already confirmed (YES or NO are final; MAYBE can be updated)
    if (guest.rsvp && guest.rsvp.response !== 'MAYBE') {
      const locale = guest.language === 'AR' ? 'ar' : 'en';
      return res.json({
        success: true,
        alreadySubmitted: true,
        message: RSVP_MESSAGES[guest.rsvp.response][locale],
        response: guest.rsvp.response,
      });
    }

    // Upsert RSVP
    const rsvp = await prisma.rsvp.upsert({
      where: { guestId: guest.id },
      create: {
        guestId: guest.id,
        response,
        message,
        plusOne: plusOne ?? false,
        plusOneName,
      },
      update: {
        response,
        message,
        plusOne: plusOne ?? false,
        plusOneName,
        updatedAt: new Date(),
      },
    });

    // Update aggregate analytics (non-fatal — RSVP is already saved)
    await analyticsService.incrementRsvp(guest.event.id, response).catch((err) =>
      logger.warn('analytics incrementRsvp failed after RSVP save', { eventId: guest.event.id, error: (err as Error).message })
    );

    const locale = guest.language === 'AR' ? 'ar' : 'en';
    const confirmationMessage = RSVP_MESSAGES[response as keyof typeof RSVP_MESSAGES][locale];

    res.json({
      success: true,
      rsvpId: rsvp.id,
      message: confirmationMessage,
      response,
    });
  } catch (err) {
    next(err);
  }
}

/**
 * GET /api/rsvp/:token
 */
export async function getRsvpStatus(req: Request, res: Response, next: NextFunction) {
  try {
    const { token } = req.params;

    const guest = await prisma.guest.findUnique({
      where: { inviteToken: token },
      select: { rsvp: true },
    });

    if (!guest) {
      throw new AppError('Invalid token', 404);
    }

    res.json({
      submitted: !!guest.rsvp,
      response: guest.rsvp?.response ?? null,
    });
  } catch (err) {
    next(err);
  }
}
