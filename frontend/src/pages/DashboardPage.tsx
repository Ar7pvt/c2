import { useEffect, useMemo, useState } from 'react';
import { BarChart, Bar, LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, RadialBarChart, RadialBar } from 'recharts';
import { fetchDashboardSummary } from '../services/api';
import { DashboardSummary } from '../types';

export function DashboardPage() {
  const role = (localStorage.getItem('carbonx_role') as 'company' | 'project-owner' | 'admin') || 'company';
  const [summary, setSummary] = useState<DashboardSummary | null>(null);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchDashboardSummary(role)
      .then((data) => {
        setSummary(data);
        setError('');
      })
      .catch(() => setError('Login is required to load persistent dashboard data.'));
  }, [role]);

  const metrics = useMemo(
    () =>
      summary?.metrics || {
        totalEmissions: 0,
        creditsOwned: 0,
        creditsSold: 0,
        neutralityProgress: 0,
        sustainabilityScore: 0
      },
    [summary]
  );

  return (
    <div className="space-y-6">
      <h2 className="text-3xl font-bold">Real-Time Sustainability Dashboard</h2>
      <div className="flex items-center gap-3">
        <p className="text-sm text-slate-300">
          Current role: <span className="text-emerald-300 capitalize">{role.replace('-', ' ')}</span>
        </p>
      </div>
      {error && <p className="rounded-lg border border-rose-400/30 bg-rose-500/10 p-3 text-sm text-rose-300">{error}</p>}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {[
          ['Total Emissions', `${metrics.totalEmissions.toFixed(1)} tCO2e`],
          ['Credits Owned', metrics.creditsOwned.toLocaleString()],
          ['Carbon Neutrality Progress', `${metrics.neutralityProgress.toFixed(1)}%`],
          ['Sustainability Score', `${metrics.sustainabilityScore.toFixed(1)}/100`]
        ].map(([label, value]) => (
          <div key={label} className="metric-card">
            <p className="text-sm text-slate-300">{label}</p>
            <p className="text-2xl font-bold text-emerald-300">{value}</p>
          </div>
        ))}
      </div>
      <div className="grid gap-6 lg:grid-cols-2">
        <div className="metric-card h-72">
          <h3 className="mb-2 font-semibold">Emission Trends</h3>
          <ResponsiveContainer width="100%" height="90%">
            <LineChart data={summary?.lineData || []}>
              <XAxis dataKey="month" />
              <YAxis />
              <Tooltip />
              <Line type="monotone" dataKey="emissions" stroke="#34d399" strokeWidth={2} />
            </LineChart>
          </ResponsiveContainer>
        </div>
        <div className="metric-card h-72">
          <h3 className="mb-2 font-semibold">Credit Activity</h3>
          <ResponsiveContainer width="100%" height="90%">
            <BarChart data={summary?.barData || []}>
              <XAxis dataKey="name" />
              <YAxis />
              <Tooltip />
              <Bar dataKey="value" fill="#22d3ee" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
      <div className="metric-card h-80">
        <h3 className="mb-1 font-semibold">AI Insight: Neutrality Target Projection</h3>
        <p className="text-sm text-slate-300">{summary?.aiInsight || 'No insight available yet.'}</p>
        <ResponsiveContainer width="100%" height="85%">
          <RadialBarChart
            innerRadius="30%"
            outerRadius="90%"
            data={[{ name: 'Progress', value: metrics.neutralityProgress, fill: '#34d399' }]}
            startAngle={180}
            endAngle={0}
          >
            <RadialBar dataKey="value" cornerRadius={12} />
            <Tooltip />
          </RadialBarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
