import { PrismaClient, Role, Category } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  const adminPassword = await bcrypt.hash('admin1234', 10);
  const userPassword = await bcrypt.hash('user1234', 10);

  await prisma.user.upsert({
    where: { email: 'admin@eventhub.com' },
    update: {},
    create: {
      email: 'admin@eventhub.com',
      name: 'Admin User',
      password: adminPassword,
      role: Role.ADMIN,
    },
  });

  const demoUser = await prisma.user.upsert({
    where: { email: 'user@eventhub.com' },
    update: { name: 'Aarav Sharma' },
    create: {
      email: 'user@eventhub.com',
      name: 'Aarav Sharma',
      password: userPassword,
      role: Role.USER,
    },
  });

  // Remove legacy sample events if re-seeding
  await prisma.booking.deleteMany();
  await prisma.event.deleteMany();

  const sampleEvents = [
    {
      eventCode: 'CONC2027-01',
      name: 'Arijit Singh Live in Concert',
      venue: 'DY Patil Stadium, Navi Mumbai',
      category: Category.CONCERT,
      dateTime: new Date('2027-04-15T14:00:00.000Z'),
      price: 2499.0,
      seatsTotal: 500,
      seatsAvailable: 142,
    },
    {
      eventCode: 'CONF2027-02',
      name: 'India TypeScript & AI Summit',
      venue: 'BIEC Convention Centre, Bengaluru',
      category: Category.CONFERENCE,
      dateTime: new Date('2027-05-20T04:00:00.000Z'),
      price: 3999.0,
      seatsTotal: 300,
      seatsAvailable: 85,
    },
    {
      eventCode: 'SPRT2027-03',
      name: 'Indian Premier T20 Finals',
      venue: 'Narendra Modi Stadium, Ahmedabad',
      category: Category.SPORTS,
      dateTime: new Date('2027-06-12T14:00:00.000Z'),
      price: 4500.0,
      seatsTotal: 1000,
      seatsAvailable: 0, // Sold out example
    },
    {
      eventCode: 'THTR2027-04',
      name: 'Mughal-e-Azam: The Musical',
      venue: 'Jawaharlal Nehru Auditorium, New Delhi',
      category: Category.THEATRE,
      dateTime: new Date('2027-07-08T13:30:00.000Z'),
      price: 1800.0,
      seatsTotal: 250,
      seatsAvailable: 64,
    },
    {
      eventCode: 'CONC2027-05',
      name: 'NH7 Weekender Indie Night',
      venue: 'Mahalaxmi Lawns, Pune',
      category: Category.CONCERT,
      dateTime: new Date('2027-08-22T15:30:00.000Z'),
      price: 1299.0,
      seatsTotal: 200,
      seatsAvailable: 118,
    },
    {
      eventCode: 'CONF2027-06',
      name: 'Hyderabad Cloud & DevOps Expo',
      venue: 'HITEX Exhibition Centre, Hyderabad',
      category: Category.CONFERENCE,
      dateTime: new Date('2027-09-10T04:30:00.000Z'),
      price: 2999.0,
      seatsTotal: 400,
      seatsAvailable: 210,
    },
  ];

  const createdEvents = [];
  for (const eventData of sampleEvents) {
    const event = await prisma.event.create({
      data: eventData,
    });
    createdEvents.push(event);
  }

  if (createdEvents.length > 0) {
    await prisma.booking.create({
      data: {
        userId: demoUser.id,
        eventId: createdEvents[0].id,
        tickets: 2,
        totalPrice: 4998.0,
      },
    });
  }

  console.log('Seed completed successfully.');
}

main()
  .catch((e) => {
    console.error('Seed failed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
