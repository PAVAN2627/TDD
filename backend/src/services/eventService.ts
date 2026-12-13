import { Category, Event, Prisma } from '@prisma/client';
import { BusinessRuleError, ConflictError, NotFoundError } from '../errors/AppError';
import { prisma } from '../lib/prisma';
import { EventWithAvailability } from '../types';
import { SearchEventsInput } from '../validators/schemas';

export class EventService {
  async createEvent(data: {
    eventCode: string;
    name: string;
    venue: string;
    category: Category;
    dateTime: Date;
    price: number;
    seatsTotal: number;
  }): Promise<EventWithAvailability> {
    const existingEvent = await prisma.event.findUnique({
      where: { eventCode: data.eventCode },
    });
    if (existingEvent) {
      throw new ConflictError('Event code already exists');
    }

    const event = await prisma.event.create({
      data: { ...data, seatsAvailable: data.seatsTotal },
    });

    return this.addAvailabilityFields(event);
  }

  async getEventById(id: string): Promise<EventWithAvailability> {
    const event = await prisma.event.findUnique({ where: { id } });
    if (!event) {
      throw new NotFoundError('Event');
    }
    return this.addAvailabilityFields(event);
  }

  async getEventByCode(eventCode: string): Promise<EventWithAvailability> {
    const event = await prisma.event.findUnique({ where: { eventCode } });
    if (!event) {
      throw new NotFoundError('Event');
    }
    return this.addAvailabilityFields(event);
  }

  async getEvents(searchParams: SearchEventsInput): Promise<{
    data: EventWithAvailability[];
    pagination: { page: number; limit: number; total: number; totalPages: number };
  }> {
    const {
      name,
      venue,
      category,
      dateFrom,
      dateTo,
      minPrice,
      maxPrice,
      page = 1,
      limit = 10,
    } = searchParams;
    const skip = (page - 1) * limit;

    const dateTime: Prisma.DateTimeFilter = { gte: new Date() };
    if (dateFrom) dateTime.gte = new Date(dateFrom);
    if (dateTo) dateTime.lte = new Date(dateTo);

    const price: Prisma.DecimalFilter = {};
    if (minPrice !== undefined) price.gte = minPrice;
    if (maxPrice !== undefined) price.lte = maxPrice;

    const where: Prisma.EventWhereInput = { dateTime };
    if (name) where.name = { contains: name, mode: 'insensitive' };
    if (venue) where.venue = { contains: venue, mode: 'insensitive' };
    if (category) where.category = category;
    if (Object.keys(price).length > 0) where.price = price;

    const [events, total] = await Promise.all([
      prisma.event.findMany({ where, skip, take: limit, orderBy: { dateTime: 'asc' } }),
      prisma.event.count({ where }),
    ]);

    return {
      data: events.map((e) => this.addAvailabilityFields(e)),
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.max(1, Math.ceil(total / limit)),
      },
    };
  }

  async updateEvent(
    id: string,
    data: Partial<{
      eventCode: string;
      name: string;
      venue: string;
      category: Category;
      dateTime: Date;
      price: number;
      seatsTotal: number;
    }>
  ): Promise<EventWithAvailability> {
    const existingEvent = await prisma.event.findUnique({ where: { id } });
    if (!existingEvent) {
      throw new NotFoundError('Event');
    }

    if (data.eventCode && data.eventCode !== existingEvent.eventCode) {
      const codeExists = await prisma.event.findUnique({
        where: { eventCode: data.eventCode },
      });
      if (codeExists) {
        throw new ConflictError('Event code already exists');
      }
    }

    // If total seats shrink/grow, keep booked seats booked.
    let seatsAvailable = existingEvent.seatsAvailable;
    if (data.seatsTotal !== undefined) {
      const bookedSeats = existingEvent.seatsTotal - existingEvent.seatsAvailable;
      if (data.seatsTotal < bookedSeats) {
        throw new BusinessRuleError('Cannot reduce total seats below booked seats');
      }
      seatsAvailable = data.seatsTotal - bookedSeats;
    }

    const event = await prisma.event.update({
      where: { id },
      data: { ...data, seatsAvailable },
    });

    return this.addAvailabilityFields(event);
  }

  async deleteEvent(id: string): Promise<void> {
    const event = await prisma.event.findUnique({ where: { id } });
    if (!event) {
      throw new NotFoundError('Event');
    }

    const confirmedBookings = await prisma.booking.count({
      where: { eventId: id, status: 'CONFIRMED' },
    });

    if (confirmedBookings > 0) {
      throw new BusinessRuleError('Cannot delete event with confirmed bookings');
    }

    await prisma.event.delete({ where: { id } });
  }

  async addSeats(id: string, seats: number): Promise<EventWithAvailability> {
    const event = await prisma.event.findUnique({ where: { id } });
    if (!event) {
      throw new NotFoundError('Event');
    }

    const updatedEvent = await prisma.event.update({
      where: { id },
      data: {
        seatsTotal: { increment: seats },
        seatsAvailable: { increment: seats },
      },
    });

    return this.addAvailabilityFields(updatedEvent);
  }

  private addAvailabilityFields(event: Event): EventWithAvailability {
    const now = new Date();
    return {
      ...event,
      price: Number(event.price),
      isSoldOut: event.seatsAvailable <= 0,
      isPast: event.dateTime < now,
      canBook: event.seatsAvailable > 0 && event.dateTime > now,
    };
  }
}

export const eventService = new EventService();