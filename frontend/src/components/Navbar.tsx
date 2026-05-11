import { Link, useLocation } from 'react-router-dom';
import { useEffect, useState } from 'react';
import { Moon, Sun, LogOut } from 'lucide-react';
import { useTheme } from '../context/ThemeContext';

const publicLinks = [
  { label: 'Home', to: '/' },
  { label: 'Marketplace', to: '/marketplace' },
  { label: 'C6 Calculator', to: '/carbon-calculator' },
  { label: 'About', to: '/about' }
];

export function Navbar() {
  const { dark, toggle } = useTheme();
  const location = useLocation();
  const [token, setToken] = useState<string | null>(localStorage.getItem('c6_token'));
  const [name, setName] = useState<string | null>(localStorage.getItem('c6_name'));
  const [role, setRole] = useState<string | null>(localStorage.getItem('c6_role'));

  useEffect(() => {
    setToken(localStorage.getItem('c6_token'));
    setName(localStorage.getItem('c6_name'));
    setRole(localStorage.getItem('c6_role'));
  }, [location.pathname]);

  const handleLogout = () => {
    localStorage.removeItem('c6_token');
    localStorage.removeItem('c6_role');
    localStorage.removeItem('c6_name');
    localStorage.removeItem('c6_userId');
    setToken(null);
    setName(null);
  };

  return (
    <header className="sticky top-0 z-50 border-b border-white/10 bg-slate-950/70 backdrop-blur-xl">
      <nav className="mx-auto flex max-w-7xl items-center justify-between px-6 py-4">
        <Link to="/" className="flex items-center gap-2 text-blue-300">
          <span className="text-xl font-bold">C6</span>
        </Link>
        <div className="hidden items-center gap-4 text-sm lg:flex">
          {publicLinks.map((link) => (
            <Link key={link.label} to={link.to} className="text-slate-300 transition hover:text-blue-300">
              {link.label}
            </Link>
          ))}
          {token && (
            <>
              <Link to="/dashboard" className="text-slate-300 transition hover:text-blue-300">Dashboard</Link>
              <Link to="/esg-reports" className="text-slate-300 transition hover:text-blue-300">ESG Reports</Link>
              {role === 'project-owner' && (
                <Link to="/project-registration" className="text-slate-300 transition hover:text-blue-300">Register Project</Link>
              )}
              {role === 'admin' && (
                <Link to="/admin-panel" className="text-slate-300 transition hover:text-blue-300">Admin Panel</Link>
              )}
            </>
          )}
          {token ? (
            <>
              <span className="text-blue-300">{name}</span>
              <button onClick={handleLogout} className="flex items-center gap-1 rounded-lg border border-white/20 p-2 text-slate-300 hover:text-blue-300">
                <LogOut className="h-4 w-4" />
                Logout
              </button>
            </>
          ) : (
            <>
              <Link to="/login" className="text-slate-300 transition hover:text-blue-300">Login</Link>
              <Link to="/register" className="text-slate-300 transition hover:text-blue-300">Register</Link>
            </>
          )}
          <button
            type="button"
            onClick={toggle}
            className="rounded-lg border border-white/20 p-2 text-slate-300 transition hover:text-blue-300 hover:border-purple-400/50"
            aria-label="Toggle light/dark mode"
            title="Toggle light/dark mode"
          >
            {dark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          </button>
        </div>
      </nav>
    </header>
  );
}
