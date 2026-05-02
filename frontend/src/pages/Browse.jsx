import { AnimatePresence, motion } from 'framer-motion';
import Header from '../components/Header.jsx';
import HeroBanner from '../components/HeroBanner.jsx';
import AiChatbot from '../components/AiChatbot.jsx';
import AiRecommendations from '../components/AiRecommendations.jsx';
import MoodSelector from '../components/MoodSelector.jsx';
import MovieCard from '../components/MovieCard.jsx';
import MovieModal from '../components/MovieModal.jsx';
import MovieRow from '../components/MovieRow.jsx';
import SkeletonRow from '../components/SkeletonRow.jsx';
import SubscriptionPanel from '../components/SubscriptionPanel.jsx';
import { useMovies } from '../context/MovieContext.jsx';

export default function Browse() {
  const { movies, rows, query, searchResults } = useMovies();
  const featured = movies[0];
  const loading = !movies.length;

  return (
    <main className="min-h-screen bg-ink">
      <Header />
      {featured && <HeroBanner movie={featured} />}

      <div className="relative z-10 -mt-16 pb-12">
        {loading && (
          <>
            <SkeletonRow />
            <SkeletonRow />
          </>
        )}

        <AnimatePresence mode="wait">
          {query.trim() ? (
            <motion.section
              key="search"
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -14 }}
              className="mx-auto max-w-[1500px] px-4 py-6 sm:px-6 lg:px-8"
            >
              <h2 className="mb-5 text-2xl font-black tracking-normal">Search Results</h2>
              {searchResults.length ? (
                <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6">
                  {searchResults.map((movie) => (
                    <MovieCard key={movie.id} movie={movie} large />
                  ))}
                </div>
              ) : (
                <div className="rounded border border-white/10 bg-white/[0.03] p-8 text-white/65">
                  No titles found for &quot;{query}&quot;.
                </div>
              )}
            </motion.section>
          ) : (
            <motion.div key="rows" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
              {rows.map((row) => (
                <MovieRow key={row.title} title={row.title} movies={row.movies} />
              ))}
            </motion.div>
          )}
        </AnimatePresence>
        {!query.trim() && (
          <>
            <AiRecommendations />
            <MoodSelector />
            <SubscriptionPanel />
          </>
        )}
      </div>

      <MovieModal />
      <AiChatbot />
    </main>
  );
}
