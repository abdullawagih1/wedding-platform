import { Request, Response, NextFunction } from 'express';
import { prisma } from '../utils/prisma';
import { AppError } from '../middleware/errorHandler';

const BASE_URL = process.env.FRONTEND_URL || 'http://localhost:3000';

export async function addGuest(req: Request, res: Response, next: NextFunction) {
  try {
    const user = (req as any).user;
    const { eventSlug, name, email, phone, relation, language, customMessage, customGreeting } = req.body;

    const event = await prisma.event.findUnique({ where: { slug: eventSlug } });
    if (!event) throw new AppError('Event not found', 404);
    if (event.ownerEmail !== user.email) throw new AppError('Forbidden', 403);

    const guest = await prisma.guest.create({
      data: {
        eventId: event.id,
        name, email, phone,
        relation: relation ?? 'FRIEND',
        language: language ?? 'EN',
        customMessage,
        customGreeting,
      },
    });

    const inviteUrl = `${BASE_URL}/invite/${guest.inviteToken}`;
    res.status(201).json({ guest, inviteUrl });
  } catch (err) {
    next(err);
  }
}

/**
 * Bulk import guests from CSV-parsed JSON array
 * Body: { eventSlug: string, guests: Array<{ name, email?, phone?, relation? }> }
 */
export async function bulkImportGuests(req: Request, res: Response, next: NextFunction) {
  try {
    const user = (req as any).user;
    const { eventSlug, guests } = req.body;

    const event = await prisma.event.findUnique({ where: { slug: eventSlug } });
    if (!event) throw new AppError('Event not found', 404);
    if (event.ownerEmail !== user.email) throw new AppError('Forbidden', 403);

    const created = await prisma.$transaction(
      guests.map((g: any) =>
        prisma.guest.create({
          data: {
            eventId: event.id,
            name: g.name,
            email: g.email,
            phone: g.phone,
            relation: g.relation ?? 'FRIEND',
            language: g.language ?? 'EN',
          },
        })
      )
    );

    const result = created.map((g) => ({
      id: g.id,
      name: g.name,
      inviteUrl: `${BASE_URL}/invite/${g.inviteToken}`,
    }));

    res.status(201).json({ imported: result.length, guests: result });
  } catch (err) {
    next(err);
  }
}

export async function listGuests(req: Request, res: Response, next: NextFunction) {
  try {
    const user = (req as any).user;
    const { slug } = req.params;

    const event = await prisma.event.findUnique({ where: { slug } });
    if (!event) throw new AppError('Event not found', 404);
    if (event.ownerEmail !== user.email) throw new AppError('Forbidden', 403);

    const guests = await prisma.guest.findMany({
      where: { eventId: event.id },
      include: { rsvp: { select: { response: true, submittedAt: true } } },
      orderBy: { createdAt: 'desc' },
    });

    const result = guests.map((g) => ({
      id: g.id,
      name: g.name,
      email: g.email,
      phone: g.phone,
      relation: g.relation,
      inviteToken: g.inviteToken,
      inviteUrl: `${BASE_URL}/invite/${g.inviteToken}`,
      viewCount: g.viewCount,
      firstViewedAt: g.firstViewedAt,
      rsvp: g.rsvp,
    }));

    res.json({ guests: result });
  } catch (err) {
    next(err);
  }
}
