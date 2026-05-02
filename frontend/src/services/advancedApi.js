import { api } from './api.js';

const safeRequest = async (request, fallback) => {
  try {
    const { data } = await request();
    return data;
  } catch {
    return fallback;
  }
};

export const getAiRecommendations = (payload) =>
  safeRequest(() => api.post('/ai/recommendations', payload), { status: 'fallback', movies: [] });

export const askChatbot = (payload) =>
  safeRequest(() => api.post('/ai/chatbot', payload), {
    status: 'fallback',
    reply: 'I am offline right now, but local smart search is still available.',
    movies: [],
  });

export const saveWatchProgress = (payload) =>
  safeRequest(() => api.post('/activity/watch-progress', payload), { status: 'fallback' });

export const getReviews = (movieId) =>
  safeRequest(() => api.get(`/activity/reviews/${movieId}`), { status: 'fallback', reviews: [] });

export const postReview = (movieId, payload) =>
  safeRequest(() => api.post(`/activity/reviews/${movieId}`, payload), {
    status: 'fallback',
    review: {
      id: crypto.randomUUID(),
      movieId,
      ...payload,
      userName: payload.userName || 'Viewer',
      createdAt: new Date().toISOString(),
    },
  });

export const getPlans = () =>
  safeRequest(() => api.get('/activity/subscriptions/plans'), {
    status: 'fallback',
    plans: [
      { id: 'basic', name: 'Basic', price: 199, quality: 'HD', screens: 1 },
      { id: 'premium', name: 'Premium', price: 499, quality: '4K + HDR', screens: 4 },
    ],
  });

export const checkoutPlan = (payload) =>
  safeRequest(() => api.post('/activity/subscriptions/checkout', payload), {
    status: 'fallback',
    provider: 'dummy',
    paymentId: `local_${Date.now()}`,
    subscription: { plan: payload.plan, status: 'active' },
  });

export const getAdminAnalytics = () =>
  safeRequest(() => api.get('/admin/analytics'), {
    status: 'fallback',
    analytics: {
      totalUsers: 3,
      totalWatchEvents: 0,
      activeSubscriptions: 0,
      mostWatchedMovies: [],
      bannedUsers: [],
    },
  });

export const bulkUploadMovies = (movies) =>
  safeRequest(() => api.post('/admin/movies/bulk', { movies }), {
    status: 'fallback',
    imported: movies.length,
    movies,
  });

export const setUserBan = (userId, banned) =>
  safeRequest(
    () => api.patch(`/admin/users/${userId}/${banned ? 'ban' : 'unban'}`),
    {
      status: 'fallback',
      user: { id: userId, banned },
    },
  );
