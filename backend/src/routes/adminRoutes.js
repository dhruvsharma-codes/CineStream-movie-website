import { Router } from 'express';
import { analytics, banUser, bulkMovies, unbanUser } from '../controllers/activityController.js';
import { protect, restrictTo } from '../middleware/auth.js';

const router = Router();

router.use(protect, restrictTo('admin'));

router.get('/analytics', analytics);
router.post('/movies/bulk', bulkMovies);
router.patch('/users/:userId/ban', banUser);
router.patch('/users/:userId/unban', unbanUser);

export default router;
