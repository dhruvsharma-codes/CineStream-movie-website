import {
  addReview,
  getAnalytics,
  getReviews,
  getTrendingIds,
  recordWatchProgress,
  setUserBan,
  updateSubscription,
} from '../services/activityService.js';
import { catchAsync } from '../utils/catchAsync.js';

export const saveWatchProgress = catchAsync(async (req, res) => {
  const event = recordWatchProgress({
    ...req.body,
    userId: req.user?.id || req.body.userId,
  });

  res.status(200).json({ status: 'success', event });
});

export const trending = catchAsync(async (req, res) => {
  res.status(200).json({ status: 'success', movieIds: getTrendingIds() });
});

export const createReview = catchAsync(async (req, res) => {
  const review = addReview({
    movieId: req.params.movieId,
    userId: req.user?.id || req.body.userId,
    userName: req.user?.name || req.body.userName,
    rating: req.body.rating,
    text: req.body.text,
  });

  res.status(201).json({ status: 'success', review });
});

export const listReviews = catchAsync(async (req, res) => {
  res.status(200).json({ status: 'success', reviews: getReviews(req.params.movieId) });
});

export const plans = catchAsync(async (req, res) => {
  res.status(200).json({
    status: 'success',
    plans: [
      { id: 'basic', name: 'Basic', price: 199, quality: 'HD', screens: 1 },
      { id: 'premium', name: 'Premium', price: 499, quality: '4K + HDR', screens: 4 },
    ],
  });
});

export const checkout = catchAsync(async (req, res) => {
  const subscription = updateSubscription({
    userId: req.user?.id || req.body.userId,
    plan: req.body.plan,
  });

  res.status(200).json({
    status: 'success',
    provider: req.body.provider || 'dummy',
    paymentId: `pay_${Date.now()}`,
    subscription,
  });
});

export const analytics = catchAsync(async (req, res) => {
  res.status(200).json({ status: 'success', analytics: getAnalytics() });
});

export const banUser = catchAsync(async (req, res) => {
  const user = setUserBan({ userId: req.params.userId, banned: true });
  res.status(200).json({ status: 'success', user });
});

export const unbanUser = catchAsync(async (req, res) => {
  const user = setUserBan({ userId: req.params.userId, banned: false });
  res.status(200).json({ status: 'success', user });
});

export const bulkMovies = catchAsync(async (req, res) => {
  const movies = Array.isArray(req.body.movies) ? req.body.movies : [];
  res.status(201).json({
    status: 'success',
    imported: movies.length,
    movies,
  });
});
