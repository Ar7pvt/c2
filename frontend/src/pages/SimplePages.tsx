import { FormEvent, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { loginOrRegister } from '../services/api';

export const AboutPage = () => {
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [companyName, setCompanyName] = useState('');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [confirmation, setConfirmation] = useState('');

  function handleSubmit(event: FormEvent) {
    event.preventDefault();
    setConfirmation('Thank you! Your message has been received. We will reply soon.');
    setFullName('');
    setEmail('');
    setCompanyName('');
    setSubject('');
    setMessage('');
  }

  return (
    <div className="space-y-6">
      <div className="metric-card">
        <h2 className="text-3xl font-bold">About C6</h2>
        <p className="mt-4 text-slate-300 font-semibold">Problem it solves</p>
        <ul className="mt-3 space-y-3 text-slate-300">
          <li>
            <strong className="text-emerald-300">Carbon emissions:</strong> Delivering a comprehensive platform to quantify, analyze, and optimize greenhouse gas emissions across the entire value chain, enabling data-driven sustainability decisions.
          </li>
          <li>
            <strong className="text-emerald-300">Sustainability challenges:</strong> It addresses fragmented reporting, lack of verified projects, and unclear pathways to net-zero.
          </li>
        </ul>
        <p className="mt-4 text-slate-300 font-semibold">How it helps businesses</p>
        <p className="mt-3 text-slate-300">
          C6 enables companies to buy and sell carbon credits using a trusted digital marketplace, connect with verified green projects, and manage transactions with transparent audit trails.
          Buyers can source credits tailored to their sustainability goals, while project owners can list verified reductions and monetize their impact.
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-[1.4fr_0.6fr]">
        <div className="metric-card">
          <h2 className="text-3xl font-bold">Contact Us</h2>
          <p className="mt-2 text-slate-300">Use the form below to send a message to our support team.</p>
          <form className="mt-6 grid gap-4" onSubmit={handleSubmit}>
            <input
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              required
              placeholder="Full Name"
              className="rounded-lg border border-white/20 bg-slate-900/60 p-3"
            />
            <input
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              type="email"
              required
              placeholder="Email"
              className="rounded-lg border border-white/20 bg-slate-900/60 p-3"
            />
            <input
              value={companyName}
              onChange={(e) => setCompanyName(e.target.value)}
              placeholder="Company Name (optional)"
              className="rounded-lg border border-white/20 bg-slate-900/60 p-3"
            />
            <input
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              required
              placeholder="Subject"
              className="rounded-lg border border-white/20 bg-slate-900/60 p-3"
            />
            <textarea
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              rows={5}
              required
              placeholder="Message"
              className="rounded-lg border border-white/20 bg-slate-900/60 p-3"
            />
            <button type="submit" className="rounded-lg bg-emerald-500 px-4 py-3 font-semibold text-slate-900">
              Submit
            </button>
            {confirmation && <p className="text-emerald-300">{confirmation}</p>}
          </form>
        </div>

        <div className="metric-card space-y-6">
          <div>
            <h3 className="text-2xl font-bold">Contact Information</h3>
            <ul className="mt-4 space-y-3 text-slate-300">
              <li>Email: <a href="mailto:support@c6.com" className="text-emerald-300 hover:underline">support@c6.com</a></li>
              <li>Phone: <a href="tel:+91XX7XX25251" className="text-emerald-300 hover:underline">+91 XXXXX XXXXX</a></li>
              <li>Address: <span className="text-emerald-300">Kolkata, West Bengal, India</span></li>
              <li>Business Hours: <span className="text-emerald-300">Mon–Fri: 9 AM – 6 PM</span></li>
            </ul>
          </div>
          <div>
            <h3 className="text-2xl font-bold">Follow Us</h3>
            <div className="mt-4 flex flex-wrap gap-3 text-sm">
              <a href="https://www.linkedin.com" target="_blank" rel="noreferrer" className="rounded-lg border border-white/20 px-4 py-2 text-emerald-300 hover:bg-slate-800">
                LinkedIn
              </a>
              <a href="https://twitter.com" target="_blank" rel="noreferrer" className="rounded-lg border border-white/20 px-4 py-2 text-emerald-300 hover:bg-slate-800">
                X\Twitter
              </a>
              <a href="https://github.com" target="_blank" rel="noreferrer" className="rounded-lg border border-white/20 px-4 py-2 text-emerald-300 hover:bg-slate-800">
                GitHub
              </a>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export const AuthPage = () => {
  const navigate = useNavigate();
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState<'company' | 'project-owner' | 'admin'>('company');
  const [message, setMessage] = useState('');

  async function onSubmit(event: FormEvent) {
    event.preventDefault();
    try {
      const result = await loginOrRegister({ mode, name, email, password, role });
      localStorage.setItem('carbonx_token', result.token);
      localStorage.setItem('carbonx_role', result.user.role);
      localStorage.setItem('carbonx_name', result.user.name);
      localStorage.setItem('carbonx_userId', result.user._id || result.user.id);
      setMessage('Authentication successful. Redirecting to dashboard...');
      setTimeout(() => navigate('/dashboard'), 1000);
    } catch (error) {
      setMessage('Authentication failed. Verify credentials and try again.');
    }
  }

  return (
    <div className="mx-auto max-w-md metric-card">
      <h2 className="mb-4 text-3xl font-bold">Login / Register</h2>
      <div className="mb-4 flex gap-2">
        <button onClick={() => setMode('login')} className="rounded-lg border border-white/20 px-3 py-2 text-sm">Login</button>
        <button onClick={() => setMode('register')} className="rounded-lg border border-white/20 px-3 py-2 text-sm">Register</button>
      </div>
      <form className="grid gap-3" onSubmit={onSubmit}>
        {mode === 'register' && (
          <input value={name} onChange={(e) => setName(e.target.value)} className="rounded-lg border border-white/20 bg-slate-900/60 p-3" placeholder="Full Name" />
        )}
        <input value={email} onChange={(e) => setEmail(e.target.value)} className="rounded-lg border border-white/20 bg-slate-900/60 p-3" placeholder="Email" />
        <input value={password} onChange={(e) => setPassword(e.target.value)} type="password" className="rounded-lg border border-white/20 bg-slate-900/60 p-3" placeholder="Password" />
        <select value={role} onChange={(e) => setRole(e.target.value as 'company' | 'project-owner' | 'admin')} className="rounded-lg border border-white/20 bg-slate-900/60 p-3">
          <option value="company">Company</option>
          <option value="project-owner">Project Owner</option>
          <option value="admin">Admin</option>
        </select>
        <button className="rounded-lg bg-emerald-500 px-4 py-3 font-semibold text-slate-900">Continue</button>
      </form>
      {message && <p className="mt-3 text-sm text-slate-300">{message}</p>}
    </div>
  );
};

export const AdminPage = () => (
  <div className="space-y-4">
    <h2 className="text-3xl font-bold">Admin Panel</h2>
    <div className="metric-card">Manage users, verify projects, approve credits, monitor transactions, and investigate anomalies.</div>
    <div className="metric-card">Fraud detection queue: suspicious volume spikes, repeated wallet transfers, and verification mismatches.</div>
  </div>
);
