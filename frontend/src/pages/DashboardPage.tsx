import { useCallback, useEffect, useMemo, useState } from 'react';
import { BarChart, Bar, LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, RadialBarChart, RadialBar } from 'recharts';
import { fetchDashboardSummary } from '../services/api';
import { DashboardSummary } from '../types';

export function DashboardPage() {
  const role = (localStorage.getItem('c6_role') as 'company' | 'project-owner' | 'admin') || 'company';
  const [summary, setSummary] = useState<DashboardSummary | null>(null);
  const [error, setError] = useState('');

  const load = useCallback(() => {
    fetchDashboardSummary(role)
      .then((data) => {
        setSummary(data);
        setError('');
      })
      .catch(() => setError('Login is required to load persistent dashboard data.'));
  }, [role]);

  useEffect(() => {
    load();
  }, [load]);

  useEffect(() => {
    const onVisible = () => {
      if (document.visibilityState === 'visible') load();
    };
    window.addEventListener('focus', load);
    document.addEventListener('visibilitychange', onVisible);
    return () => {
      window.removeEventListener('focus', load);
      document.removeEventListener('visibilitychange', onVisible);
    };
  }, [load]);

  const metrics = useMemo(
    () =>
      summary?.metrics || {
        totalEmissions: 0,
        creditsOwned: 0,
        creditsSold: 0,
        revenueFromSales: 0,
        spentOnPurchases: 0,
        neutralityProgress: 0,
        sustainabilityScore: 0
      },
    [summary]
  );

  const statCards = useMemo(() => {
    if (role === 'company') {
      return [
        ['Credits in wallet', metrics.creditsOwned.toLocaleString()],
        ['Total spent on purchases', `$${Number(metrics.spentOnPurchases || 0).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`],
        ['Estimated emissions', `${metrics.totalEmissions.toFixed(1)} tCO2e`],
        ['Neutrality progress', `${metrics.neutralityProgress.toFixed(1)}%`]
      ] as [string, string][];
    }
    if (role === 'project-owner') {
      return [
        ['Credits sold (marketplace)', metrics.creditsSold.toLocaleString()],
        ['Gross sales (payments received)', `$${Number(metrics.revenueFromSales || 0).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`],
        ['Portfolio emissions index', `${metrics.totalEmissions.toFixed(1)} tCO2e`],
        ['Sustainability score', `${metrics.sustainabilityScore.toFixed(1)}/100`]
      ] as [string, string][];
    }
    if (role === 'admin') {
      return [
        ['Platform credits (wallets)', metrics.creditsOwned.toLocaleString()],
        ['Total credits traded', metrics.creditsSold.toLocaleString()],
        ['Notional sales volume', `$${Number(metrics.revenueFromSales || 0).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`],
        ['Sustainability score', `${metrics.sustainabilityScore.toFixed(1)}/100`]
      ] as [string, string][];
    }
    return [
      ['Total Emissions', `${metrics.totalEmissions.toFixed(1)} tCO2e`],
      ['Credits Owned', metrics.creditsOwned.toLocaleString()],
      ['Carbon Neutrality Progress', `${metrics.neutralityProgress.toFixed(1)}%`],
      ['Sustainability Score', `${metrics.sustainabilityScore.toFixed(1)}/100`]
    ] as [string, string][];
  }, [role, metrics]);

  const recentSales = summary?.recentSales ?? [];
  const recentPurchases = summary?.recentPurchases ?? [];

  return (
    <div className="space-y-6">
      <h2 className="text-3xl font-bold">Real-Time Sustainability Dashboard</h2>
      <div className="flex flex-wrap items-center gap-3">
        <p className="text-sm text-slate-300">
          Current role: <span className="text-blue-300 capitalize">{role.replace('-', ' ')}</span>
        </p>
        <p className="text-xs text-slate-500">Dashboard refreshes when you return to this tab or window.</p>
      </div>
      {error && <p className="rounded-lg border border-rose-400/30 bg-rose-500/10 p-3 text-sm text-rose-300">{error}</p>}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {statCards.map(([label, value]) => (
          <div key={label} className="metric-card">
            <p className="text-sm text-slate-300">{label}</p>
            <p className="text-2xl font-bold text-blue-300">{value}</p>
          </div>
        ))}
      </div>
      {role === 'project-owner' && recentSales.length > 0 && (
        <div className="metric-card overflow-x-auto">
          <h3 className="mb-3 font-semibold">Recent payments (your sales)</h3>
          <table className="w-full min-w-[720px] text-left text-sm">
            <thead>
              <tr className="border-b border-white/10 text-slate-400">
                <th className="pb-2 pr-2">Date</th>
                <th className="pb-2 pr-2">Project</th>
                <th className="pb-2 pr-2">Buyer</th>
                <th className="pb-2 pr-2">Credits</th>
                <th className="pb-2 pr-2">Amount</th>
                <th className="pb-2">Reference</th>
              </tr>
            </thead>
            <tbody>
              {recentSales.map((row) => (
                <tr key={row.id} className="border-b border-white/5">
                  <td className="py-2 pr-2 text-slate-400">{row.createdAt ? new Date(row.createdAt).toLocaleString() : '—'}</td>
                  <td className="py-2 pr-2">{row.projectName}</td>
                  <td className="py-2 pr-2">
                    {row.buyerName}
                    {row.buyerEmail ? <span className="block text-xs text-slate-500">{row.buyerEmail}</span> : null}
                  </td>
                  <td className="py-2 pr-2">{row.credits}</td>
                  <td className="py-2 pr-2 text-blue-300">${Number(row.totalAmount ?? 0).toFixed(2)}</td>
                  <td className="py-2 font-mono text-xs text-slate-500">{row.txHash || '—'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      {role === 'project-owner' && recentSales.length === 0 && !error && (
        <p className="rounded-lg border border-white/10 bg-slate-900/40 px-4 py-3 text-sm text-slate-400">
          No marketplace sales yet. When buyers complete checkout on your approved listings, payments appear here.
        </p>
      )}
      {role === 'company' && recentPurchases.length > 0 && (
        <div className="metric-card overflow-x-auto">
          <h3 className="mb-3 font-semibold">Recent purchases (checkout history)</h3>
          <table className="w-full min-w-[720px] text-left text-sm">
            <thead>
              <tr className="border-b border-white/10 text-slate-400">
                <th className="pb-2 pr-2">Date</th>
                <th className="pb-2 pr-2">Project</th>
                <th className="pb-2 pr-2">Seller</th>
                <th className="pb-2 pr-2">Credits</th>
                <th className="pb-2 pr-2">Amount paid</th>
                <th className="pb-2">Reference</th>
              </tr>
            </thead>
            <tbody>
              {recentPurchases.map((row) => (
                <tr key={row.id} className="border-b border-white/5">
                  <td className="py-2 pr-2 text-slate-400">{row.createdAt ? new Date(row.createdAt).toLocaleString() : '—'}</td>
                  <td className="py-2 pr-2">{row.projectName}</td>
                  <td className="py-2 pr-2">
                    {row.sellerName}
                    {row.sellerEmail ? <span className="block text-xs text-slate-500">{row.sellerEmail}</span> : null}
                  </td>
                  <td className="py-2 pr-2">{row.credits}</td>
                  <td className="py-2 pr-2 text-blue-300">${Number(row.totalAmount ?? 0).toFixed(2)}</td>
                  <td className="py-2 font-mono text-xs text-slate-500">{row.txHash || '—'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      {role === 'company' && recentPurchases.length === 0 && !error && (
        <p className="rounded-lg border border-white/10 bg-slate-900/40 px-4 py-3 text-sm text-slate-400">
          No purchases yet. Buy credits from the marketplace checkout — your orders will show here with project, seller, and amount.
        </p>
      )}
      <div className="grid gap-6 lg:grid-cols-2">
        <div className="metric-card h-72">
          <h3 className="mb-2 font-semibold">
            {role === 'project-owner' ? 'Credits sold by month' : role === 'company' ? 'Credits purchased by month' : 'Emission trends'}
          </h3>
          <ResponsiveContainer width="100%" height="90%">
            {role === 'project-owner' ? (
              <LineChart data={summary?.salesLineData || [{ month: 'Now', creditsSold: 0 }]}>
                <XAxis dataKey="month" />
                <YAxis />
                <Tooltip />
                <Line type="monotone" dataKey="creditsSold" name="Credits sold" stroke="#34d399" strokeWidth={2} />
              </LineChart>
            ) : role === 'company' ? (
              <LineChart data={summary?.purchaseLineData || [{ month: 'Now', creditsBought: 0 }]}>
                <XAxis dataKey="month" />
                <YAxis />
                <Tooltip />
                <Line type="monotone" dataKey="creditsBought" name="Credits bought" stroke="#22d3ee" strokeWidth={2} />
              </LineChart>
            ) : (
              <LineChart data={summary?.lineData || []}>
                <XAxis dataKey="month" />
                <YAxis />
                <Tooltip />
                <Line type="monotone" dataKey="emissions" stroke="#34d399" strokeWidth={2} />
              </LineChart>
            )}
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
