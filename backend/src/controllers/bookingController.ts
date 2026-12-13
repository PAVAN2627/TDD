import { Request, Response } from 'express';
import { asyncHandler } from '../middleware/errorHandler';
import { bookingService } from '../services/bookingService';
import { bookEventSchema, cancelBookingSchema } from '../validators/schemas';

export const bookingController = {
  bookEvent: asyncHandler(async (req: Request, res: Response) => {
    const validated = bookEventSchema.parse(req);
    const userId = req.user!.userId;

    const booking = await bookingService.createBooking(
      userId,
      validated.params.id,
      validated.body.tickets
    );

    res.status(201).json({
      success: true,
      data: booking,
      message: 'Booking confirmed successfully',
    });
  }),

  getMyBookings: asyncHandler(async (req: Request, res: Response) => {
    const userId = req.user!.userId;
    const bookings = await bookingService.getUserBookings(userId);

    res.json({
      success: true,
      data: bookings,
    });
  }),

  cancelBooking: asyncHandler(async (req: Request, res: Response) => {
    const validated = cancelBookingSchema.parse(req);
    const userId = req.user!.userId;

    const booking = await bookingService.cancelBooking(validated.params.id, userId);

    res.json({
      success: true,
      data: booking,
      message: 'Booking cancelled successfully',
    });
  }),
};
