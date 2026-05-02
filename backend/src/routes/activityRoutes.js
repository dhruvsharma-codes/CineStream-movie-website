import { Router } from 'express';
import {
  checkout,
  createReview,
  listReviews,
  plans,
  saveWatchProgress,
  trending,
} from '../controllers/activityController.js';
import { protect } from '../middleware/auth.js';

const router = Router();

router.post('/watch-progress', saveWatchProgress);
router.get('/trending', trending);
router.get('/reviews/:movieId', listReviews);
router.post('/reviews/:movieId', createReview);
router.get('/subscriptions/plans', plans);
router.post('/subscriptions/checkout', protect, checkout);

export default router;
