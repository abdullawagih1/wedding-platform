import type { Guest, Event, Memory } from '@prisma/client';

type GuestWithEvent = Guest & {
  event: Event & { memories: Memory[] };
  rsvp: { response: string } | null;
};

export function buildInvitePayload(guest: GuestWithEvent) {
  const { event, rsvp } = guest;

  return {
    guest: {
      id: guest.id,
      name: guest.name,
      relation: guest.relation,
      language: guest.language,
      customMessage: guest.customMessage,
    },
    event: {
      slug: event.slug,
      brideName: event.brideName,
      groomName: event.groomName,
      tagline: event.tagline,
      date: event.eventDate.toISOString(),
      venue: {
        name: event.venueName,
        address: event.venueAddress,
        city: event.venueCity,
        country: event.venueCountry,
        mapLink: event.mapLink,
        latitude: event.latitude,
        longitude: event.longitude,
      },
      theme: event.theme,
      locale: event.locale,
    },
    greeting: buildGreeting(guest),
    memories: event.memories.map((m) => ({
      id: m.id,
      icon: m.icon ?? '✨',
      caption: m.caption,
      imageUrl: m.imageUrl,
    })),
    flowConfig: buildFlowConfig(guest),
    rsvp: rsvp
      ? { submitted: true, response: rsvp.response }
      : { submitted: false, response: null },
  };
}

// ─── GREETING ─────────────────────────────────────────────
function buildGreeting(guest: GuestWithEvent): string {
  const { name, relation, language, customGreeting } = guest;
  if (customGreeting) return customGreeting;

  const firstName = name.split(' ')[0];

  const templates: Record<string, Record<string, string>> = {
    EN: {
      FAMILY:    `${firstName}, this day would be incomplete without family like you.`,
      FRIEND:    `${firstName}, we couldn't imagine this day without you.`,
      COLLEAGUE: `${firstName}, we're so glad to share this moment with you.`,
      OTHER:     `${firstName}, we're honoured to have you join us.`,
    },
    AR: {
      FAMILY:    `${firstName}، هذا اليوم لن يكتمل بدون عائلة كريمة مثلك.`,
      FRIEND:    `${firstName}، لم نتخيل هذا اليوم دونك.`,
      COLLEAGUE: `${firstName}، يسعدنا مشاركتك هذه اللحظة.`,
      OTHER:     `${firstName}، نشرف بحضورك معنا.`,
    },
  };

  return templates[language]?.[relation] ?? `${firstName}, you're invited.`;
}

// ─── FLOW CONFIG ──────────────────────────────────────────
function buildFlowConfig(guest: GuestWithEvent) {
  if (guest.event.flowConfig) return guest.event.flowConfig;

  const isColleague = guest.relation === 'COLLEAGUE';

  // COLLEAGUE: skip game, tease, maze — more formal shorter flow
  const screens = isColleague
    ? ['loading', 'hook', 'welcome', 'envelope', 'ai', 'reveal', 'card', 'memories', 'details', 'rsvp']
    : ['loading', 'hook', 'welcome', 'envelope', 'tease', 'game', 'maze', 'ai', 'reveal', 'card', 'memories', 'details', 'rsvp'];

  const questions = isColleague
    ? [] // no questions for colleague → GameScreen redirects to ai immediately
    : QUESTIONS_BY_RELATION[guest.relation] ?? QUESTIONS_BY_RELATION['FRIEND'];

  return { screens, questions };
}

// ─── QUESTION BANK ────────────────────────────────────────
const QUESTIONS_BY_RELATION: Record<string, Array<{ q: string; opts: string[] }>> = {
  FAMILY: [
    {
      q: 'As family, what does this moment mean to you?',
      opts: ['Pure joy and pride', 'A new chapter begins', 'Love is everything'],
    },
    {
      q: 'What do you wish for Abdullah and Esraa?',
      opts: ['A lifetime of happiness', 'Endless blessings', 'Adventure together'],
    },
  ],
  FRIEND: [
    {
      q: 'Be honest — are you ready for what is inside?',
      opts: ['Absolutely, yes', 'Honestly not sure', 'Just open it already'],
    },
    {
      q: 'How long have you known this couple?',
      opts: ['Since forever', 'A few years', 'We met recently'],
    },
    {
      q: 'What do you wish for them most?',
      opts: ['Endless laughter', 'Deep peace and love', 'Many adventures ahead'],
    },
  ],
  OTHER: [
    {
      q: 'What brings you joy most?',
      opts: ['Family moments', 'Celebrating love', 'Being part of memories'],
    },
  ],
};
