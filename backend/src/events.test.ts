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

describe('Events API', () => {
  let adminToken: string;
  let userToken: string;
  let userId: string;

  beforeEach(async () => {
    await prisma.booking.deleteMany();
    await prisma.event.deleteMany();
    await prisma.user.deleteMany();

    const hashedPassword = await bcrypt.hash('password123', 12);

    const admin = await prisma.user.create({
      data: {
        email: 'admin@example.com',
        password: hashedPassword,
        name: 'Admin User',
        role: 'ADMIN',
      },
    });
    adminToken = signToken(admin);

    const user = await prisma.user.create({
      data: {
        email: 'user@example.com',
        password: hashedPassword,
        name: 'Regular User',
        role: 'USER',
      },
    });
    userId = user.id;
    userToken = signToken(user);
  });

  describe('POST /api/events (Admin only)', () => {
    const validPayload = () => ({
      eventCode: 'CONF2025',
      name: 'Tech Conference 2025',
      venue: 'Convention Center',
      category: 'CONFERENCE',
      dateTime: daysFromNow(30).toISOString(),
      price: 299.99,
      seatsTotal: 100,
    });

    it('should create an event successfully as admin', async () => {
      const response = await request(app)
        .post('/api/events')
        .set('Authorization', `Bearer ${adminToken}`)
        .send(validPayload())
        .expect(201);

      expect(response.body.success).toBe(true);
      expect(response.body.data.eventCode).toBe('CONF2025');
      expect(response.body.data.name).toBe('Tech Conference 2025');
      expect(response.body.data.seatsAvailable).toBe(100);
      expect(response.body.data.canBook).toBe(true);
      expect(response.body.data.price).toBe(299.99);
    });

    it('should reject event creation with duplicate event code', async () => {
      await request(app)
        .post('/api/events')
        .set('Authorization', `Bearer ${adminToken}`)
        .send(validPayload())
        .expect(201);

      const response = await request(app)
        .post('/api/events')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ ...validPayload(), name: 'Another Conference' })
        .expect(409);

      expect(response.body.success).toBe(false);
      expect(response.body.error).toBe('Event code already exists');
    });

    it('should reject event creation by non-admin user', async () => {
      const response = await request(app)
        .post('/api/events')
        .set('Authorization', `Bearer ${userToken}`)
        .send(validPayload())
        .expect(403);

      expect(response.body.success).toBe(false);
      expect(response.body.error).toBe('Insufficient permissions');
    });

    it('should reject event creation without authentication', async () => {
      const response = await request(app)
        .post('/api/events')
        .send(validPayload())
        .expect(401);

      expect(response.body.success).toBe(false);
    });

    it('should reject event creation with invalid payload', async () => {
      const response = await request(app)
        .post('/api/events')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ ...validPayload(), price: -5 })
        .expect(400);

      expect(response.body.success).toBe(false);
      expect(response.body.error).toBe('Validation failed');
    });
  });

  describe('GET /api/events', () => {
    beforeEach(async () => {
      await prisma.event.createMany({
        data: [
          {
            eventCode: 'CONF2025',
            name: 'Tech Conference 2025',
            venue: 'Convention Center',
            category: 'CONFERENCE',
            dateTime: daysFromNow(10),
            price: 299.99,
            seatsTotal: 100,
            seatsAvailable: 100,
          },
          {
            eventCode: 'CONCERT2025',
            name: 'Summer Concert',
            venue: 'Outdoor Arena',
            category: 'CONCERT',
            dateTime: daysFromNow(20),
            price: 149.99,
            seatsTotal: 500,
            seatsAvailable: 450,
          },
          {
            eventCode: 'SPORTS2025',
            name: 'Championship Game',
            venue: 'City Stadium',
            category: 'SPORTS',
            dateTime: daysFromNow(30),
            price: 89.99,
            seatsTotal: 1000,
            seatsAvailable: 0,
          },
          {
            eventCode: 'PAST2024',
            name: 'Old Event',
            venue: 'Old Venue',
            category: 'THEATRE',
            dateTime: daysFromNow(-5),
            price: 50,
            seatsTotal: 100,
            seatsAvailable: 100,
          },
        ],
      });
    });

    it('should return paginated list of upcoming events only', async () => {
      const response = await request(app).get('/api/events').expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data).toHaveLength(3);
      expect(response.body.pagination.total).toBe(3);
      // Ordered by date ascending
      expect(response.body.data[0].eventCode).toBe('CONF2025');
    });

    it('should filter events by category', async () => {
      const response = await request(app)
        .get('/api/events?category=CONCERT')
        .expect(200);

      expect(response.body.data).toHaveLength(1);
      expect(response.body.data[0].category).toBe('CONCERT');
    });

    it('should filter events by name (case-insensitive)', async () => {
      const response = await request(app)
        .get('/api/events?name=tech')
        .expect(200);

      expect(response.body.data).toHaveLength(1);
      expect(response.body.data[0].name).toContain('Tech');
    });

    it('should filter events by venue', async () => {
      const response = await request(app)
        .get('/api/events?venue=stadium')
        .expect(200);

      expect(response.body.data).toHaveLength(1);
      expect(response.body.data[0].eventCode).toBe('SPORTS2025');
      expect(response.body.data[0].isSoldOut).toBe(true);
    });

    it('should filter events by price range', async () => {
      const response = await request(app)
        .get('/api/events?minPrice=100&maxPrice=200')
        .expect(200);

      expect(response.body.data).toHaveLength(1);
      expect(response.body.data[0].price).toBe(149.99);
    });

    it('should filter events by date range', async () => {
      const from = daysFromNow(15).toISOString();
      const to = daysFromNow(25).toISOString();
      const response = await request(app)
        .get(`/api/events?dateFrom=${from}&dateTo=${to}`)
        .expect(200);

      expect(response.body.data).toHaveLength(1);
      expect(response.body.data[0].eventCode).toBe('CONCERT2025');
    });

    it('should support pagination', async () => {
      const response = await request(app)
        .get('/api/events?page=1&limit=2')
        .expect(200);

      expect(response.body.data).toHaveLength(2);
      expect(response.body.pagination.page).toBe(1);
      expect(response.body.pagination.limit).toBe(2);
      expect(response.body.pagination.totalPages).toBe(2);
    });

    it('should support the /search alias', async () => {
      const response = await request(app)
        .get('/api/events/search?category=SPORTS')
        .expect(200);

      expect(response.body.data).toHaveLength(1);
    });
  });

  describe('GET /api/events/:id', () => {
    let eventId: string;

    beforeEach(async () => {
      const event = await prisma.event.create({
        data: {
          eventCode: 'CONF2025',
          name: 'Tech Conference 2025',
          venue: 'Convention Center',
          category: 'CONFERENCE',
          dateTime: daysFromNow(30),
          price: 299.99,
          seatsTotal: 100,
          seatsAvailable: 75,
        },
      });
      eventId = event.id;
    });

    it('should return event details with availability info', async () => {
      const response = await request(app)
        .get(`/api/events/${eventId}`)
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data.id).toBe(eventId);
      expect(response.body.data.seatsAvailable).toBe(75);
      expect(response.body.data.isSoldOut).toBe(false);
      expect(response.body.data.canBook).toBe(true);
    });

    it('should return 404 for non-existent event', async () => {
      const response = await request(app)
        .get('/api/events/nonexistent-id-123')
        .expect(404);

      expect(response.body.success).toBe(false);
      expect(response.body.error).toBe('Event not found');
    });
  });

  describe('PUT /api/events/:id (Admin only)', () => {
    let eventId: string;

    beforeEach(async () => {
      const event = await prisma.event.create({
        data: {
          eventCode: 'CONF2025',
          name: 'Tech Conference 2025',
          venue: 'Convention Center',
          category: 'CONFERENCE',
          dateTime: daysFromNow(30),
          price: 299.99,
          seatsTotal: 100,
          seatsAvailable: 100,
        },
      });
      eventId = event.id;
    });

    it('should update event successfully as admin', async () => {
      const response = await request(app)
        .put(`/api/events/${eventId}`)
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ name: 'Updated Tech Conference', price: 349.99 })
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data.name).toBe('Updated Tech Conference');
      expect(response.body.data.price).toBe(349.99);
    });

    it('should reject update with duplicate event code', async () => {
      await prisma.event.create({
        data: {
          eventCode: 'OTHER2025',
          name: 'Other Event',
          venue: 'Other Venue',
          category: 'CONCERT',
          dateTime: daysFromNow(40),
          price: 100,
          seatsTotal: 50,
          seatsAvailable: 50,
        },
      });

      const response = await request(app)
        .put(`/api/events/${eventId}`)
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ eventCode: 'OTHER2025' })
        .expect(409);

      expect(response.body.success).toBe(false);
      expect(response.body.error).toBe('Event code already exists');
    });

    it('should allow keeping the same event code on update', async () => {
      const response = await request(app)
        .put(`/api/events/${eventId}`)
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ eventCode: 'CONF2025', name: 'Renamed Conference' })
        .expect(200);

      expect(response.body.data.eventCode).toBe('CONF2025');
    });

    it('should adjust seatsAvailable when seatsTotal is updated', async () => {
      await prisma.booking.create({
        data: {
          userId,
          eventId,
          tickets: 20,
          totalPrice: 5999.8,
          status: 'CONFIRMED',
        },
      });
      await prisma.event.update({
        where: { id: eventId },
        data: { seatsAvailable: 80 },
      });

      const response = await request(app)
        .put(`/api/events/${eventId}`)
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ seatsTotal: 150 })
        .expect(200);

      expect(response.body.data.seatsTotal).toBe(150);
      expect(response.body.data.seatsAvailable).toBe(130);
    });

    it('should reject reducing seatsTotal below booked seats', async () => {
      await prisma.booking.create({
        data: {
          userId,
          eventId,
          tickets: 20,
          totalPrice: 5999.8,
          status: 'CONFIRMED',
        },
      });
      await prisma.event.update({
        where: { id: eventId },
        data: { seatsAvailable: 80 },
      });

      const response = await request(app)
        .put(`/api/events/${eventId}`)
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ seatsTotal: 10 })
        .expect(400);

      expect(response.body.success).toBe(false);
      expect(response.body.error).toBe(
        'Cannot reduce total seats below booked seats'
      );
    });

    it('should reject update by non-admin', async () => {
      const response = await request(app)
        .put(`/api/events/${eventId}`)
        .set('Authorization', `Bearer ${userToken}`)
        .send({ name: 'Hacked' })
        .expect(403);

      expect(response.body.success).toBe(false);
    });
  });

  describe('DELETE /api/events/:id (Admin only)', () => {
    let eventId: string;

    beforeEach(async () => {
      const event = await prisma.event.create({
        data: {
          eventCode: 'CONF2025',
          name: 'Tech Conference 2025',
          venue: 'Convention Center',
          category: 'CONFERENCE',
          dateTime: daysFromNow(30),
          price: 299.99,
          seatsTotal: 100,
          seatsAvailable: 100,
        },
      });
      eventId = event.id;
    });

    it('should delete event successfully as admin', async () => {
      const response = await request(app)
        .delete(`/api/events/${eventId}`)
        .set('Authorization', `Bearer ${adminToken}`)
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.message).toBe('Event deleted successfully');

      const gone = await prisma.event.findUnique({ where: { id: eventId } });
      expect(gone).toBeNull();
    });

    it('should reject deletion of event with confirmed bookings', async () => {
      await prisma.booking.create({
        data: {
          userId,
          eventId,
          tickets: 10,
          totalPrice: 2999.9,
          status: 'CONFIRMED',
        },
      });

      const response = await request(app)
        .delete(`/api/events/${eventId}`)
        .set('Authorization', `Bearer ${adminToken}`)
        .expect(400);

      expect(response.body.success).toBe(false);
      expect(response.body.error).toBe(
        'Cannot delete event with confirmed bookings'
      );
    });

    it('should return 404 for non-existent event', async () => {
      const response = await request(app)
        .delete('/api/events/nonexistent-id-123')
        .set('Authorization', `Bearer ${adminToken}`)
        .expect(404);

      expect(response.body.success).toBe(false);
    });
  });

  describe('POST /api/events/:id/add-seats (Admin only)', () => {
    let eventId: string;

    beforeEach(async () => {
      const event = await prisma.event.create({
        data: {
          eventCode: 'CONF2025',
          name: 'Tech Conference 2025',
          venue: 'Convention Center',
          category: 'CONFERENCE',
          dateTime: daysFromNow(30),
          price: 299.99,
          seatsTotal: 100,
          seatsAvailable: 50,
        },
      });
      eventId = event.id;
    });

    it('should add seats successfully as admin', async () => {
      const response = await request(app)
        .post(`/api/events/${eventId}/add-seats`)
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ seats: 50 })
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data.seatsTotal).toBe(150);
      expect(response.body.data.seatsAvailable).toBe(100);
    });

    it('should reject adding seats by non-admin', async () => {
      const response = await request(app)
        .post(`/api/events/${eventId}/add-seats`)
        .set('Authorization', `Bearer ${userToken}`)
        .send({ seats: 50 })
        .expect(403);

      expect(response.body.success).toBe(false);
    });

    it('should reject adding zero or negative seats', async () => {
      const response = await request(app)
        .post(`/api/events/${eventId}/add-seats`)
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ seats: 0 })
        .expect(400);

      expect(response.body.success).toBe(false);
    });
  });
});
