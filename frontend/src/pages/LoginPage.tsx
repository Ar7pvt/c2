import { FormEvent, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { loginOrRegister } from '../services/api';

function safeNextPath(next: string | null): string {
  if (!next || !next.startsWith('/') || next.startsWith('//')) return '/';
  return next;
}

export function LoginPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [message, setMessage] = useState('');

  async function onSubmit(event: FormEvent) {
    event.preventDefault();
    try {
      const result = await loginOrRegister({ mode: 'login', email, password });
      localStorage.setItem('c6_token', result.token);
      localStorage.setItem('c6_role', result.user.role);
      localStorage.setItem('c6_name', result.user.name);
      localStorage.setItem('c6_userId', result.user._id || result.user.id);
      navigate(safeNextPath(searchParams.get('next')));
    } catch (error) {
      setMessage('Login failed. Verify credentials and try again.');
    }
  }

  return (
    <div className="mx-auto max-w-md metric-card">
      <h2 className="mb-4 text-3xl font-bold">Login</h2>
      <form className="grid gap-3" onSubmit={onSubmit}>
        <input value={email} onChange={(e) => setEmail(e.target.value)} className="rounded-lg border border-white/20 bg-slate-900/60 p-3" placeholder="Email" required />
        <input value={password} onChange={(e) => setPassword(e.target.value)} type="password" className="rounded-lg border border-white/20 bg-slate-900/60 p-3" placeholder="Password" required />
        <button className="rounded-lg bg-blue-600 px-4 py-3 font-semibold text-white hover:bg-blue-500">Login</button>
      </form>
      {message && <p className="mt-3 text-sm text-slate-300">{message}</p>}
      <p className="mt-3 text-sm text-slate-300">Don't have an account? <a href="/register" className="text-blue-300">Register here</a></p>
    </div>
  );
}