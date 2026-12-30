import express from 'express';
import {
  createTailor,
  getTailors,
  getTailorById,
  updateTailor,
  deleteTailor,
} from '../controllers/tailorController.js';

const router = express.Router();

router.route('/').post(createTailor).get(getTailors);
router.route('/:id').get(getTailorById).put(updateTailor).delete(deleteTailor);

export default router;
