import express from 'express';
import {
  createTailor,
  getTailors,
  getTailorById,
  getTailorAvailability,
  updateTailor,
  deleteTailor,
} from '../controllers/tailorController.js';

const router = express.Router();

router.route('/').post(createTailor).get(getTailors);
router.get('/:id/availability', getTailorAvailability);
router.route('/:id').get(getTailorById).put(updateTailor).delete(deleteTailor);

export default router;
