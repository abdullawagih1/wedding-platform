import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Seeding database...');

  const password = await bcrypt.hash('demo1234', 12);

  // Create sample event
  const event = await prisma.event.upsert({
    where: { slug: 'abdullah-esraa-2026' },
    update: {},
    create: {
      slug: 'abdullah-esraa-2026',
      ownerEmail: 'owner@example.com',
      ownerPassword: password,
      brideName: 'Esraa',
      groomName: 'Abdullah',
      tagline: '"Two hearts, one forever."',
      eventDate: new Date('2026-06-26T18:00:00.000Z'),
      venueName: 'Regency Wedding Hall',
      venueAddress: 'Minya al-Qamh',
      venueCity: 'Minya al-Qamh',
      venueCountry: 'Egypt',
      mapLink: 'https://maps.app.goo.gl/JfNor2VE5TUiLSdJ8',
      theme: 'ELEGANT',
      locale: 'EN',
      isPublished: true,
      storyChapters: [
        { icon: '☕', title: '"It started with a simple hello…"', body: 'A coffee, a smile, and something completely unexplainable.' },
        { icon: '🌍', title: '"Then came the beautiful chaos"', body: 'Adventures, arguments, and endless laughter.' },
        { icon: '💍', title: '"And somehow… it worked."', body: 'One question changed everything.' },
      ],
    },
  });

  // Create sample guests
  const guests = [
    { name: 'Sarah Johnson', email: 'sarah@example.com', relation: 'FRIEND' as const },
    { name: 'Omar Al-Rashid', email: 'omar@example.com', relation: 'FAMILY' as const },
    { name: 'Elena Martinez', email: 'elena@example.com', relation: 'COLLEAGUE' as const },
  ];

  for (const g of guests) {
    await prisma.guest.upsert({
      where: { inviteToken: `demo-${g.name.toLowerCase().replace(/ /g, '-')}` },
      update: {},
      create: {
        eventId: event.id,
        ...g,
        inviteToken: `demo-${g.name.toLowerCase().replace(/ /g, '-')}`,
        language: 'EN',
      },
    });
  }

  // Create memories
  const memoryData = [
    { icon: '☕', caption: 'A coffee, a smile, and something completely unexplainable.' },
    { icon: '🌍', caption: 'Adventures, arguments, and endless laughter.' },
    { icon: '💍', caption: 'One question changed everything.' },
  ];

  for (const [i, mem] of memoryData.entries()) {
    await prisma.memory.create({
      data: { eventId: event.id, ...mem, order: i },
    }).catch(() => {});
  }

  console.log('✅ Seed complete');
  console.log('\nSample invite URLs:');

  const allGuests = await prisma.guest.findMany({ where: { eventId: event.id } });
  allGuests.forEach(g => {
    console.log(`  ${g.name}: http://localhost:3000/invite/${g.inviteToken}`);
  });

  console.log('\nAdmin login: owner@example.com / demo1234');
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect());
