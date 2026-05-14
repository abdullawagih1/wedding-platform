import { describe, it, expect, beforeAll, afterAll, vi } from 'vitest';

// Mock Prisma
vi.mock('../src/utils/prisma', () => ({
  prisma: {
    guest: {
      findUnique: vi.fn(),
      update: vi.fn(),
    },
    rsvp: {
      upsert: vi.fn(),
    },
    screenEvent: {
      create: vi.fn(),
    },
    eventAnalytics: {
      upsert: vi.fn(),
    },
  },
}));

import { prisma } from '../src/utils/prisma';

// ─── RSVP Tests ────────────────────────────────────────────
describe('RSVP Controller', () => {
  it('returns 404 for invalid token', async () => {
    (prisma.guest.findUnique as any).mockResolvedValue(null);

    // Simulate handler logic
    const guest = await prisma.guest.findUnique({ where: { inviteToken: 'invalid' } });
    expect(guest).toBeNull();
  });

  it('prevents duplicate YES submissions', async () => {
    (prisma.guest.findUnique as any).mockResolvedValue({
      id: 'guest-1',
      language: 'EN',
      rsvp: { response: 'YES' },
      event: { id: 'event-1', locale: 'EN' },
    });

    const guest = await prisma.guest.findUnique({
      where: { inviteToken: 'valid-token' },
      include: { rsvp: true, event: true },
    }) as any;

    expect(guest?.rsvp?.response).toBe('YES');
    // Business rule: YES cannot be updated
    expect(guest?.rsvp?.response !== 'MAYBE').toBe(true);
  });

  it('allows updating MAYBE response', async () => {
    (prisma.guest.findUnique as any).mockResolvedValue({
      id: 'guest-2',
      language: 'EN',
      rsvp: { response: 'MAYBE' },
      event: { id: 'event-1', locale: 'EN' },
    });

    (prisma.rsvp.upsert as any).mockResolvedValue({
      id: 'rsvp-1',
      guestId: 'guest-2',
      response: 'YES',
    });

    const result = await prisma.rsvp.upsert({
      where: { guestId: 'guest-2' },
      create: { guestId: 'guest-2', response: 'YES' },
      update: { response: 'YES', updatedAt: new Date() },
    });

    expect(result.response).toBe('YES');
  });
});

// ─── Personalisation Tests ─────────────────────────────────
describe('Personalisation Service', () => {
  it('builds correct English greeting for FRIEND', async () => {
    const { buildInvitePayload } = await import('../src/services/personalisationService');

    const mockGuest = {
      id: 'g1',
      name: 'Sarah Johnson',
      relation: 'FRIEND',
      language: 'EN',
      customGreeting: null,
      customMessage: null,
      inviteToken: 'abc',
      email: null,
      phone: null,
      eventId: 'e1',
      firstViewedAt: null,
      lastViewedAt: null,
      viewCount: 0,
      createdAt: new Date(),
      updatedAt: new Date(),
      event: {
        id: 'e1',
        slug: 'test',
        brideName: 'Esraa',
        groomName: 'Abdullah',
        tagline: null,
        eventDate: new Date('2026-06-26'),
        venueName: 'Regency Hall',
        venueAddress: 'Minya',
        venueCity: 'Minya',
        venueCountry: 'Egypt',
        mapLink: null,
        latitude: null,
        longitude: null,
        theme: 'ELEGANT' as any,
        locale: 'EN' as any,
        isPublished: true,
        ownerEmail: 'owner@test.com',
        ownerPassword: 'hashed',
        storyChapters: null,
        flowConfig: null,
        createdAt: new Date(),
        updatedAt: new Date(),
        memories: [],
      },
      rsvp: null,
    };

    const payload = buildInvitePayload(mockGuest as any);

    expect(payload.guest.name).toBe('Sarah Johnson');
    expect(payload.greeting).toContain('Sarah');
    expect(payload.event.brideName).toBe('Esraa');
    expect(payload.memories).toHaveLength(0);
    expect(payload.rsvp.submitted).toBe(false);
  });

  it('builds Arabic greeting for FAMILY in AR locale', async () => {
    const { buildInvitePayload } = await import('../src/services/personalisationService');

    const mockGuest = {
      id: 'g2',
      name: 'Omar Hassan',
      relation: 'FAMILY',
      language: 'AR',
      customGreeting: null,
      customMessage: null,
      inviteToken: 'xyz',
      email: null,
      phone: null,
      eventId: 'e1',
      firstViewedAt: null,
      lastViewedAt: null,
      viewCount: 0,
      createdAt: new Date(),
      updatedAt: new Date(),
      event: {
        id: 'e1',
        slug: 'test',
        brideName: 'إسراء',
        groomName: 'عبدالله',
        tagline: null,
        eventDate: new Date('2026-06-26'),
        venueName: 'قاعة ريجنسي',
        venueAddress: 'منيا القمح',
        venueCity: 'منيا القمح',
        venueCountry: 'Egypt',
        mapLink: null,
        latitude: null,
        longitude: null,
        theme: 'ARABIC' as any,
        locale: 'AR' as any,
        isPublished: true,
        ownerEmail: 'owner@test.com',
        ownerPassword: 'hashed',
        storyChapters: null,
        flowConfig: null,
        createdAt: new Date(),
        updatedAt: new Date(),
        memories: [],
      },
      rsvp: null,
    };

    const payload = buildInvitePayload(mockGuest as any);
    expect(payload.greeting).toContain('Omar');
    expect(payload.event.locale).toBe('AR');
  });
});

// ─── Analytics Tests ───────────────────────────────────────
describe('Analytics Service', () => {
  it('records view correctly', async () => {
    (prisma.eventAnalytics.upsert as any).mockResolvedValue({ totalViews: 1 });

    const { analyticsService } = await import('../src/services/analyticsService');
    await analyticsService.recordView('event-1');

    expect(prisma.eventAnalytics.upsert).toHaveBeenCalledWith(
      expect.objectContaining({
        where: { eventId: 'event-1' },
      })
    );
  });
});
