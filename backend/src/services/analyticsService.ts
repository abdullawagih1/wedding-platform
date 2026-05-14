import { prisma } from '../utils/prisma';

export const analyticsService = {
  async recordView(eventId: string) {
    await prisma.eventAnalytics.upsert({
      where: { eventId },
      create: {
        eventId,
        totalViews: 1,
        uniqueViews: 1,
      },
      update: {
        totalViews: { increment: 1 },
      },
    });
  },

  async incrementRsvp(eventId: string, response: 'YES' | 'NO' | 'MAYBE') {
    const field = {
      YES: 'totalRsvpYes',
      NO: 'totalRsvpNo',
      MAYBE: 'totalRsvpMaybe',
    }[response] as 'totalRsvpYes' | 'totalRsvpNo' | 'totalRsvpMaybe';

    await prisma.eventAnalytics.upsert({
      where: { eventId },
      create: { eventId, [field]: 1 },
      update: { [field]: { increment: 1 } },
    });
  },

  async getDropOffStats(eventId: string) {
    // Compute completion rate per screen from raw events
    const events = await prisma.screenEvent.groupBy({
      by: ['screenId'],
      where: { eventId, action: 'enter' },
      _count: { id: true },
      orderBy: { _count: { id: 'desc' } },
    });

    const total = events[0]?._count.id ?? 1;
    return events.reduce<Record<string, number>>((acc, e) => {
      acc[e.screenId] = Math.round((e._count.id / total) * 100) / 100;
      return acc;
    }, {});
  },

  async getDashboardStats(eventId: string) {
    const [analytics, guestCount, rsvpBreakdown] = await Promise.all([
      prisma.eventAnalytics.findUnique({ where: { eventId } }),
      prisma.guest.count({ where: { eventId } }),
      prisma.rsvp.groupBy({
        by: ['response'],
        where: { guest: { eventId } },
        _count: { response: true },
      }),
    ]);

    const dropOff = await this.getDropOffStats(eventId);

    return {
      totalInvites: guestCount,
      totalViews: analytics?.totalViews ?? 0,
      uniqueViews: analytics?.uniqueViews ?? 0,
      rsvp: {
        yes: analytics?.totalRsvpYes ?? 0,
        no: analytics?.totalRsvpNo ?? 0,
        maybe: analytics?.totalRsvpMaybe ?? 0,
        pending: guestCount - (
          (analytics?.totalRsvpYes ?? 0) +
          (analytics?.totalRsvpNo ?? 0) +
          (analytics?.totalRsvpMaybe ?? 0)
        ),
      },
      dropOff,
    };
  },
};
