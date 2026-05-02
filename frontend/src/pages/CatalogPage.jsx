import { AnimatePresence, motion } from 'framer-motion';
import Header from '../components/Header.jsx';
import AiChatbot from '../components/AiChatbot.jsx';
import MoodSelector from '../components/MoodSelector.jsx';
import MovieCard from '../components/MovieCard.jsx';
import MovieModal from '../components/MovieModal.jsx';
import MovieRow from '../components/MovieRow.jsx';
import { useMovies } from '../context/MovieContext.jsx';

export default function CatalogPage({ type, title, subtitle }) {
  const { moviesByType, query, rowsForType, searchResultsForType } = useMovies();
  const items = moviesByType(type);
  const rows = rowsForType(type);
  const searchResults = searchResultsForType(type);
  const featured = items[0];

  return (
    <main className="min-h-screen bg-ink">
      <Header />

      <section className="relative overflow-hidden pt-32">
        {featured && (
          <>
            <img src={featured.backdrop} alt="" className="absolute inset-0 h-full w-full object-cover opacity-35" />
            <div className="absolute inset-0 bg-gradient-to-b from-black/75 via-ink/85 to-ink" />
          </>
        )}

        <div className="relative z-10 mx-auto max-w-[1500px] px-4 pb-10 sm:px-6 lg:px-8">
          <p className="text-sm font-bold uppercase tracking-wide text-brand">{items.length} titles</p>
          <h1 className="mt-2 text-5xl font-black tracking-normal sm:text-7xl">{title}</h1>
          <p className="mt-4 max-w-2xl text-base leading-7 text-white/68 sm:text-lg">{subtitle}</p>
        </div>
      </section>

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
                No {type === 'series' ? 'series' : 'movies'} found for &quot;{query}&quot;.
              </div>
            )}
          </motion.section>
        ) : (
          <motion.div key="rows" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            {rows.map((row) => (
              <MovieRow key={`${type}-${row.title}`} title={row.title} movies={row.movies} />
            ))}
            <MoodSelector />
          </motion.div>
        )}
      </AnimatePresence>

      <MovieModal />
      <AiChatbot />
    </main>
  );
}
