import { z } from 'zod';

export const registerSchema = z.object({
  body: z.object({
    email: z.string().email('Invalid email format'),
    password: z.string().min(8, 'Password must be at least 8 characters'),
    name: z.string().min(2, 'Name must be at least 2 characters'),
  }),
});

export const loginSchema = z.object({
  body: z.object({
    email: z.string().email('Invalid email format'),
    password: z.string().min(1, 'Password is required'),
  }),
});

export const createEventSchema = z.object({
  body: z.object({
    eventCode: z.string().min(3, 'Event code must be at least 3 characters').max(20),
    name: z.string().min(3, 'Event name must be at least 3 characters').max(100),
    venue: z.string().min(3, 'Venue must be at least 3 characters').max(100),
    category: z.enum(['CONCERT', 'CONFERENCE', 'SPORTS', 'THEATRE']),
    dateTime: z.string().datetime('Invalid date format'),
    price: z.number().positive('Price must be positive'),
    seatsTotal: z.number().int().positive('Total seats must be a positive integer'),
  }),
});

export const updateEventSchema = z.object({
  params: z.object({
    id: z.string().min(1, 'Invalid event ID'),
  }),
  body: z.object({
    eventCode: z.string().min(3).max(20).optional(),
    name: z.string().min(3).max(100).optional(),
    venue: z.string().min(3).max(100).optional(),
    category: z.enum(['CONCERT', 'CONFERENCE', 'SPORTS', 'THEATRE']).optional(),
    dateTime: z.string().datetime().optional(),
    price: z.number().positive().optional(),
    seatsTotal: z.number().int().positive().optional(),
    seatsAvailable: z.number().int().min(0).optional(),
  }),
});

export const eventIdSchema = z.object({
  params: z.object({
    id: z.string().min(1, 'Invalid event ID'),
  }),
});

export const bookEventSchema = z.object({
  params: z.object({
    id: z.string().min(1, 'Invalid event ID'),
  }),
  body: z.object({
    tickets: z.number().int({ message: 'Tickets must be a whole number' }).min(1, 'Must book at least 1 ticket'),
  }),
});

export const addSeatsSchema = z.object({
  params: z.object({
    id: z.string().min(1, 'Invalid event ID'),
  }),
  body: z.object({
    seats: z.number().int().positive('Seats to add must be positive'),
  }),
});

const numericQuery = (value: unknown): unknown => {
  if (typeof value === 'string' && value.trim() !== '') {
    const n = Number(value);
    return Number.isNaN(n) ? value : n;
  }
  return value;
};

export const searchEventsSchema = z.object({
  query: z.object({
    name: z.string().optional(),
    venue: z.string().optional(),
    category: z.enum(['CONCERT', 'CONFERENCE', 'SPORTS', 'THEATRE']).optional(),
    dateFrom: z.string().datetime().optional(),
    dateTo: z.string().datetime().optional(),
    minPrice: z.preprocess(numericQuery, z.number().positive().optional()),
    maxPrice: z.preprocess(numericQuery, z.number().positive().optional()),
    page: z.preprocess(numericQuery, z.number().int().positive().default(1)),
    limit: z.preprocess(numericQuery, z.number().int().positive().max(100).default(10)),
  }),
});

export const cancelBookingSchema = z.object({
  params: z.object({
    id: z.string().min(1, 'Invalid booking ID'),
  }),
});

export type RegisterInput = z.infer<typeof registerSchema.shape.body>;
export type LoginInput = z.infer<typeof loginSchema.shape.body>;
export type CreateEventInput = z.infer<typeof createEventSchema.shape.body>;
export type UpdateEventInput = z.infer<typeof updateEventSchema.shape.body>;
export type BookEventInput = z.infer<typeof bookEventSchema.shape.body>;
export type AddSeatsInput = z.infer<typeof addSeatsSchema.shape.body>;
export type SearchEventsInput = z.infer<typeof searchEventsSchema.shape.query>;
export type CancelBookingInput = z.infer<typeof cancelBookingSchema.shape.params>;