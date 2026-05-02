import { createContext, useCallback, useContext, useMemo, useState } from 'react';
import { categories, movies } from '../data/movies.js';

const MovieContext = createContext(null);

const listKey = 'cinestream:my-list';
const historyKey = 'cinestream:watch-history';
const moviesKey = 'cinestream:movies';
const subscriptionKey = 'cinestream:subscription-plan';

const smartQueryMap = {
  funny: ['Comedy'],
  comedy: ['Comedy'],
  action: ['Action', 'Adventure'],
  thriller: ['Thriller', 'Crime'],
  scary: ['Horror', 'Thriller'],
  horror: ['Horror'],
  romantic: ['Romance', 'Drama'],
  romance: ['Romance'],
  sad: ['Drama'],
  family: ['Family', 'Animation'],
  animated: ['Animation'],
  'sci-fi': ['Sci-Fi'],
  sci: ['Sci-Fi'],
  space: ['Sci-Fi', 'Adventure'],
};

const moodGenreMap = {
  Happy: ['Comedy', 'Animation', 'Family', 'Adventure'],
  Sad: ['Drama', 'Romance'],
  Romantic: ['Romance', 'Drama', 'Comedy'],
  Action: ['Action', 'Adventure', 'Thriller'],
};

const legacyVideoMap = {
  'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4':
    'https://interactive-examples.mdn.mozilla.net/media/cc0-videos/flower.mp4',
  'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ElephantsDream.mp4':
    'https://media.w3.org/2010/05/sintel/trailer.mp4',
  'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/Sintel.mp4':
    'https://media.w3.org/2010/05/bunny/trailer.mp4',
  'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/TearsOfSteel.mp4':
    'https://media.w3.org/2010/05/video/movie_300.mp4',
  'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4':
    'https://interactive-examples.mdn.mozilla.net/media/cc0-videos/flower.mp4',
  'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerEscapes.mp4':
    'https://media.w3.org/2010/05/sintel/trailer.mp4',
  'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerFun.mp4':
    'https://media.w3.org/2010/05/bunny/trailer.mp4',
  'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerJoyrides.mp4':
    'https://media.w3.org/2010/05/video/movie_300.mp4',
  'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/SubaruOutbackOnStreetAndDirt.mp4':
    'https://interactive-examples.mdn.mozilla.net/media/cc0-videos/flower.mp4',
  'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/VolkswagenGTIReview.mp4':
    'https://media.w3.org/2010/05/sintel/trailer.mp4',
};

const workingVideoUrl = (url) =>
  legacyVideoMap[url] || url || 'https://interactive-examples.mdn.mozilla.net/media/cc0-videos/flower.mp4';

const normalizeMovie = (movie) => ({
  ...movie,
  id: movie.id || `local-${crypto.randomUUID()}`,
  type: movie.type || 'movie',
  premium: Boolean(movie.premium),
  title: movie.title?.trim() || 'Untitled Movie',
  category: Array.isArray(movie.category) ? movie.category : ['Trending'],
  year: Number(movie.year) || new Date().getFullYear(),
  rating: Number(movie.rating) || 7,
  maturity: movie.maturity || 'PG-13',
  runtime: movie.runtime || '1h 40m',
  genres: Array.isArray(movie.genres) ? movie.genres : ['Drama'],
  overview: movie.overview || 'No description available yet.',
  backdrop:
    movie.backdrop ||
    'https://image.tmdb.org/t/p/original/fm6KqXpk3M2HVveHwCrBSSBaO0V.jpg',
  poster: movie.poster || 'https://image.tmdb.org/t/p/w500/8Gxv8gSFCU0XGDykEGv7zR1n2ua.jpg',
  trailerUrl: movie.trailerUrl || 'https://www.youtube.com/watch?v=uYPbbksJxIg',
  videoUrl: workingVideoUrl(movie.videoUrl),
});

const mergeSeedMovies = (storedMovies) => {
  if (!Array.isArray(storedMovies)) return movies;

  const storedById = new Map(storedMovies.map((movie) => [movie.id, normalizeMovie(movie)]));
  const mergedSeeds = movies.map((movie) => {
    const stored = storedById.get(movie.id);
    if (!stored) return normalizeMovie(movie);
    return normalizeMovie({
      ...movie,
      ...stored,
      premium: stored.premium || movie.premium,
      type: stored.type || movie.type,
    });
  });
  const localOnlyMovies = storedMovies.filter((movie) => !movies.some((seed) => seed.id === movie.id));

  return [...mergedSeeds, ...localOnlyMovies.map(normalizeMovie)];
};

export function MovieProvider({ children }) {
  const [query, setQuery] = useState('');
  const [selectedMovie, setSelectedMovie] = useState(null);
  const [subscriptionPlan, setSubscriptionPlan] = useState(
    () => localStorage.getItem(subscriptionKey) || 'basic',
  );
  const [catalog, setCatalog] = useState(() => {
    const storedMovies = JSON.parse(localStorage.getItem(moviesKey) || 'null');
    const nextCatalog = mergeSeedMovies(storedMovies);
    localStorage.setItem(moviesKey, JSON.stringify(nextCatalog));
    return nextCatalog;
  });
  const [myList, setMyList] = useState(() => JSON.parse(localStorage.getItem(listKey) || '[]'));
  const [watchHistory, setWatchHistory] = useState(() =>
    JSON.parse(localStorage.getItem(historyKey) || '{}'),
  );

  const toggleMyList = (movieId) => {
    setMyList((current) => {
      const next = current.includes(movieId)
        ? current.filter((id) => id !== movieId)
        : [...current, movieId];
      localStorage.setItem(listKey, JSON.stringify(next));
      return next;
    });
  };

  const updateProgress = (movieId, progress, currentTime = 0) => {
    setWatchHistory((current) => {
      const next = {
        ...current,
        [movieId]: {
          progress,
          currentTime,
          updatedAt: new Date().toISOString(),
        },
      };
      localStorage.setItem(historyKey, JSON.stringify(next));
      return next;
    });
  };

  const subscribe = useCallback((plan) => {
    setSubscriptionPlan(plan);
    localStorage.setItem(subscriptionKey, plan);
  }, []);

  const persistCatalog = useCallback((updater) => {
    setCatalog((current) => {
      const next = updater(current).map(normalizeMovie);
      localStorage.setItem(moviesKey, JSON.stringify(next));
      return next;
    });
  }, []);

  const addMovie = useCallback((movie) => {
    persistCatalog((current) => [normalizeMovie(movie), ...current]);
  }, [persistCatalog]);

  const updateMovie = useCallback((movieId, updates) => {
    persistCatalog((current) =>
      current.map((movie) =>
        movie.id === movieId ? normalizeMovie({ ...movie, ...updates, id: movieId }) : movie,
      ),
    );
  }, [persistCatalog]);

  const deleteMovie = useCallback((movieId) => {
    persistCatalog((current) => current.filter((movie) => movie.id !== movieId));
    setMyList((current) => {
      const next = current.filter((id) => id !== movieId);
      localStorage.setItem(listKey, JSON.stringify(next));
      return next;
    });
    setWatchHistory((current) => {
      const next = { ...current };
      delete next[movieId];
      localStorage.setItem(historyKey, JSON.stringify(next));
      return next;
    });
    setSelectedMovie((current) => (current?.id === movieId ? null : current));
  }, [persistCatalog]);

  const enrichedMovies = useMemo(
    () =>
      catalog.map((movie) => ({
        ...movie,
        inMyList: myList.includes(movie.id),
        progress: watchHistory[movie.id]?.progress ?? movie.progress ?? 0,
      })),
    [catalog, myList, watchHistory],
  );

  const searchResults = useMemo(() => {
    const term = query.trim().toLowerCase();
    if (!term) return [];

    const tokens = term.split(/[^a-z0-9-]+/).filter(Boolean);
    const desiredGenres = new Set(tokens.flatMap((token) => smartQueryMap[token] || []));

    return enrichedMovies.filter(
      (movie) => {
        const haystack = [movie.title, movie.overview, ...movie.genres, ...movie.category]
          .join(' ')
          .toLowerCase();
        return (
          tokens.some((token) => haystack.includes(token)) ||
          movie.genres.some((genre) => desiredGenres.has(genre))
        );
      },
    );
  }, [query, enrichedMovies]);

  const moodRecommendations = useCallback(
    (mood) => {
      const genres = moodGenreMap[mood] || [];
      return enrichedMovies
        .filter((movie) => movie.genres.some((genre) => genres.includes(genre)))
        .sort((a, b) => Number(b.rating || 0) - Number(a.rating || 0))
        .slice(0, 12);
    },
    [enrichedMovies],
  );

  const rows = useMemo(() => {
    const buildRows = (items) => {
      const baseRows = categories.map((category) => ({
        title: category,
        movies: items.filter((movie) => movie.category.includes(category)),
      }));

      const continueWatching = items.filter((movie) => movie.progress > 0);
      const saved = items.filter((movie) => movie.inMyList);

      return [
        ...(continueWatching.length ? [{ title: 'Continue Watching', movies: continueWatching }] : []),
        ...(saved.length ? [{ title: 'My List', movies: saved }] : []),
        ...baseRows,
      ];
    };

    return buildRows(enrichedMovies);
  }, [enrichedMovies]);

  const rowsForType = useCallback(
    (type) => {
      const items = enrichedMovies.filter((movie) => movie.type === type);
      const baseRows = categories.map((category) => ({
      title: category,
        movies: items.filter((movie) => movie.category.includes(category)),
    }));

      const continueWatching = items.filter((movie) => movie.progress > 0);
      const saved = items.filter((movie) => movie.inMyList);

    return [
      ...(continueWatching.length ? [{ title: 'Continue Watching', movies: continueWatching }] : []),
      ...(saved.length ? [{ title: 'My List', movies: saved }] : []),
      ...baseRows,
    ];
    },
    [enrichedMovies],
  );

  const searchResultsForType = useCallback(
    (type) => searchResults.filter((movie) => movie.type === type),
    [searchResults],
  );

  const value = useMemo(
    () => ({
      movies: enrichedMovies,
      rows,
      rowsForType,
      query,
      setQuery,
      searchResults,
      searchResultsForType,
      selectedMovie,
      setSelectedMovie,
      subscriptionPlan,
      hasPremium: subscriptionPlan === 'premium',
      subscribe,
      toggleMyList,
      updateProgress,
      getResumeTime: (movieId) => watchHistory[movieId]?.currentTime || 0,
      moodRecommendations,
      addMovie,
      updateMovie,
      deleteMovie,
      moviesByType: (type) => enrichedMovies.filter((movie) => movie.type === type),
      getMovieById: (movieId) => enrichedMovies.find((movie) => movie.id === movieId),
      recommendationsFor: (movie) =>
        enrichedMovies
          .filter(
            (candidate) =>
              candidate.id !== movie.id &&
              candidate.genres.some((genre) => movie.genres.includes(genre)),
          )
          .slice(0, 6),
    }),
    [
      enrichedMovies,
      rows,
      rowsForType,
      query,
      searchResults,
      searchResultsForType,
      selectedMovie,
      subscriptionPlan,
      subscribe,
      watchHistory,
      moodRecommendations,
      addMovie,
      updateMovie,
      deleteMovie,
    ],
  );

  return <MovieContext.Provider value={value}>{children}</MovieContext.Provider>;
}

export const useMovies = () => useContext(MovieContext);
