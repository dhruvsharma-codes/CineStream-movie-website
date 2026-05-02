import { Clock3, Heart, Shield, UserRound } from 'lucide-react';
import Header from '../components/Header.jsx';
import MovieCard from '../components/MovieCard.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { useMovies } from '../context/MovieContext.jsx';

export default function Profile() {
  const { user } = useAuth();
  const { movies } = useMovies();
  const saved = movies.filter((movie) => movie.inMyList);
  const watching = movies.filter((movie) => movie.progress > 0);

  return (
    <main className="min-h-screen bg-ink">
      <Header />
      <section className="mx-auto max-w-[1500px] px-4 pb-14 pt-32 sm:px-6 lg:px-8">
        <div className="mb-8 flex flex-col gap-5 border-b border-white/10 pb-8 sm:flex-row sm:items-end sm:justify-between">
          <div className="flex items-center gap-4">
            <div className="grid h-20 w-20 place-items-center rounded bg-brand">
              <UserRound size={34} />
            </div>
            <div>
              <h1 className="text-3xl font-black tracking-normal sm:text-5xl">{user?.name}</h1>
              <p className="mt-2 text-white/55">{user?.email}</p>
            </div>
          </div>
          <div className="flex gap-3">
            <div className="rounded border border-white/10 bg-white/[0.03] px-4 py-3">
              <p className="text-xs uppercase text-white/45">Role</p>
              <p className="flex items-center gap-2 font-bold">
                <Shield size={16} /> {user?.role}
              </p>
            </div>
            <div className="rounded border border-white/10 bg-white/[0.03] px-4 py-3">
              <p className="text-xs uppercase text-white/45">Saved</p>
              <p className="flex items-center gap-2 font-bold">
                <Heart size={16} /> {saved.length}
              </p>
            </div>
          </div>
        </div>

        <section className="mb-10">
          <h2 className="mb-4 flex items-center gap-2 text-2xl font-black">
            <Heart size={22} /> My List
          </h2>
          {saved.length ? (
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6">
              {saved.map((movie) => (
                <MovieCard key={movie.id} movie={movie} large />
              ))}
            </div>
          ) : (
            <div className="rounded border border-white/10 bg-white/[0.03] p-8 text-white/60">
              Your saved movies will appear here.
            </div>
          )}
        </section>

        <section>
          <h2 className="mb-4 flex items-center gap-2 text-2xl font-black">
            <Clock3 size={22} /> Continue Watching
          </h2>
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6">
            {watching.map((movie) => (
              <MovieCard key={movie.id} movie={movie} large />
            ))}
          </div>
        </section>
      </section>
    </main>
  );
}
