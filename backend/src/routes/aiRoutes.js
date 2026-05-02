import { Router } from 'express';
import { chatbot, moodRecommendations, recommendations, search } from '../controllers/aiController.js';

const router = Router();

router.post('/recommendations', recommendations);
router.post('/mood/:mood', moodRecommendations);
router.post('/search', search);
router.post('/chatbot', chatbot);

export default router;
