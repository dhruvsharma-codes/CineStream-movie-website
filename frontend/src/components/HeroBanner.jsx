import { motion } from 'framer-motion';
import { Info, Play, Plus, Star } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useMovies } from '../context/MovieContext.jsx';

export default function HeroBanner({ movie }) {
  const { setSelectedMovie, toggleMyList } = useMovies();

  return (
    <section className="relative min-h-[82vh] overflow-hidden pt-28 sm:pt-16">
      <img
        src={movie.backdrop}
        alt=""
        className="absolute inset-0 h-full w-full object-cover"
        fetchPriority="high"
      />
      <div className="absolute inset-0 bg-gradient-to-r from-black via-black/72 to-transparent" />
      <div className="absolute inset-x-0 bottom-0 h-44 bg-gradient-to-t from-ink to-transparent" />

      <div className="relative z-10 mx-auto flex min-h-[72vh] max-w-[1500px] items-center px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.65 }}
          className="max-w-2xl"
        >
          <div className="mb-4 flex flex-wrap items-center gap-3 text-sm font-semibold text-white/80">
            <span className="rounded bg-brand px-2 py-1 text-xs uppercase tracking-wide text-white">
              Featured
            </span>
            <span className="flex items-center gap-1 text-amber-300">
              <Star size={16} fill="currentColor" /> {movie.rating}
            </span>
            <span>{movie.year}</span>
            <span>{movie.runtime}</span>
            <span className="rounded border border-white/30 px-1.5 py-0.5 text-xs">{movie.maturity}</span>
          </div>

          <h1 className="max-w-xl text-5xl font-black leading-none tracking-normal text-white sm:text-7xl">
            {movie.title}
          </h1>
          <p className="mt-5 max-w-xl text-base leading-7 text-white/78 sm:text-lg">{movie.overview}</p>

          <div className="mt-8 flex flex-wrap gap-3">
            <Link
              to={`/watch/${movie.id}`}
              className="inline-flex h-12 items-center gap-2 rounded bg-white px-6 text-base font-bold text-black transition hover:bg-white/80"
            >
              <Play size={20} fill="currentColor" /> Play
            </Link>
            <button
              onClick={() => setSelectedMovie(movie)}
              className="inline-flex h-12 items-center gap-2 rounded bg-white/18 px-5 text-base font-bold text-white backdrop-blur transition hover:bg-white/28"
            >
              <Info size={20} /> More Info
            </button>
            <button
              onClick={() => toggleMyList(movie.id)}
              className="grid h-12 w-12 place-items-center rounded-full border border-white/35 bg-black/30 text-white transition hover:bg-white/15"
              aria-label="Add to My List"
            >
              <Plus size={22} />
            </button>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
