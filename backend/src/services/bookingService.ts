import { Booking, BookingStatus, Event } from '@prisma/client';
import { AuthorizationError, BusinessRuleError, NotFoundError } from '../errors/AppError';
import { prisma } from '../lib/prisma';
import { BookingWithEvent } from '../types';
import { eventService } from './eventService';

export class BookingService {
  async createBooking(
    userId: string,
    eventId: string,
    tickets: number
  ): Promise<BookingWithEvent> {
    // Business-rule checks first, so invalid requests never touch seats.
    const event = await eventService.getEventById(eventId);

    if (event.isPast) {
      throw new BusinessRuleError('Cannot book past events');
    }
    if (tickets < 1) {
      throw new BusinessRuleError('Must book at least 1 ticket');
    }
    if (tickets > event.seatsAvailable) {
      throw new BusinessRuleError(`Only ${event.seatsAvailable} seats available`);
    }

    const totalPrice = event.price * tickets;

    // Transaction + conditional decrement: the UPDATE only matches while
    // enough seats remain, so concurrent bookings cannot oversell.
    const booking = await prisma.$transaction(async (tx) => {
      const updated = await tx.event.updateMany({
        where: { id: eventId, seatsAvailable: { gte: tickets } },
        data: { seatsAvailable: { decrement: tickets } },
      });
      if (updated.count === 0) {
        throw new BusinessRuleError('Not enough seats available');
      }

      return tx.booking.create({
        data: {
          userId,
          eventId,
          tickets,
          totalPrice,
          status: BookingStatus.CONFIRMED,
        },
        include: { event: true },
      });
    });

    return this.addEventAvailability(booking);
  }

  async getUserBookings(userId: string): Promise<BookingWithEvent[]> {
    const bookings = await prisma.booking.findMany({
      where: { userId },
      include: { event: true },
      orderBy: { bookedAt: 'desc' },
    });

    return bookings.map((b) => this.addEventAvailability(b));
  }

  async getBookingById(bookingId: string): Promise<BookingWithEvent> {
    const booking = await prisma.booking.findUnique({
      where: { id: bookingId },
      include: { event: true },
    });

    if (!booking) {
      throw new NotFoundError('Booking');
    }

    return this.addEventAvailability(booking);
  }

  async cancelBooking(bookingId: string, userId: string): Promise<BookingWithEvent> {
    const booking = await prisma.booking.findUnique({
      where: { id: bookingId },
      include: { event: true },
    });

    if (!booking) {
      throw new NotFoundError('Booking');
    }

    if (booking.userId !== userId) {
      throw new AuthorizationError('You can only cancel your own bookings');
    }

    if (booking.status === BookingStatus.CANCELLED) {
      throw new BusinessRuleError('Booking is already cancelled');
    }

    if (booking.event.dateTime < new Date()) {
      throw new BusinessRuleError('Cannot cancel booking for past events');
    }

    const cancelledBooking = await prisma.$transaction(async (tx) => {
      await tx.event.update({
        where: { id: booking.eventId },
        data: { seatsAvailable: { increment: booking.tickets } },
      });

      return tx.booking.update({
        where: { id: bookingId },
        data: {
          status: BookingStatus.CANCELLED,
          cancelledAt: new Date(),
        },
        include: { event: true },
      });
    });

    return this.addEventAvailability(cancelledBooking);
  }

  private addEventAvailability(booking: Booking & { event: Event }): BookingWithEvent {
    const now = new Date();
    const event = booking.event;
    return {
      ...booking,
      totalPrice: Number(booking.totalPrice),
      event: {
        ...event,
        price: Number(event.price),
        isSoldOut: event.seatsAvailable <= 0,
        isPast: event.dateTime < now,
        canBook: event.seatsAvailable > 0 && event.dateTime > now,
      },
    };
  }
}

export const bookingService = new BookingService();