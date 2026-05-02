import { motion } from 'framer-motion';
import { Check, Crown, Play, Plus } from 'lucide-react';
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useMovies } from '../context/MovieContext.jsx';

export default function MovieCard({ movie, large = false }) {
  const { hasPremium, setSelectedMovie, toggleMyList } = useMovies();
  const [hovered, setHovered] = useState(false);
  const locked = movie.premium && !hasPremium;

  return (
    <motion.article
      layout
      whileHover={{ y: -8, scale: 1.04 }}
      transition={{ type: 'spring', stiffness: 260, damping: 22 }}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      className={`group relative shrink-0 overflow-hidden rounded bg-panel shadow-glow ${
        large ? 'w-[210px] sm:w-[250px]' : 'w-[156px] sm:w-[190px] lg:w-[220px]'
      }`}
    >
      <button type="button" onClick={() => setSelectedMovie(movie)} className="block w-full text-left">
        <div className="relative aspect-[2/3] w-full overflow-hidden bg-white/5">
          <img
            src={movie.poster}
            alt={movie.title}
            loading="lazy"
            className="h-full w-full object-cover transition duration-300 group-hover:brightness-75"
          />
          {hovered && (
            <video
              src={movie.videoUrl}
              muted
              autoPlay
              loop
              playsInline
              className="absolute inset-0 h-full w-full object-cover opacity-85"
            />
          )}
        </div>
      </button>

      {movie.premium && (
        <span className="absolute right-2 top-2 grid h-8 w-8 place-items-center rounded-full bg-black/70 text-amber-300">
          <Crown size={16} />
        </span>
      )}

      {movie.progress > 0 && (
        <div className="absolute bottom-[74px] left-0 right-0 h-1 bg-white/20">
          <div className="h-full bg-brand" style={{ width: `${Math.min(movie.progress, 100)}%` }} />
        </div>
      )}

      <div className="absolute inset-x-0 bottom-0 translate-y-2 bg-gradient-to-t from-black via-black/86 to-transparent p-3 opacity-0 transition duration-200 group-hover:translate-y-0 group-hover:opacity-100">
        <div className="mb-2 flex items-center gap-2">
          <Link
            to={`/watch/${movie.id}`}
            className="grid h-9 w-9 place-items-center rounded-full bg-white text-black hover:bg-white/80"
            aria-label={locked ? `Unlock ${movie.title}` : `Play ${movie.title}`}
          >
            <Play size={17} fill="currentColor" />
          </Link>
          <button
            onClick={() => toggleMyList(movie.id)}
            className="grid h-9 w-9 place-items-center rounded-full border border-white/40 bg-black/30 text-white hover:bg-white/15"
            aria-label={movie.inMyList ? 'Remove from My List' : 'Add to My List'}
          >
            {movie.inMyList ? <Check size={17} /> : <Plus size={17} />}
          </button>
        </div>
        <h3 className="line-clamp-1 text-sm font-bold text-white">{movie.title}</h3>
        <p className="mt-1 line-clamp-1 text-xs text-white/65">
          {movie.year} • {movie.genres.join(', ')}
        </p>
      </div>
    </motion.article>
  );
}
