const activity = {
  watchEvents: [],
  reviews: new Map(),
  subscriptions: new Map(),
  users: new Map(),
};

export const recordWatchProgress = ({ userId = 'guest', movieId, progress = 0, currentTime = 0 }) => {
  const event = {
    userId,
    movieId,
    progress: Number(progress) || 0,
    currentTime: Number(currentTime) || 0,
    updatedAt: new Date().toISOString(),
  };

  activity.watchEvents.push(event);
  return event;
};

export const getTrendingIds = () => {
  const scores = new Map();

  activity.watchEvents.forEach((event) => {
    scores.set(event.movieId, (scores.get(event.movieId) || 0) + 1 + event.progress / 100);
  });

  return [...scores.entries()].sort((a, b) => b[1] - a[1]).map(([movieId]) => movieId);
};

export const addReview = ({ movieId, userId = 'guest', userName = 'Viewer', rating, text }) => {
  const review = {
    id: crypto.randomUUID(),
    movieId,
    userId,
    userName,
    rating: Number(rating),
    text: String(text || '').trim(),
    createdAt: new Date().toISOString(),
  };

  const reviews = activity.reviews.get(movieId) || [];
  reviews.unshift(review);
  activity.reviews.set(movieId, reviews);
  return review;
};

export const getReviews = (movieId) => activity.reviews.get(movieId) || [];

export const updateSubscription = ({ userId = 'guest', plan }) => {
  const subscription = {
    userId,
    plan,
    status: plan === 'free' ? 'inactive' : 'active',
    updatedAt: new Date().toISOString(),
  };
  activity.subscriptions.set(userId, subscription);
  return subscription;
};

export const setUserBan = ({ userId, banned }) => {
  const user = activity.users.get(userId) || { id: userId, name: `User ${userId}` };
  const next = { ...user, banned: Boolean(banned), updatedAt: new Date().toISOString() };
  activity.users.set(userId, next);
  return next;
};

export const getAnalytics = () => {
  const trendingIds = getTrendingIds();

  return {
    totalUsers: Math.max(activity.users.size, 3),
    totalWatchEvents: activity.watchEvents.length,
    activeSubscriptions: [...activity.subscriptions.values()].filter((item) => item.status === 'active').length,
    mostWatchedMovies: trendingIds.slice(0, 10),
    bannedUsers: [...activity.users.values()].filter((user) => user.banned),
  };
};
