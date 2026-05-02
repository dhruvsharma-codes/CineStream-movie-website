import { AnimatePresence, motion } from 'framer-motion';
import { Check, Play, Plus, Star, X } from 'lucide-react';
import ReactPlayer from 'react-player';
import { Link } from 'react-router-dom';
import { useMovies } from '../context/MovieContext.jsx';
import MovieCard from './MovieCard.jsx';

export default function MovieModal() {
  const { selectedMovie, setSelectedMovie, toggleMyList, recommendationsFor } = useMovies();

  return (
    <AnimatePresence>
      {selectedMovie && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 overflow-y-auto bg-black/75 px-3 py-8 backdrop-blur-sm"
          onClick={() => setSelectedMovie(null)}
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 22 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 22 }}
            className="mx-auto max-w-5xl overflow-hidden rounded bg-panel shadow-glow"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="relative aspect-video bg-black">
              <ReactPlayer
                url={selectedMovie.trailerUrl}
                width="100%"
                height="100%"
                muted
                playing
                controls
                light={selectedMovie.backdrop}
                playIcon={
                  <span className="grid h-16 w-16 place-items-center rounded-full bg-white text-black">
                    <Play size={30} fill="currentColor" />
                  </span>
                }
              />
              <button
                onClick={() => setSelectedMovie(null)}
                className="absolute right-4 top-4 grid h-10 w-10 place-items-center rounded-full bg-black/70 text-white hover:bg-black"
                aria-label="Close details"
              >
                <X size={20} />
              </button>
            </div>

            <div className="grid gap-8 p-5 sm:p-7 lg:grid-cols-[1fr_280px]">
              <div>
                <h2 className="text-3xl font-black tracking-normal text-white sm:text-4xl">
                  {selectedMovie.title}
                </h2>
                <div className="mt-3 flex flex-wrap items-center gap-3 text-sm font-semibold text-white/70">
                  <span className="flex items-center gap-1 text-amber-300">
                    <Star size={16} fill="currentColor" /> {selectedMovie.rating}
                  </span>
                  <span>{selectedMovie.year}</span>
                  <span>{selectedMovie.runtime}</span>
                  <span className="rounded border border-white/30 px-1.5 py-0.5 text-xs">
                    {selectedMovie.maturity}
                  </span>
                </div>
                <p className="mt-5 max-w-2xl text-base leading-7 text-white/76">{selectedMovie.overview}</p>

                <div className="mt-7 flex flex-wrap gap-3">
                  <Link
                    to={`/watch/${selectedMovie.id}`}
                    className="inline-flex h-11 items-center gap-2 rounded bg-white px-5 font-bold text-black hover:bg-white/80"
                  >
                    <Play size={19} fill="currentColor" /> Play
                  </Link>
                  <button
                    onClick={() => toggleMyList(selectedMovie.id)}
                    className="inline-flex h-11 items-center gap-2 rounded border border-white/25 px-5 font-bold text-white hover:bg-white/10"
                  >
                    {selectedMovie.inMyList ? <Check size={19} /> : <Plus size={19} />}
                    My List
                  </button>
                </div>
              </div>

              <aside className="space-y-4 text-sm text-white/70">
                <p>
                  <span className="text-white/45">Genres:</span> {selectedMovie.genres.join(', ')}
                </p>
                <p>
                  <span className="text-white/45">Available in:</span> HD, Spatial Audio
                </p>
                <p>
                  <span className="text-white/45">Recommendation:</span> Based on your watch history.
                </p>
              </aside>
            </div>

            <div className="border-t border-white/10 p-5 sm:p-7">
              <h3 className="mb-4 text-xl font-extrabold">More Like This</h3>
              <div className="scrollbar-hide flex gap-4 overflow-x-auto pb-3">
                {recommendationsFor(selectedMovie).map((movie) => (
                  <MovieCard key={`rec-${movie.id}`} movie={movie} />
                ))}
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
