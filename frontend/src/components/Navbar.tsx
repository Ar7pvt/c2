import { Link, useLocation } from 'react-router-dom';
import { useEffect, useState } from 'react';
import { Moon, Sun, LogOut } from 'lucide-react';
import { useTheme } from '../context/ThemeContext';

const publicLinks = [
  { label: 'Home', to: '/' },
  { label: 'Marketplace', to: '/marketplace' },
  { label: 'Carbon Calculator', to: '/carbon-calculator' },
  { label: 'About', to: '/about' }
];

export function Navbar() {
  const { dark, toggle } = useTheme();
  const location = useLocation();
  const [token, setToken] = useState<string | null>(localStorage.getItem('carbonx_token'));
  const [name, setName] = useState<string | null>(localStorage.getItem('carbonx_name'));
  const [role, setRole] = useState<string | null>(localStorage.getItem('carbonx_role'));

  useEffect(() => {
    setToken(localStorage.getItem('carbonx_token'));
    setName(localStorage.getItem('carbonx_name'));
    setRole(localStorage.getItem('carbonx_role'));
  }, [location.pathname]);

  const handleLogout = () => {
    localStorage.removeItem('carbonx_token');
    localStorage.removeItem('carbonx_role');
    localStorage.removeItem('carbonx_name');
    setToken(null);
    setName(null);
  };

  return (
    <header className="sticky top-0 z-50 border-b border-white/10 bg-slate-950/70 backdrop-blur-xl">
      <nav className="mx-auto flex max-w-7xl items-center justify-between px-6 py-4">
        <Link to="/" className="flex items-center gap-2 text-emerald-300">
          <span className="text-xl font-bold">C6</span>
        </Link>
        <div className="hidden items-center gap-4 text-sm lg:flex">
          {publicLinks.map((link) => (
            <Link key={link.label} to={link.to} className="text-slate-300 transition hover:text-emerald-300">
              {link.label}
            </Link>
          ))}
          {token && (
            <>
              <Link to="/dashboard" className="text-slate-300 transition hover:text-emerald-300">Dashboard</Link>
              <Link to="/esg-reports" className="text-slate-300 transition hover:text-emerald-300">ESG Reports</Link>
              {role === 'project-owner' && (
                <Link to="/project-registration" className="text-slate-300 transition hover:text-emerald-300">Register Project</Link>
              )}
              {role === 'admin' && (
                <Link to="/admin-panel" className="text-slate-300 transition hover:text-emerald-300">Admin Panel</Link>
              )}
            </>
          )}
          {token ? (
            <>
              <span className="text-emerald-300">{name}</span>
              <button onClick={handleLogout} className="flex items-center gap-1 rounded-lg border border-white/20 p-2 text-slate-300 hover:text-emerald-300">
                <LogOut className="h-4 w-4" />
                Logout
              </button>
            </>
          ) : (
            <>
              <Link to="/login" className="text-slate-300 transition hover:text-emerald-300">Login</Link>
              <Link to="/register" className="text-slate-300 transition hover:text-emerald-300">Register</Link>
            </>
          )}
          {/* <button onClick={toggle} className="rounded-lg border border-white/20 p-2">
            {dark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          </button> */}
        </div>
      </nav>
    </header>
  );
}
