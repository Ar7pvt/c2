import { FormEvent, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { loginOrRegister } from '../services/api';

export function RegisterPage() {
  const navigate = useNavigate();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState<'company' | 'project-owner' | 'admin'>('company');
  const [companyName, setCompanyName] = useState('');
  const [message, setMessage] = useState('');

  async function onSubmit(event: FormEvent) {
    event.preventDefault();
    try {
      const result = await loginOrRegister({
        mode: 'register',
        name,
        email,
        password,
        role,
        companyName: role === 'company' ? companyName : undefined
      });
      localStorage.setItem('carbonx_token', result.token);
      localStorage.setItem('carbonx_role', result.user.role);
      localStorage.setItem('carbonx_name', result.user.name);
      localStorage.setItem('carbonx_userId', result.user._id || result.user.id);
      navigate('/dashboard');
    } catch (error) {
      setMessage('Registration failed. Verify details and try again.');
    }
  }

  return (
    <div className="mx-auto max-w-md metric-card">
      <h2 className="mb-4 text-3xl font-bold">Register</h2>
      <form className="grid gap-3" onSubmit={onSubmit}>
        <input value={name} onChange={(e) => setName(e.target.value)} className="rounded-lg border border-white/20 bg-slate-900/60 p-3" placeholder="Full Name" required />
        <input value={email} onChange={(e) => setEmail(e.target.value)} className="rounded-lg border border-white/20 bg-slate-900/60 p-3" placeholder="Email" required />
        <input value={password} onChange={(e) => setPassword(e.target.value)} type="password" className="rounded-lg border border-white/20 bg-slate-900/60 p-3" placeholder="Password" required />
        {role === 'company' && (
          <input
            value={companyName}
            onChange={(e) => setCompanyName(e.target.value)}
            className="rounded-lg border border-white/20 bg-slate-900/60 p-3"
            placeholder="Company / Organization Name"
            required
          />
        )}
        <select value={role} onChange={(e) => setRole(e.target.value as 'company' | 'project-owner' | 'admin')} className="rounded-lg border border-white/20 bg-slate-900/60 p-3">
          <option value="company">Company</option>
          <option value="project-owner">Project Owner</option>
          <option value="admin">Admin</option>
        </select>
        <button className="rounded-lg bg-emerald-500 px-4 py-3 font-semibold text-slate-900">Register</button>
      </form>
      {message && <p className="mt-3 text-sm text-slate-300">{message}</p>}
      <p className="mt-3 text-sm text-slate-300">Already have an account? <a href="/login" className="text-emerald-300">Login here</a></p>
    </div>
  );
}