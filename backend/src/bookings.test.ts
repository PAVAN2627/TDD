import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import request from 'supertest';
import app from './index';
import { prisma } from './lib/prisma';

const JWT_SECRET =
  process.env.JWT_SECRET || 'your-super-secret-jwt-key-change-in-production';

const daysFromNow = (days: number) =>
  new Date(Date.now() + days * 24 * 60 * 60 * 1000);

const signToken = (user: { id: string; email: string; role: string }) =>
  jwt.sign({ userId: user.id, email: user.email, role: user.role }, JWT_SECRET, {
    expiresIn: '7d',
  });

describe('Bookings API', () => {
  let userToken: string;
  let otherToken: string;
  let userId: string;
  let eventId: string;

  const createEvent = async (overrides: {
    dateTime?: Date;
    seatsAvailable?: number;
    seatsTotal?: number;
    price?: number;
    eventCode?: string;
  } = {}) =>
    prisma.event.create({
      data: {
        eventCode: overrides.eventCode ?? 'CONF2025',
        name: 'Tech Conference 2025',
        venue: 'Convention Center',
        category: 'CONFERENCE',
        dateTime: overrides.dateTime ?? daysFromNow(30),
        price: overrides.price ?? 50,
        seatsTotal: overrides.seatsTotal ?? 10,
        seatsAvailable: overrides.seatsAvailable ?? 10,
      },
    });

  const seatsAvailable = async (id: string) =>
    prisma.event.findUniqueOrThrow({ where: { id } }).then((e) => e.seatsAvailable);

  beforeEach(async () => {
    await prisma.booking.deleteMany();
    await prisma.event.deleteMany();
    await prisma.user.deleteMany();

    const hashedPassword = await bcrypt.hash('password123', 12);

    const user = await prisma.user.create({
      data: {
        email: 'user@example.com',
        password: hashedPassword,
        name: 'Regular User',
      },
    });
    userId = user.id;
    userToken = signToken(user);

    const other = await prisma.user.create({
      data: {
        email: 'other@example.com',
        password: hashedPassword,
        name: 'Other User',
      },
    });
    otherToken = signToken(other);

    const event = await createEvent();
    eventId = event.id;
  });

  describe('POST /api/events/:id/book', () => {
    it('should book tickets, store the booking and decrease seats', async () => {
      const response = await request(app)
        .post(`/api/events/${eventId}/book`)
        .set('Authorization', `Bearer ${userToken}`)
        .send({ tickets: 2 })
        .expect(201);

      expect(response.body.success).toBe(true);
      expect(response.body.data.tickets).toBe(2);
      expect(response.body.data.totalPrice).toBe(100);
      expect(response.body.data.status).toBe('CONFIRMED');
      expect(response.body.data.userId).toBe(userId);
      expect(response.body.data.eventId).toBe(eventId);
      expect(response.body.data.bookedAt).toBeDefined();
      expect(response.body.data.event.name).toBe('Tech Conference 2025');

      expect(await seatsAvailable(eventId)).toBe(8);
    });

    it('should reject booking 0 tickets and leave seats unchanged', async () => {
      const response = await request(app)
        .post(`/api/events/${eventId}/book`)
        .set('Authorization', `Bearer ${userToken}`)
        .send({ tickets: 0 })
        .expect(400);

      expect(response.body.success).toBe(false);
      expect(await seatsAvailable(eventId)).toBe(10);
    });

    it('should reject booking a fractional ticket count', async () => {
      const response = await request(app)
        .post(`/api/events/${eventId}/book`)
        .set('Authorization', `Bearer ${userToken}`)
        .send({ tickets: 1.5 })
        .expect(400);

      expect(response.body.success).toBe(false);
      expect(await seatsAvailable(eventId)).toBe(10);
    });

    it('should reject booking more tickets than seats available', async () => {
      const response = await request(app)
        .post(`/api/events/${eventId}/book`)
        .set('Authorization', `Bearer ${userToken}`)
        .send({ tickets: 11 })
        .expect(400);

      expect(response.body.success).toBe(false);
      expect(response.body.error).toBe('Only 10 seats available');
      expect(await seatsAvailable(eventId)).toBe(10);

      const bookings = await prisma.booking.count({ where: { eventId } });
      expect(bookings).toBe(0);
    });

    it('should reject booking a past event', async () => {
      const pastEvent = await createEvent({
        eventCode: 'PAST2024',
        dateTime: daysFromNow(-1),
      });

      const response = await request(app)
        .post(`/api/events/${pastEvent.id}/book`)
        .set('Authorization', `Bearer ${userToken}`)
        .send({ tickets: 1 })
        .expect(400);

      expect(response.body.success).toBe(false);
      expect(response.body.error).toBe('Cannot book past events');
      expect(await seatsAvailable(pastEvent.id)).toBe(10);
    });

    it('should reject booking a sold-out event', async () => {
      const soldOut = await createEvent({
        eventCode: 'SOLDOUT2025',
        seatsAvailable: 0,
      });

      const response = await request(app)
        .post(`/api/events/${soldOut.id}/book`)
        .set('Authorization', `Bearer ${userToken}`)
        .send({ tickets: 1 })
        .expect(400);

      expect(response.body.success).toBe(false);
      expect(await seatsAvailable(soldOut.id)).toBe(0);
    });

    it('should reject booking without authentication', async () => {
      const response = await request(app)
        .post(`/api/events/${eventId}/book`)
        .send({ tickets: 1 })
        .expect(401);

      expect(response.body.success).toBe(false);
      expect(await seatsAvailable(eventId)).toBe(10);
    });

    it('should return 404 when booking a non-existent event', async () => {
      const response = await request(app)
        .post('/api/events/nonexistent-id-123/book')
        .set('Authorization', `Bearer ${userToken}`)
        .send({ tickets: 1 })
        .expect(404);

      expect(response.body.success).toBe(false);
      expect(response.body.error).toBe('Event not found');
    });

    it('should prevent overselling across sequential bookings', async () => {
      await request(app)
        .post(`/api/events/${eventId}/book`)
        .set('Authorization', `Bearer ${userToken}`)
        .send({ tickets: 8 })
        .expect(201);

      const response = await request(app)
        .post(`/api/events/${eventId}/book`)
        .set('Authorization', `Bearer ${userToken}`)
        .send({ tickets: 3 })
        .expect(400);

      expect(response.body.error).toBe('Only 2 seats available');
      expect(await seatsAvailable(eventId)).toBe(2);
    });
  });

  describe('GET /api/bookings/me', () => {
    it('should return only the logged-in user bookings', async () => {
      await request(app)
        .post(`/api/events/${eventId}/book`)
        .set('Authorization', `Bearer ${userToken}`)
        .send({ tickets: 2 })
        .expect(201);

      await request(app)
        .post(`/api/events/${eventId}/book`)
        .set('Authorization', `Bearer ${otherToken}`)
        .send({ tickets: 1 })
        .expect(201);

      const response = await request(app)
        .get('/api/bookings/me')
        .set('Authorization', `Bearer ${userToken}`)
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data).toHaveLength(1);
      expect(response.body.data[0].tickets).toBe(2);
      expect(response.body.data[0].event.name).toBe('Tech Conference 2025');
    });

    it('should reject unauthenticated request', async () => {
      const response = await request(app).get('/api/bookings/me').expect(401);
      expect(response.body.success).toBe(false);
    });
  });

  describe('POST /api/bookings/:id/cancel', () => {
    const book = async (token: string, tickets = 2) => {
      const res = await request(app)
        .post(`/api/events/${eventId}/book`)
        .set('Authorization', `Bearer ${token}`)
        .send({ tickets })
        .expect(201);
      return res.body.data as { id: string };
    };

    it('should cancel own booking and return tickets to the event', async () => {
      const booking = await book(userToken, 3);
      expect(await seatsAvailable(eventId)).toBe(7);

      const response = await request(app)
        .post(`/api/bookings/${booking.id}/cancel`)
        .set('Authorization', `Bearer ${userToken}`)
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data.status).toBe('CANCELLED');
      expect(response.body.data.cancelledAt).not.toBeNull();
      expect(await seatsAvailable(eventId)).toBe(10);
    });

    it('should reject cancelling the same booking twice', async () => {
      const booking = await book(userToken);

      await request(app)
        .post(`/api/bookings/${booking.id}/cancel`)
        .set('Authorization', `Bearer ${userToken}`)
        .expect(200);

      const response = await request(app)
        .post(`/api/bookings/${booking.id}/cancel`)
        .set('Authorization', `Bearer ${userToken}`)
        .expect(400);

      expect(response.body.success).toBe(false);
      expect(response.body.error).toBe('Booking is already cancelled');
      // Seats must not be returned a second time
      expect(await seatsAvailable(eventId)).toBe(10);
    });

    it('should reject cancelling another user booking', async () => {
      const booking = await book(userToken);

      const response = await request(app)
        .post(`/api/bookings/${booking.id}/cancel`)
        .set('Authorization', `Bearer ${otherToken}`)
        .expect(403);

      expect(response.body.success).toBe(false);
      expect(response.body.error).toBe('You can only cancel your own bookings');
      expect(await seatsAvailable(eventId)).toBe(8);
    });

    it('should reject cancelling a booking for a past event', async () => {
      const pastEvent = await createEvent({
        eventCode: 'PAST2024',
        dateTime: daysFromNow(-1),
      });
      const booking = await prisma.booking.create({
        data: {
          userId,
          eventId: pastEvent.id,
          tickets: 2,
          totalPrice: 100,
          status: 'CONFIRMED',
        },
      });

      const response = await request(app)
        .post(`/api/bookings/${booking.id}/cancel`)
        .set('Authorization', `Bearer ${userToken}`)
        .expect(400);

      expect(response.body.success).toBe(false);
      expect(response.body.error).toBe('Cannot cancel booking for past events');
    });

    it('should return 404 for a non-existent booking', async () => {
      const response = await request(app)
        .post('/api/bookings/nonexistent-id-123/cancel')
        .set('Authorization', `Bearer ${userToken}`)
        .expect(404);

      expect(response.body.success).toBe(false);
      expect(response.body.error).toBe('Booking not found');
    });

    it('should reject cancelling without authentication', async () => {
      const booking = await book(userToken);

      const response = await request(app)
        .post(`/api/bookings/${booking.id}/cancel`)
        .expect(401);

      expect(response.body.success).toBe(false);
    });
  });
});
