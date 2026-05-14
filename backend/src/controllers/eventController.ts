import { Request, Response, NextFunction } from 'express';
import bcrypt from 'bcryptjs';
import { prisma } from '../utils/prisma';
import { AppError } from '../middleware/errorHandler';

export async function createEvent(req: Request, res: Response, next: NextFunction) {
  try {
    const user = (req as any).user;
    const {
      slug, password, brideName, groomName, tagline,
      eventDate, venueName, venueAddress, venueCity, venueCountry,
      mapLink, latitude, longitude, theme, locale, storyChapters, flowConfig,
    } = req.body;

    const hashedPw = await bcrypt.hash(password, 12);

    const event = await prisma.event.create({
      data: {
        slug,
        ownerEmail: user.email,
        ownerPassword: hashedPw,
        brideName, groomName, tagline,
        eventDate: new Date(eventDate),
        venueName, venueAddress, venueCity,
        venueCountry: venueCountry ?? 'Egypt',
        mapLink, latitude, longitude,
        theme: theme ?? 'ELEGANT',
        locale: locale ?? 'EN',
        storyChapters: storyChapters ?? undefined,
        flowConfig: flowConfig ?? undefined,
      },
    });

    res.status(201).json({ event });
  } catch (err) {
    next(err);
  }
}

export async function getEvent(req: Request, res: Response, next: NextFunction) {
  try {
    const user = (req as any).user;
    const { slug } = req.params;

    const event = await prisma.event.findUnique({
      where: { slug },
      include: {
        memories: { orderBy: { order: 'asc' } },
        analytics: true,
        _count: { select: { guests: true } },
      },
    });

    if (!event) throw new AppError('Event not found', 404);
    if (event.ownerEmail !== user.email) throw new AppError('Forbidden', 403);

    res.json({ event });
  } catch (err) {
    next(err);
  }
}

export async function updateEvent(req: Request, res: Response, next: NextFunction) {
  try {
    const user = (req as any).user;
    const { slug } = req.params;

    const existing = await prisma.event.findUnique({ where: { slug } });
    if (!existing) throw new AppError('Event not found', 404);
    if (existing.ownerEmail !== user.email) throw new AppError('Forbidden', 403);

    const { isPublished, ...rest } = req.body;

    const updated = await prisma.event.update({
      where: { slug },
      data: { isPublished, ...rest },
    });

    res.json({ event: updated });
  } catch (err) {
    next(err);
  }
}

export async function listEvents(req: Request, res: Response, next: NextFunction) {
  try {
    const user = (req as any).user;

    const events = await prisma.event.findMany({
      where: { ownerEmail: user.email },
      include: {
        _count: { select: { guests: true } },
        analytics: { select: { totalRsvpYes: true, totalRsvpNo: true, totalRsvpMaybe: true } },
      },
      orderBy: { createdAt: 'desc' },
    });

    res.json({ events });
  } catch (err) {
    next(err);
  }
}
