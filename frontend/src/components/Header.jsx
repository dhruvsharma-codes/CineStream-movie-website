import { motion } from 'framer-motion';
import { Bell, LogOut, Search, Settings, UserRound, X } from 'lucide-react';
import { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { useMovies } from '../context/MovieContext.jsx';

const navItems = [
  { to: '/', label: 'Home' },
  { to: '/movies', label: 'Movies' },
  { to: '/series', label: 'Series' },
  { to: '/profile', label: 'My List' },
];

export default function Header() {
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const { query, setQuery } = useMovies();
  const [searchOpen, setSearchOpen] = useState(false);

  const onLogout = async () => {
    await logout();
    navigate('/login', { replace: true });
  };

  const enableNotifications = async () => {
    if (!('Notification' in window)) return;
    const permission = await Notification.requestPermission();
    if (permission === 'granted') {
      new Notification('CineStream notifications enabled', {
        body: 'We will tell you about new releases and watch party activity.',
      });
    }
  };
  

  return (
    <motion.header
      initial={{ y: -24, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      className="fixed inset-x-0 top-0 z-40 border-b border-white/5 bg-ink/80 backdrop-blur-xl"
    >
      <div className="mx-auto flex h-16 max-w-[1500px] items-center gap-4 px-4 sm:px-6 lg:px-8">
        <Link to="/" className="mr-2 text-xl font-black tracking-normal text-brand">
          CineStream
        </Link>

        <nav className="items-center hidden gap-5 text-sm font-medium text-white/70 md:flex">
          {navItems.map((item) => (
            <NavLink
              key={item.label}
              to={item.to}
              className={({ isActive }) =>
                `transition hover:text-white ${isActive ? 'font-bold text-white' : ''}`
              }
            >
              {item.label}
            </NavLink>
          ))}
          {user?.role === 'admin' && (
            <NavLink to="/admin" className="transition hover:text-white">
              Admin
            </NavLink>
          )}
        </nav>

        <div className="flex items-center gap-2 ml-auto">
          <div
            className={`hidden items-center rounded border border-white/20 bg-black/40 transition-all sm:flex ${
              searchOpen ? 'w-72 px-2' : 'w-10 px-0'
            }`}
          >
            <button
              type="button"
              onClick={() => setSearchOpen(true)}
              className="grid w-10 h-10 shrink-0 place-items-center text-white/80"
              aria-label="Open search"
            >
              <Search size={19} />
            </button>
            {searchOpen && (
              <>
                <input
                  autoFocus
                  value={query}
                  onChange={(event) => setQuery(event.target.value)}
                  placeholder="Titles, genres"
                  className="flex-1 h-10 min-w-0 text-sm text-white bg-transparent outline-none placeholder:text-white/40"
                />
                <button
                  type="button"
                  onClick={() => {
                    setQuery('');
                    setSearchOpen(false);
                  }}
                  className="grid w-8 h-8 place-items-center text-white/60 hover:text-white"
                  aria-label="Clear search"
                >
                  <X size={16} />
                </button>
              </>
            )}
          </div>

          <button
            onClick={enableNotifications}
            className="grid w-10 h-10 rounded-full place-items-center text-white/75 hover:bg-white/10 hover:text-white"
            aria-label="Enable notifications"
          >
            <Bell size={19} />
          </button>
          <Link
            to="/profile"
            className="flex items-center h-10 gap-2 pl-1 pr-3 text-sm font-semibold text-white rounded-full bg-white/10 hover:bg-white/15"
          >
            <span className="grid w-8 h-8 rounded-full place-items-center bg-brand">
              <UserRound size={17} />
            </span>
            <span className="hidden truncate max-w-24 sm:block">{user?.name || 'Profile'}</span>
          </Link>
          <button
            onClick={onLogout}
            className="grid w-10 h-10 rounded-full place-items-center text-white/75 hover:bg-white/10 hover:text-white"
            aria-label="Logout"
          >
            <LogOut size={18} />
          </button>
          <Link
            to="/admin"
            className="grid w-10 h-10 rounded-full place-items-center text-white/75 hover:bg-white/10 hover:text-white md:hidden"
            aria-label="Admin settings"
          >
            <Settings size={18} />
          </Link>
        </div>
      </div>

      <div className="px-4 py-2 border-t border-white/5 sm:hidden">
        <nav className="flex gap-2 mb-2 overflow-x-auto text-sm font-semibold scrollbar-hide text-white/70">
          {navItems.map((item) => (
            <NavLink
              key={`mobile-${item.label}`}
              to={item.to}
              className={({ isActive }) =>
                `rounded-full px-3 py-2 transition hover:bg-white/10 hover:text-white ${
                  isActive ? 'bg-white/12 text-white' : ''
                }`
              }
            >
              {item.label}
            </NavLink>
          ))}
        </nav>
        <div className="flex items-center gap-2 px-3 border rounded border-white/15 bg-black/40">
          <Search size={17} className="text-white/55" />
          <input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search"
            className="flex-1 h-10 text-sm bg-transparent outline-none placeholder:text-white/40"
          />
        </div>
      </div>
    </motion.header>
  );
}
