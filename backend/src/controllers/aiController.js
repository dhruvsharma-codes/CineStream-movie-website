import { getCached, setCached } from '../services/cacheService.js';
import {
  answerChatQuery,
  getMoodRecommendations,
  getRecommendations,
  smartSearch,
} from '../services/recommendationService.js';
import { catchAsync } from '../utils/catchAsync.js';

export const recommendations = catchAsync(async (req, res) => {
  const cacheKey = `recommendations:${JSON.stringify(req.body.watchHistory || [])}:${req.body.catalog?.length || 0}`;
  const cached = getCached(cacheKey);
  const movies = cached || setCached(cacheKey, getRecommendations(req.body), 45_000);

  res.status(200).json({ status: 'success', movies });
});

export const moodRecommendations = catchAsync(async (req, res) => {
  const movies = getMoodRecommendations({
    mood: req.params.mood,
    catalog: req.body.catalog,
    limit: req.body.limit,
  });

  res.status(200).json({ status: 'success', mood: req.params.mood, movies });
});

export const search = catchAsync(async (req, res) => {
  const movies = smartSearch(req.body);
  res.status(200).json({ status: 'success', movies });
});

export const chatbot = catchAsync(async (req, res) => {
  const response = answerChatQuery(req.body);
  res.status(200).json({ status: 'success', ...response });
});
