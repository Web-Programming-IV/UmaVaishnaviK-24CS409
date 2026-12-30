import express from 'express';
import {
  createBooking,
  getBookings,
  getBookingStats,
  getBookingById,
  updateBooking,
  deleteBooking,
} from '../controllers/bookingController.js';

const router = express.Router();

router.get('/stats/summary', getBookingStats);
router.route('/').post(createBooking).get(getBookings);
router.route('/:id').get(getBookingById).put(updateBooking).delete(deleteBooking);

export default router;
