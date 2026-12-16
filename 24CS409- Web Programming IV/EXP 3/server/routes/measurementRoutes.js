import express from 'express';
import {
  createMeasurement,
  getMyMeasurements,
  updateMeasurement,
  deleteMeasurement,
} from '../controllers/measurementController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = express.Router();

router.route('/').post(protect, createMeasurement).get(protect, getMyMeasurements);
router.route('/:id').put(protect, updateMeasurement).delete(protect, deleteMeasurement);

export default router;
