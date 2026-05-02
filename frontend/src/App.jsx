import { Navigate, Route, Routes } from 'react-router-dom';
import AdminDashboard from './pages/AdminDashboard.jsx';
import Browse from './pages/Browse.jsx';
import CatalogPage from './pages/CatalogPage.jsx';
import Login from './pages/Login.jsx';
import Profile from './pages/Profile.jsx';
import Watch from './pages/Watch.jsx';
import { useAuth } from './context/AuthContext.jsx';

const RequireAuth = ({ children }) => {
  const { isAuthenticated, bootstrapping } = useAuth();

  if (bootstrapping) return <div className="screen-center">Loading your profile...</div>;
  return isAuthenticated ? children : <Navigate to="/login" replace />;
};

const RequireAdmin = ({ children }) => {
  const { user } = useAuth();
  return user?.role === 'admin' ? children : <Navigate to="/" replace />;
};

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route
        path="/"
        element={
          <RequireAuth>
            <Browse />
          </RequireAuth>
        }
      />
      <Route
        path="/movies"
        element={
          <RequireAuth>
            <CatalogPage
              type="movie"
              title="Movies"
              subtitle="Browse blockbuster films, award-winning dramas, sci-fi epics, thrillers, comedies, and action favorites."
            />
          </RequireAuth>
        }
      />
      <Route
        path="/series"
        element={
          <RequireAuth>
            <CatalogPage
              type="series"
              title="Series"
              subtitle="Binge premium shows, crime sagas, fantasy worlds, sci-fi stories, and character-driven dramas."
            />
          </RequireAuth>
        }
      />
      <Route
        path="/watch/:movieId"
        element={
          <RequireAuth>
            <Watch />
          </RequireAuth>
        }
      />
      <Route
        path="/profile"
        element={
          <RequireAuth>
            <Profile />
          </RequireAuth>
        }
      />
      <Route
        path="/admin"
        element={
          <RequireAuth>
            <RequireAdmin>
              <AdminDashboard />
            </RequireAdmin>
          </RequireAuth>
        }
      />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
