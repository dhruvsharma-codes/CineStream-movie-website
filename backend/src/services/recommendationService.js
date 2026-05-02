import { fallbackCatalog, moodGenreMap, smartQueryMap } from '../data/contentCatalog.js';

const normalize = (value) => String(value || '').trim().toLowerCase();

const asCatalog = (catalog) => (Array.isArray(catalog) && catalog.length ? catalog : fallbackCatalog);

const scoreMovie = (movie, preferences) => {
  const movieGenres = new Set((movie.genres || []).map(normalize));
  const movieCategories = new Set((movie.category || []).map(normalize));

  let score = Number(movie.rating || 0);

  preferences.genres.forEach((genre) => {
    if (movieGenres.has(normalize(genre))) score += 5;
  });

  preferences.categories.forEach((category) => {
    if (movieCategories.has(normalize(category))) score += 2;
  });

  if (preferences.watchedIds.has(movie.id)) score -= 8;
  if (movie.progress > 0) score += Math.min(movie.progress / 10, 5);
  if (movie.inMyList) score += 2;

  return score;
};

export const getRecommendations = ({ catalog, watchHistory = [], limit = 12 }) => {
  const items = asCatalog(catalog);
  const watchedIds = new Set(watchHistory.map((item) => item.movieId || item.id));
  const watchedMovies = items.filter((movie) => watchedIds.has(movie.id) || movie.progress > 0);

  const genres = new Set();
  const categories = new Set();

  watchedMovies.forEach((movie) => {
    (movie.genres || []).forEach((genre) => genres.add(genre));
    (movie.category || []).forEach((category) => categories.add(category));
  });

  if (!genres.size) {
    ['Action', 'Drama', 'Thriller', 'Sci-Fi'].forEach((genre) => genres.add(genre));
  }

  return items
    .map((movie) => ({
      ...movie,
      recommendationScore: scoreMovie(movie, { genres, categories, watchedIds }),
    }))
    .sort((a, b) => b.recommendationScore - a.recommendationScore)
    .slice(0, Number(limit) || 12);
};

export const getMoodRecommendations = ({ mood, catalog, limit = 12 }) => {
  const genres = moodGenreMap[normalize(mood)] || moodGenreMap.happy;
  return asCatalog(catalog)
    .filter((movie) => (movie.genres || []).some((genre) => genres.includes(genre)))
    .sort((a, b) => Number(b.rating || 0) - Number(a.rating || 0))
    .slice(0, Number(limit) || 12);
};

export const smartSearch = ({ query, catalog, limit = 24 }) => {
  const tokens = normalize(query)
    .split(/[^a-z0-9-]+/)
    .filter(Boolean);
  const desiredGenres = new Set(tokens.flatMap((token) => smartQueryMap[token] || []));

  return asCatalog(catalog)
    .map((movie) => {
      const haystack = [movie.title, movie.overview, ...(movie.genres || []), ...(movie.category || [])]
        .map(normalize)
        .join(' ');

      const tokenScore = tokens.reduce((score, token) => score + (haystack.includes(token) ? 3 : 0), 0);
      const genreScore = (movie.genres || []).reduce(
        (score, genre) => score + (desiredGenres.has(genre) ? 6 : 0),
        0,
      );

      return {
        ...movie,
        searchScore: tokenScore + genreScore + Number(movie.rating || 0),
      };
    })
    .filter((movie) => movie.searchScore > Number(movie.rating || 0))
    .sort((a, b) => b.searchScore - a.searchScore)
    .slice(0, Number(limit) || 24);
};

export const answerChatQuery = ({ message, catalog }) => {
  const query = normalize(message);
  const mood = Object.keys(moodGenreMap).find((item) => query.includes(item));

  const results = mood
    ? getMoodRecommendations({ mood, catalog, limit: 6 })
    : smartSearch({ query: message, catalog, limit: 6 });

  const fallback = getRecommendations({ catalog, limit: 6 });
  const movies = results.length ? results : fallback;

  return {
    reply: movies.length
      ? `I found ${movies.length} picks for you: ${movies.map((movie) => movie.title).join(', ')}.`
      : 'I could not find an exact match, but try Action, Thriller, Comedy, Sci-Fi, or Romantic.',
    movies,
  };
};
