import { ChevronLeft, ChevronRight } from 'lucide-react';
import { useRef } from 'react';
import MovieCard from './MovieCard.jsx';

export default function MovieRow({ title, movies }) {
  const rowRef = useRef(null);

  const scroll = (direction) => {
    const node = rowRef.current;
    if (!node) return;
    node.scrollBy({
      left: direction * Math.min(node.clientWidth * 0.85, 900),
      behavior: 'smooth',
    });
  };

  if (!movies.length) return null;

  return (
    <section className="group/row relative py-4">
      <div className="mb-3 flex items-center justify-between px-4 sm:px-6 lg:px-8">
        <h2 className="text-xl font-extrabold tracking-normal text-white sm:text-2xl">{title}</h2>
        <div className="hidden gap-2 opacity-0 transition group-hover/row:opacity-100 md:flex">
          <button
            onClick={() => scroll(-1)}
            className="grid h-9 w-9 place-items-center rounded-full bg-white/10 text-white hover:bg-white/20"
            aria-label={`Scroll ${title} left`}
          >
            <ChevronLeft size={18} />
          </button>
          <button
            onClick={() => scroll(1)}
            className="grid h-9 w-9 place-items-center rounded-full bg-white/10 text-white hover:bg-white/20"
            aria-label={`Scroll ${title} right`}
          >
            <ChevronRight size={18} />
          </button>
        </div>
      </div>

      <div
        ref={rowRef}
        className="scrollbar-hide flex gap-3 overflow-x-auto px-4 pb-5 pt-2 sm:gap-4 sm:px-6 lg:px-8"
      >
        {movies.map((movie) => (
          <MovieCard key={`${title}-${movie.id}`} movie={movie} />
        ))}
      </div>
    </section>
  );
}
