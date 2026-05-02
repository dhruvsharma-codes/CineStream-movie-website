import { motion } from 'framer-motion';
import { Clapperboard, Lock, Mail, UserRound } from 'lucide-react';
import { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';

export default function Login() {
  const navigate = useNavigate();
  const { login, register, isAuthenticated } = useAuth();
  const [mode, setMode] = useState('login');
  const [form, setForm] = useState({
    name: '',
    email: 'demo@cinestream.dev',
    password: 'Password123!',
  });
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  if (isAuthenticated) return <Navigate to="/" replace />;

  const updateField = (field, value) => {
    setForm((current) => ({ ...current, [field]: value }));
  };

  const onSubmit = async (event) => {
    event.preventDefault();
    setError('');
    setSubmitting(true);

    try {
      if (mode === 'login') {
        await login({ email: form.email, password: form.password });
      } else {
        await register(form);
      }
      navigate('/', { replace: true });
    } catch (apiError) {
      setError(apiError.response?.data?.message || 'Unable to authenticate. Check your API server.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <main className="relative min-h-screen overflow-hidden bg-ink">
      <img
        src="https://image.tmdb.org/t/p/original/4HodYYKEIsGOdinkGi2Ucz6X9i0.jpg"
        alt=""
        className="absolute inset-0 h-full w-full object-cover opacity-55"
      />
      <div className="absolute inset-0 bg-black/72" />
      <div className="relative z-10 mx-auto flex min-h-screen max-w-7xl flex-col px-4 py-6">
        <Link to="/" className="flex items-center gap-2 text-2xl font-black text-brand">
          <Clapperboard size={30} /> CineStream
        </Link>

        <div className="grid flex-1 place-items-center py-10">
          <motion.form
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            onSubmit={onSubmit}
            className="w-full max-w-md rounded bg-black/78 p-7 shadow-glow backdrop-blur sm:p-9"
          >
            <h1 className="text-3xl font-black tracking-normal">
              {mode === 'login' ? 'Sign In' : 'Create Account'}
            </h1>

            <div className="mt-7 space-y-4">
              {mode === 'register' && (
                <label className="block">
                  <span className="mb-2 block text-sm font-semibold text-white/70">Name</span>
                  <span className="flex h-12 items-center gap-3 rounded border border-white/12 bg-white/10 px-3">
                    <UserRound size={18} className="text-white/45" />
                    <input
                      value={form.name}
                      onChange={(event) => updateField('name', event.target.value)}
                      required
                      className="min-w-0 flex-1 bg-transparent outline-none placeholder:text-white/35"
                      placeholder="Your name"
                    />
                  </span>
                </label>
              )}

              <label className="block">
                <span className="mb-2 block text-sm font-semibold text-white/70">Email</span>
                <span className="flex h-12 items-center gap-3 rounded border border-white/12 bg-white/10 px-3">
                  <Mail size={18} className="text-white/45" />
                  <input
                    type="email"
                    value={form.email}
                    onChange={(event) => updateField('email', event.target.value)}
                    required
                    className="min-w-0 flex-1 bg-transparent outline-none placeholder:text-white/35"
                    placeholder="you@example.com"
                  />
                </span>
              </label>

              <label className="block">
                <span className="mb-2 block text-sm font-semibold text-white/70">Password</span>
                <span className="flex h-12 items-center gap-3 rounded border border-white/12 bg-white/10 px-3">
                  <Lock size={18} className="text-white/45" />
                  <input
                    type="password"
                    value={form.password}
                    onChange={(event) => updateField('password', event.target.value)}
                    required
                    minLength={8}
                    className="min-w-0 flex-1 bg-transparent outline-none placeholder:text-white/35"
                    placeholder="Minimum 8 characters"
                  />
                </span>
              </label>
            </div>

            {error && <p className="mt-4 rounded bg-brand/18 p-3 text-sm text-red-100">{error}</p>}

            <button
              disabled={submitting}
              className="mt-6 h-12 w-full rounded bg-brand font-extrabold text-white transition hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-65"
            >
              {submitting ? 'Please wait...' : mode === 'login' ? 'Sign In' : 'Register'}
            </button>

            <p className="mt-5 text-sm text-white/55">
              {mode === 'login' ? 'New to CineStream?' : 'Already have an account?'}{' '}
              <button
                type="button"
                onClick={() => setMode(mode === 'login' ? 'register' : 'login')}
                className="font-bold text-white hover:underline"
              >
                {mode === 'login' ? 'Create an account.' : 'Sign in.'}
              </button>
            </p>

            <p className="mt-4 text-xs leading-5 text-white/45">
              Demo access works without the backend using demo@cinestream.dev and Password123!.
            </p>
          </motion.form>
        </div>
      </div>
    </main>
  );
}
