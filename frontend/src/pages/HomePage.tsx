import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { useEffect, useState } from 'react';
import { MarketTicker } from '../components/MarketTicker';
import { StatsGrid } from '../components/StatsGrid';

export function HomePage() {
  const [role, setRole] = useState<string | null>(localStorage.getItem('carbonx_role'));

  useEffect(() => {
    setRole(localStorage.getItem('carbonx_role'));
  }, []);

  return (
    <div className="space-y-8">
      <MarketTicker />
      <section className="glass relative overflow-hidden rounded-3xl p-8 lg:p-14">
        <motion.div initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }}>
          <p className="mb-2 text-emerald-300">Trade Carbon Credits Smarter</p>
          <h1 className="max-w-3xl text-4xl font-bold leading-tight lg:text-6xl">C6: the enterprise platform for climate impact and carbon markets.</h1>
          <p className="mt-4 max-w-2xl text-slate-300">Track emissions, generate verified credits, and trade in real time with AI-powered sustainability intelligence.</p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link className="rounded-xl bg-emerald-500 px-5 py-3 font-semibold text-slate-900" to="/carbon-calculator">Calculate Footprint</Link>
            <Link className="rounded-xl border border-white/20 px-5 py-3" to="/marketplace">Buy Credits</Link>
            {role === 'project-owner' && (
              <Link className="rounded-xl border border-white/20 px-5 py-3" to="/project-registration">Register Project</Link>
            )}
          </div>
        </motion.div>
      </section>
      <StatsGrid />
    </div>
  );
}
