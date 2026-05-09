import { FormEvent, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { loginOrRegister } from '../services/api';

export function LoginPage() {
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [message, setMessage] = useState('');

  async function onSubmit(event: FormEvent) {
    event.preventDefault();
    try {
      const result = await loginOrRegister({ mode: 'login', email, password });
      localStorage.setItem('carbonx_token', result.token);
      localStorage.setItem('carbonx_role', result.user.role);
      localStorage.setItem('carbonx_name', result.user.name);
      localStorage.setItem('carbonx_userId', result.user._id || result.user.id);
      navigate('/dashboard');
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
        <button className="rounded-lg bg-emerald-500 px-4 py-3 font-semibold text-slate-900">Login</button>
      </form>
      {message && <p className="mt-3 text-sm text-slate-300">{message}</p>}
      <p className="mt-3 text-sm text-slate-300">Don't have an account? <a href="/register" className="text-emerald-300">Register here</a></p>
    </div>
  );
}