import { motion } from 'framer-motion';
import { Laugh, Swords, CloudRain, Heart } from 'lucide-react';
import { useState } from 'react';
import { useMovies } from '../context/MovieContext.jsx';
import MovieCard from './MovieCard.jsx';

const moods = [
  { label: 'Happy', icon: Laugh },
  { label: 'Sad', icon: CloudRain },
  { label: 'Romantic', icon: Heart },
  { label: 'Action', icon: Swords },
];

export default function MoodSelector() {
  const [mood, setMood] = useState('Happy');
  const { moodRecommendations } = useMovies();
  const movies = moodRecommendations(mood);

  return (
    <section className="mx-auto max-w-[1500px] px-4 py-6 sm:px-6 lg:px-8">
      <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <h2 className="text-2xl font-black tracking-normal">Mood Picks</h2>
        <div className="flex flex-wrap gap-2">
          {moods.map((item) => {
            const Icon = item.icon;
            const active = mood === item.label;
            return (
              <button
                key={item.label}
                onClick={() => setMood(item.label)}
                className={`inline-flex h-10 items-center gap-2 rounded-full px-4 text-sm font-bold transition ${
                  active ? 'bg-brand text-white' : 'bg-white/10 text-white/72 hover:bg-white/18'
                }`}
              >
                <Icon size={16} /> {item.label}
              </button>
            );
          })}
        </div>
      </div>
      <motion.div layout className="scrollbar-hide flex gap-4 overflow-x-auto pb-3">
        {movies.map((movie) => (
          <MovieCard key={`mood-${movie.id}`} movie={movie} />
        ))}
      </motion.div>
    </section>
  );
}
