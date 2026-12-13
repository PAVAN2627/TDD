import { Role } from '@prisma/client';
import { Router } from 'express';
import { eventController } from '../controllers/eventController';
import { authenticate, authorize } from '../middleware/auth';

const router = Router();

// Public routes (search must come before /:id)
router.get('/', eventController.getEvents);
router.get('/search', eventController.getEvents);
router.get('/:id', eventController.getEventById);

// Admin only routes
router.post('/', authenticate, authorize(Role.ADMIN), eventController.createEvent);
router.put('/:id', authenticate, authorize(Role.ADMIN), eventController.updateEvent);
router.delete('/:id', authenticate, authorize(Role.ADMIN), eventController.deleteEvent);
router.post('/:id/add-seats', authenticate, authorize(Role.ADMIN), eventController.addSeats);

export default router;
