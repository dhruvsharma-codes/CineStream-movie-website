import { BarChart3, Film, Plus, Save, Search, Trash2, Upload, UsersRound, X } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import Header from '../components/Header.jsx';
import { useMovies } from '../context/MovieContext.jsx';
import { bulkUploadMovies, getAdminAnalytics, setUserBan } from '../services/advancedApi.js';

const emptyForm = {
  type: 'movie',
  title: '',
  year: new Date().getFullYear(),
  rating: 7,
  maturity: 'PG-13',
  runtime: '1h 40m',
  genres: 'Drama',
  category: 'Trending',
  overview: '',
  poster: '',
  backdrop: '',
  trailerUrl: '',
  videoUrl: '',
};

const formFromMovie = (movie) => ({
  type: movie.type || 'movie',
  title: movie.title,
  year: movie.year,
  rating: movie.rating,
  maturity: movie.maturity,
  runtime: movie.runtime,
  genres: movie.genres.join(', '),
  category: movie.category.join(', '),
  overview: movie.overview,
  poster: movie.poster,
  backdrop: movie.backdrop,
  trailerUrl: movie.trailerUrl,
  videoUrl: movie.videoUrl,
});

const payloadFromForm = (form) => ({
  ...form,
  type: form.type || 'movie',
  year: Number(form.year),
  rating: Number(form.rating),
  genres: form.genres
    .split(',')
    .map((item) => item.trim())
    .filter(Boolean),
  category: form.category
    .split(',')
    .map((item) => item.trim())
    .filter(Boolean),
});

export default function AdminDashboard() {
  const { movies, addMovie, updateMovie, deleteMovie } = useMovies();
  const [search, setSearch] = useState('');
  const [editingId, setEditingId] = useState(null);
  const [formOpen, setFormOpen] = useState(false);
  const [form, setForm] = useState(emptyForm);
  const [analytics, setAnalytics] = useState(null);
  const [bulkJson, setBulkJson] = useState('');
  const [managedUsers, setManagedUsers] = useState([
    { id: 'demo-viewer', name: 'Demo Viewer', role: 'user', banned: false },
    { id: 'admin', name: 'Admin', role: 'admin', banned: false },
    { id: 'guest-profile', name: 'Guest Profile', role: 'user', banned: false },
  ]);

  useEffect(() => {
    getAdminAnalytics().then((data) => setAnalytics(data.analytics));
  }, []);

  const filteredMovies = movies.filter((movie) => movie.title.toLowerCase().includes(search.toLowerCase()));
  const watchedCount = movies.filter((movie) => movie.progress > 0).length;

  const stats = useMemo(
    () => [
      { label: 'Total Titles', value: movies.length, icon: Film },
      { label: 'Local Users', value: 3, icon: UsersRound },
      { label: 'In Progress', value: watchedCount, icon: BarChart3 },
    ],
    [movies.length, watchedCount],
  );

  const updateField = (field, value) => {
    setForm((current) => ({ ...current, [field]: value }));
  };

  const startCreate = () => {
    setEditingId(null);
    setForm(emptyForm);
    setFormOpen(true);
  };

  const startEdit = (movie) => {
    setEditingId(movie.id);
    setForm(formFromMovie(movie));
    setFormOpen(true);
  };

  const closeForm = () => {
    setEditingId(null);
    setForm(emptyForm);
    setFormOpen(false);
  };

  const submitMovie = (event) => {
    event.preventDefault();
    const payload = payloadFromForm(form);

    if (editingId) {
      updateMovie(editingId, payload);
    } else {
      addMovie(payload);
    }

    closeForm();
  };

  const removeMovie = (movie) => {
    if (window.confirm(`Delete "${movie.title}"?`)) {
      deleteMovie(movie.id);
    }
  };

  const importBulkMovies = async () => {
    try {
      const parsed = JSON.parse(bulkJson || '[]');
      const moviesToImport = Array.isArray(parsed) ? parsed : [parsed];
      const data = await bulkUploadMovies(moviesToImport);
      data.movies.forEach((movie) => addMovie(movie));
      setBulkJson('');
    } catch {
      window.alert('Invalid JSON. Please paste an array of movie objects.');
    }
  };

  const toggleBan = async (user) => {
    const data = await setUserBan(user.id, !user.banned);
    setManagedUsers((current) =>
      current.map((item) => (item.id === user.id ? { ...item, banned: data.user.banned } : item)),
    );
  };

  return (
    <main className="min-h-screen bg-ink">
      <Header />
      <section className="mx-auto max-w-[1500px] px-4 pb-14 pt-32 sm:px-6 lg:px-8">
        <div className="mb-8 flex flex-col gap-4 border-b border-white/10 pb-8 md:flex-row md:items-end md:justify-between">
          <div>
            <p className="text-sm font-bold uppercase tracking-wide text-brand">Admin</p>
            <h1 className="mt-2 text-4xl font-black tracking-normal sm:text-5xl">Dashboard</h1>
          </div>
          <button
            onClick={startCreate}
            className="inline-flex h-11 items-center justify-center gap-2 rounded bg-brand px-5 font-bold hover:bg-red-700"
          >
            <Plus size={19} /> Add Movie
          </button>
        </div>

        {formOpen && (
          <form onSubmit={submitMovie} className="mb-8 rounded border border-white/10 bg-white/[0.04] p-5">
            <div className="mb-5 flex items-center justify-between gap-4">
              <h2 className="text-xl font-black">{editingId ? 'Edit Movie' : 'Add Movie'}</h2>
              <button
                type="button"
                onClick={closeForm}
                className="grid h-9 w-9 place-items-center rounded-full bg-white/10 hover:bg-white/18"
                aria-label="Close form"
              >
                <X size={18} />
              </button>
            </div>

            <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
              <label className="block">
                <span className="mb-2 block text-sm font-semibold text-white/60">Type</span>
                <select
                  value={form.type}
                  onChange={(event) => updateField('type', event.target.value)}
                  className="h-11 w-full rounded border border-white/10 bg-black/30 px-3 text-sm outline-none focus:border-brand"
                >
                  <option value="movie">Movie</option>
                  <option value="series">Series</option>
                </select>
              </label>
              {[
                ['title', 'Title'],
                ['year', 'Year'],
                ['rating', 'Rating'],
                ['maturity', 'Maturity'],
                ['runtime', 'Runtime'],
                ['genres', 'Genres'],
                ['category', 'Rows/Categories'],
                ['poster', 'Poster URL'],
                ['backdrop', 'Backdrop URL'],
                ['trailerUrl', 'Trailer URL'],
                ['videoUrl', 'Video URL'],
              ].map(([field, label]) => (
                <label key={field} className="block">
                  <span className="mb-2 block text-sm font-semibold text-white/60">{label}</span>
                  <input
                    value={form[field]}
                    onChange={(event) => updateField(field, event.target.value)}
                    required={field === 'title'}
                    className="h-11 w-full rounded border border-white/10 bg-black/30 px-3 text-sm outline-none focus:border-brand"
                  />
                </label>
              ))}
              <label className="block md:col-span-2 xl:col-span-3">
                <span className="mb-2 block text-sm font-semibold text-white/60">Overview</span>
                <textarea
                  value={form.overview}
                  onChange={(event) => updateField('overview', event.target.value)}
                  rows={3}
                  className="w-full rounded border border-white/10 bg-black/30 px-3 py-3 text-sm outline-none focus:border-brand"
                />
              </label>
            </div>

            <button className="mt-5 inline-flex h-11 items-center gap-2 rounded bg-white px-5 font-bold text-black hover:bg-white/80">
              <Save size={18} /> Save Movie
            </button>
          </form>
        )}

        <div className="mb-8 grid gap-4 md:grid-cols-3">
          {stats.map((stat) => {
            const Icon = stat.icon;
            return (
              <article key={stat.label} className="rounded border border-white/10 bg-white/[0.04] p-5">
                <div className="mb-4 grid h-11 w-11 place-items-center rounded bg-white/10">
                  <Icon size={22} />
                </div>
                <p className="text-3xl font-black">{stat.value}</p>
                <p className="mt-1 text-sm text-white/55">{stat.label}</p>
              </article>
            );
          })}
        </div>

        {analytics && (
          <section className="mb-8 rounded border border-white/10 bg-white/[0.03] p-5">
            <h2 className="mb-3 text-xl font-black">Live Analytics</h2>
            <div className="grid gap-3 sm:grid-cols-4">
              <div className="rounded bg-black/30 p-4">
                <p className="text-2xl font-black">{analytics.totalUsers}</p>
                <p className="text-sm text-white/50">Total Users</p>
              </div>
              <div className="rounded bg-black/30 p-4">
                <p className="text-2xl font-black">{analytics.totalWatchEvents}</p>
                <p className="text-sm text-white/50">Watch Events</p>
              </div>
              <div className="rounded bg-black/30 p-4">
                <p className="text-2xl font-black">{analytics.activeSubscriptions}</p>
                <p className="text-sm text-white/50">Subscriptions</p>
              </div>
              <div className="rounded bg-black/30 p-4">
                <p className="text-2xl font-black">{analytics.mostWatchedMovies?.length || 0}</p>
                <p className="text-sm text-white/50">Trending Titles</p>
              </div>
            </div>
          </section>
        )}

        <div className="grid gap-6 lg:grid-cols-[1fr_360px]">
          <section className="rounded border border-white/10 bg-white/[0.03]">
            <div className="flex flex-col gap-3 border-b border-white/10 p-4 sm:flex-row sm:items-center sm:justify-between">
              <h2 className="text-xl font-black">Manage Movies</h2>
              <label className="flex h-10 items-center gap-2 rounded border border-white/10 bg-black/30 px-3">
                <Search size={17} className="text-white/45" />
                <input
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                  placeholder="Search movies"
                  className="min-w-0 bg-transparent text-sm outline-none placeholder:text-white/35"
                />
              </label>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full min-w-[680px] border-collapse text-left text-sm">
                <thead className="text-white/45">
                  <tr>
                    <th className="px-4 py-3 font-semibold">Title</th>
                    <th className="px-4 py-3 font-semibold">Year</th>
                    <th className="px-4 py-3 font-semibold">Rating</th>
                    <th className="px-4 py-3 font-semibold">Genres</th>
                    <th className="px-4 py-3 font-semibold">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredMovies.map((movie) => (
                    <tr key={movie.id} className="border-t border-white/10">
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-3">
                          <img src={movie.poster} alt="" loading="lazy" className="h-14 w-10 rounded object-cover" />
                          <span className="font-bold">{movie.title}</span>
                        </div>
                      </td>
                      <td className="px-4 py-3 text-white/65">{movie.year}</td>
                      <td className="px-4 py-3 text-white/65">{movie.rating}</td>
                      <td className="px-4 py-3 text-white/65">{movie.genres.join(', ')}</td>
                      <td className="px-4 py-3">
                        <div className="flex gap-2">
                          <button
                            type="button"
                            onClick={() => startEdit(movie)}
                            className="rounded bg-white/10 px-3 py-2 font-bold hover:bg-white/18"
                          >
                            Edit
                          </button>
                          <button
                            type="button"
                            onClick={() => removeMovie(movie)}
                            className="grid h-9 w-9 place-items-center rounded bg-white/10 text-red-200 hover:bg-red-500/25"
                            aria-label={`Delete ${movie.title}`}
                          >
                            <Trash2 size={16} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          <aside className="space-y-6">
            <section className="rounded border border-white/10 bg-white/[0.03] p-5">
              <h2 className="mb-4 text-xl font-black">Upload Assets</h2>
              <div className="grid place-items-center rounded border border-dashed border-white/20 bg-black/25 p-8 text-center">
                <Upload size={28} className="mb-3 text-white/60" />
                <p className="font-bold">Use direct media URLs</p>
                <p className="mt-1 text-sm text-white/50">
                  Paste poster, backdrop, trailer, and video URLs in the movie form.
                </p>
              </div>
            </section>

            <section className="rounded border border-white/10 bg-white/[0.03] p-5">
              <h2 className="mb-4 text-xl font-black">Bulk Movie Upload</h2>
              <textarea
                value={bulkJson}
                onChange={(event) => setBulkJson(event.target.value)}
                rows={6}
                placeholder='[{"title":"New Movie","genres":["Drama"],"category":["Trending"]}]'
                className="mb-3 w-full rounded bg-black/30 p-3 text-sm outline-none placeholder:text-white/35"
              />
              <button
                onClick={importBulkMovies}
                className="rounded bg-white px-4 py-2 text-sm font-bold text-black hover:bg-white/80"
              >
                Import JSON
              </button>
            </section>

            <section className="rounded border border-white/10 bg-white/[0.03] p-5">
              <h2 className="mb-4 text-xl font-black">Users</h2>
              {managedUsers.map((user) => (
                <div
                  key={user.id}
                  className="flex items-center justify-between border-t border-white/10 py-3 first:border-t-0"
                >
                  <div>
                    <p className="font-bold">{user.name}</p>
                    <p className="text-sm text-white/45">{user.role}</p>
                  </div>
                  <button
                    onClick={() => toggleBan(user)}
                    className={`rounded px-3 py-2 text-sm font-bold ${
                      user.banned ? 'bg-red-500/30 text-red-100' : 'bg-white/10 hover:bg-white/18'
                    }`}
                  >
                    {user.banned ? 'Unban' : 'Ban'}
                  </button>
                </div>
              ))}
            </section>
          </aside>
        </div>
      </section>
    </main>
  );
}
