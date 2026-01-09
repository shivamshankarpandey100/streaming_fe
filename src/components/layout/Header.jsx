import { Link, useNavigate } from 'react-router-dom';
import { useState, useEffect } from 'react';
import ThemeToggle from '../common/ThemeToggle';
import { getToken, setToken } from '../../api/config';

export default function Header() {
  const navigate = useNavigate();
  const [isLoggedIn, setIsLoggedIn] = useState(false);

  useEffect(() => {
    // Check if token exists
    setIsLoggedIn(!!getToken());

    // Listen for storage changes (login/logout in other tabs)
    const handleStorage = () => setIsLoggedIn(!!getToken());
    window.addEventListener('storage', handleStorage);
    return () => window.removeEventListener('storage', handleStorage);
  }, []);

  const handleLogout = () => {
    setToken(null);
    setIsLoggedIn(false);
    navigate('/login');
  };

  return (
    <header
      className="fixed top-0 left-0 right-0 z-50 backdrop-blur transition-colors duration-300"
      style={{
        backgroundColor: 'var(--bg-primary)',
        opacity: 0.95,
        borderBottom: '1px solid var(--border)',
      }}
    >
      <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
        <Link to="/">
          <h1
            className="text-2xl font-bold tracking-wide"
            style={{ color: 'var(--accent)' }}
          >
            Streamlyx
          </h1>
        </Link>

        <div className="flex items-center gap-6">
          <nav
            className="space-x-6 text-sm"
            style={{ color: 'var(--text-secondary)' }}
          >
            <Link
              to="/"
              className="hover:opacity-80 transition-opacity cursor-pointer"
              style={{ color: 'var(--text-primary)' }}
            >
              Home
            </Link>
            <span className="hover:opacity-80 transition-opacity cursor-pointer">
              Movies
            </span>
            <span className="hover:opacity-80 transition-opacity cursor-pointer">
              Series
            </span>
          </nav>

          <ThemeToggle />

          {isLoggedIn ? (
            <button
              onClick={handleLogout}
              className="px-4 py-2 text-sm rounded transition-colors hover:opacity-80"
              style={{
                backgroundColor: 'var(--bg-card)',
                color: 'var(--text-primary)',
                border: '1px solid var(--border)',
              }}
            >
              Logout
            </button>
          ) : (
            <Link
              to="/login"
              className="px-4 py-2 text-sm rounded transition-colors hover:opacity-90"
              style={{
                backgroundColor: 'var(--accent)',
                color: 'white',
              }}
            >
              Sign In
            </Link>
          )}
        </div>
      </div>
    </header>
  );
}
