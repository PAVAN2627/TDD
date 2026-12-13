import { Router } from 'express';
import { bookingController } from '../controllers/bookingController';
import { authenticate } from '../middleware/auth';

const router = Router();

// All booking routes require authentication
router.use(authenticate);

router.post('/events/:id/book', bookingController.bookEvent);
router.get('/bookings/me', bookingController.getMyBookings);
router.post('/bookings/:id/cancel', bookingController.cancelBooking);

export default router;
