import { Booking, Event, Role } from '@prisma/client';

export type { User, Event, Booking, Role, Category, BookingStatus } from '@prisma/client';

export interface AuthPayload {
  userId: string;
  email: string;
  role: Role;
}

/** Event as returned by the API: Decimal price serialized to a plain number. */
export interface SerializedEvent extends Omit<Event, 'price'> {
  price: number;
  isSoldOut: boolean;
  isPast: boolean;
  canBook: boolean;
}

export type EventWithAvailability = SerializedEvent;

/** Booking as returned by the API: Decimal totalPrice serialized to a plain number. */
export interface SerializedBooking extends Omit<Booking, 'totalPrice'> {
  totalPrice: number;
  event: SerializedEvent;
}

export type BookingWithEvent = SerializedBooking;