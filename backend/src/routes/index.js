import { Router } from 'express';
import activityRoutes from './activityRoutes.js';
import adminRoutes from './adminRoutes.js';
import aiRoutes from './aiRoutes.js';
import authRoutes from './authRoutes.js';

const router = Router();

router.get('/health', (req, res) => {
  res.status(200).json({
    status: 'success',
    service: 'movie-website-api',
    timestamp: new Date().toISOString(),
  });
});

router.use('/auth', authRoutes);
router.use('/ai', aiRoutes);
router.use('/activity', activityRoutes);
router.use('/admin', adminRoutes);

export default router;
