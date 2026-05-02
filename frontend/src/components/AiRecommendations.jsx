import { Sparkles } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useMovies } from '../context/MovieContext.jsx';
import { getAiRecommendations } from '../services/advancedApi.js';
import MovieCard from './MovieCard.jsx';

export default function AiRecommendations() {
  const { movies } = useMovies();
  const [recommendations, setRecommendations] = useState([]);

  useEffect(() => {
    const watchHistory = movies
      .filter((movie) => movie.progress > 0 || movie.inMyList)
      .map((movie) => ({
        movieId: movie.id,
        progress: movie.progress,
      }));

    getAiRecommendations({ catalog: movies, watchHistory, limit: 12 }).then((data) => {
      const ids = new Set((data.movies || []).map((movie) => movie.id));
      setRecommendations(movies.filter((movie) => ids.has(movie.id)));
    });
  }, [movies]);

  if (!recommendations.length) return null;

  return (
    <section className="mx-auto max-w-[1500px] px-4 py-6 sm:px-6 lg:px-8">
      <div className="mb-4 flex items-center gap-2">
        <Sparkles size={22} className="text-brand" />
        <h2 className="text-2xl font-black tracking-normal">AI Picks For You</h2>
      </div>
      <div className="scrollbar-hide flex gap-4 overflow-x-auto pb-3">
        {recommendations.map((movie) => (
          <MovieCard key={`ai-${movie.id}`} movie={movie} />
        ))}
      </div>
    </section>
  );
}
