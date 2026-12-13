import { Request, Response } from 'express';
import { asyncHandler } from '../middleware/errorHandler';
import { eventService } from '../services/eventService';
import {
  addSeatsSchema,
  createEventSchema,
  eventIdSchema,
  searchEventsSchema,
  updateEventSchema,
} from '../validators/schemas';

export const eventController = {
  createEvent: asyncHandler(async (req: Request, res: Response) => {
    const validated = createEventSchema.parse(req);
    const event = await eventService.createEvent({
      ...validated.body,
      dateTime: new Date(validated.body.dateTime),
    });

    res.status(201).json({
      success: true,
      data: event,
      message: 'Event created successfully',
    });
  }),

  getEvents: asyncHandler(async (req: Request, res: Response) => {
    const validated = searchEventsSchema.parse(req);
    const result = await eventService.getEvents(validated.query);

    res.json({
      success: true,
      data: result.data,
      pagination: result.pagination,
    });
  }),

  getEventById: asyncHandler(async (req: Request, res: Response) => {
    const validated = eventIdSchema.parse(req);
    const event = await eventService.getEventById(validated.params.id);

    res.json({
      success: true,
      data: event,
    });
  }),

  updateEvent: asyncHandler(async (req: Request, res: Response) => {
    const validated = updateEventSchema.parse(req);
    const updateData = { ...validated.body };
    if (updateData.dateTime) {
      updateData.dateTime = new Date(updateData.dateTime).toISOString();
    }

    const event = await eventService.updateEvent(validated.params.id, {
      ...updateData,
      dateTime: updateData.dateTime ? new Date(updateData.dateTime) : undefined,
    });

    res.json({
      success: true,
      data: event,
      message: 'Event updated successfully',
    });
  }),

  deleteEvent: asyncHandler(async (req: Request, res: Response) => {
    const validated = eventIdSchema.parse(req);
    await eventService.deleteEvent(validated.params.id);

    res.json({
      success: true,
      message: 'Event deleted successfully',
    });
  }),

  addSeats: asyncHandler(async (req: Request, res: Response) => {
    const validated = addSeatsSchema.parse(req);
    const event = await eventService.addSeats(validated.params.id, validated.body.seats);

    res.json({
      success: true,
      data: event,
      message: 'Seats added successfully',
    });
  }),
};
