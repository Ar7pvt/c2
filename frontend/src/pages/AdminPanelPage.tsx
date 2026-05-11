import { FormEvent, useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  BarChart3,
  Bell,
  CreditCard,
  LayoutDashboard,
  LineChart,
  Settings,
  Shield,
  Store,
  Users,
  ClipboardCheck,
  RefreshCw
} from 'lucide-react';
import {
  fetchAdminAnnouncements,
  fetchAdminFraud,
  fetchAdminProjects,
  fetchAdminSettings,
  fetchAdminStats,
  fetchAdminTransactions,
  fetchAdminUsers,
  patchAdminUser,
  postAdminAnnouncement,
  putAdminSettings,
  reviewProject
} from '../services/api';

type SectionId =
  | 'users'
  | 'projects'
  | 'credits'
  | 'marketplace'
  | 'transactions'
  | 'analytics'
  | 'notifications'
  | 'settings';

const sections: { id: SectionId; label: string; icon: typeof Users; description: string }[] = [
  {
    id: 'users',
    label: 'User management',
    icon: Users,
    description:
      'Manage company accounts, project owners, and platform users; approve, suspend, or assign role-based access permissions.'
  },
  {
    id: 'projects',
    label: 'Project verification',
    icon: ClipboardCheck,
    description:
      'Review and validate sustainability projects, approve or reject submissions, and verify supporting environmental documents.'
  },
  {
    id: 'credits',
    label: 'Carbon credit oversight',
    icon: CreditCard,
    description:
      'Monitor carbon credit issuance, approve marketplace listings, validate transactions, and ensure credit authenticity.'
  },
  {
    id: 'marketplace',
    label: 'Marketplace monitoring',
    icon: Store,
    description:
      'Track real-time buying and selling activity, trading volume, pricing trends, and detect suspicious or fraudulent transactions.'
  },
  {
    id: 'transactions',
    label: 'Transaction management',
    icon: LineChart,
    description:
      'Oversee payments, wallet balances, refunds, and maintain secure records of all marketplace transactions.'
  },
  {
    id: 'analytics',
    label: 'Analytics & reporting',
    icon: BarChart3,
    description:
      'Access dashboards for platform growth, emissions offset, ESG impact, and generate downloadable performance reports.'
  },
  {
    id: 'notifications',
    label: 'Notifications & communication',
    icon: Bell,
    description: 'Send platform-wide announcements, approval updates, and marketplace alerts to users.'
  },
  {
    id: 'settings',
    label: 'Platform settings & security',
    icon: Settings,
    description:
      'Manage platform fees, marketplace rules, system configurations, audit logs, and enforce secure access controls.'
  }
];

export function AdminPanelPage() {
  const [active, setActive] = useState<SectionId>('users');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [stats, setStats] = useState<any>(null);
  const [users, setUsers] = useState<any[]>([]);
  const [projects, setProjects] = useState<any[]>([]);
  const [transactions, setTransactions] = useState<any[]>([]);
  const [fraud, setFraud] = useState<any>(null);
  const [settings, setSettings] = useState<any>(null);
  const [announcements, setAnnouncements] = useState<any[]>([]);

  const [announceTitle, setAnnounceTitle] = useState('');
  const [announceBody, setAnnounceBody] = useState('');
  const [announceAudience, setAnnounceAudience] = useState('all');
  const [announceMsg, setAnnounceMsg] = useState('');

  const [fee, setFee] = useState('');
  const [rules, setRules] = useState('');
  const [retention, setRetention] = useState('');
  const [settingsMsg, setSettingsMsg] = useState('');

  const loadAll = useCallback(async () => {
    setError('');
    setLoading(true);
    try {
      const [s, u, p, t, f, st, an] = await Promise.all([
        fetchAdminStats(),
        fetchAdminUsers(),
        fetchAdminProjects(),
        fetchAdminTransactions(),
        fetchAdminFraud(),
        fetchAdminSettings(),
        fetchAdminAnnouncements()
      ]);
      setStats(s);
      setUsers(u);
      setProjects(p);
      setTransactions(t);
      setFraud(f);
      setSettings(st);
      setAnnouncements(an);
      setFee(String(st.marketplaceFeePercent ?? ''));
      setRules(st.listingRulesSummary ?? '');
      setRetention(String(st.auditLogRetentionDays ?? ''));
    } catch (e: any) {
      setError(e?.response?.data?.message || e?.message || 'Failed to load admin data');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  async function onReviewProject(projectId: string, status: 'approved' | 'rejected') {
    try {
      await reviewProject(projectId, status);
      await loadAll();
    } catch (e: any) {
      setError(e?.response?.data?.message || 'Review action failed');
    }
  }

  async function onPatchUser(userId: string, patch: { role?: string; suspended?: boolean }) {
    try {
      await patchAdminUser(userId, patch as any);
      await loadAll();
    } catch (e: any) {
      setError(e?.response?.data?.message || 'User update failed');
    }
  }

  async function onSaveSettings(e: FormEvent) {
    e.preventDefault();
    setSettingsMsg('');
    try {
      const updated = await putAdminSettings({
        marketplaceFeePercent: Number(fee),
        listingRulesSummary: rules,
        auditLogRetentionDays: Number(retention)
      });
      setSettings(updated);
      setSettingsMsg('Settings saved.');
    } catch (e: any) {
      setSettingsMsg(e?.response?.data?.message || 'Save failed');
    }
  }

  async function onSendAnnouncement(e: FormEvent) {
    e.preventDefault();
    setAnnounceMsg('');
    try {
      await postAdminAnnouncement({ title: announceTitle, body: announceBody, audience: announceAudience });
      setAnnounceTitle('');
      setAnnounceBody('');
      const list = await fetchAdminAnnouncements();
      setAnnouncements(list);
      setAnnounceMsg('Announcement queued for delivery (demo: stored server-side for this session).');
    } catch (e: any) {
      setAnnounceMsg(e?.response?.data?.message || 'Send failed');
    }
  }

  const pendingProjects = projects.filter((p) => p.status === 'pending');
  const approvedProjects = projects.filter((p) => p.status === 'approved');
  const volume = stats?.transactions?.totalVolume ?? 0;
  const txCount = stats?.transactions?.transactionCount ?? 0;

  return (
    <div className="flex flex-col gap-6 lg:flex-row">
      <aside className="lg:w-72 shrink-0 space-y-2">
        <div className="metric-card flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-blue-300">
            <Shield className="h-5 w-5" />
            <span className="font-semibold">Admin console</span>
          </div>
          <button
            type="button"
            onClick={() => loadAll()}
            className="rounded-lg border border-white/15 p-2 text-slate-300 hover:border-purple-400/50 hover:text-blue-300"
            title="Refresh data"
          >
            <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
          </button>
        </div>
        <nav className="metric-card flex max-h-[70vh] flex-col gap-1 overflow-y-auto p-2">
          {sections.map((s) => {
            const Icon = s.icon;
            const isActive = active === s.id;
            return (
              <button
                key={s.id}
                type="button"
                onClick={() => setActive(s.id)}
                className={`flex w-full items-start gap-2 rounded-xl px-3 py-2.5 text-left text-sm transition ${
                  isActive ? 'bg-blue-500/20 text-blue-200 ring-1 ring-purple-400/40' : 'text-slate-300 hover:bg-white/5'
                }`}
              >
                <Icon className="mt-0.5 h-4 w-4 shrink-0" />
                <span className="font-medium leading-snug">{s.label}</span>
              </button>
            );
          })}
        </nav>
      </aside>

      <div className="min-w-0 flex-1 space-y-4">
        <header className="metric-card">
          <h1 className="text-2xl font-bold text-white lg:text-3xl">{sections.find((x) => x.id === active)?.label}</h1>
          <p className="mt-2 text-slate-300">{sections.find((x) => x.id === active)?.description}</p>
        </header>

        {error && (
          <div className="rounded-xl border border-rose-500/40 bg-rose-950/40 px-4 py-3 text-sm text-rose-200">{error}</div>
        )}

        {loading && !stats ? (
          <div className="metric-card text-slate-400">Loading…</div>
        ) : (
          <>
            {active === 'users' && (
              <div className="metric-card overflow-x-auto">
                <h3 className="mb-3 font-semibold text-blue-200">Accounts</h3>
                <table className="w-full min-w-[640px] text-left text-sm">
                  <thead>
                    <tr className="border-b border-white/10 text-slate-400">
                      <th className="pb-2 pr-2">Name</th>
                      <th className="pb-2 pr-2">Email</th>
                      <th className="pb-2 pr-2">Role</th>
                      <th className="pb-2 pr-2">Wallet credits</th>
                      <th className="pb-2 pr-2">Suspended</th>
                      <th className="pb-2">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {users.map((u) => (
                      <tr key={u._id} className="border-b border-white/5">
                        <td className="py-2 pr-2">{u.name}</td>
                        <td className="py-2 pr-2 text-slate-400">{u.email}</td>
                        <td className="py-2 pr-2">
                          <select
                            className="rounded border border-white/20 bg-slate-900/80 px-2 py-1"
                            value={u.role}
                            onChange={(e) => onPatchUser(u._id, { role: e.target.value })}
                          >
                            <option value="company">company</option>
                            <option value="project-owner">project-owner</option>
                            <option value="admin">admin</option>
                          </select>
                        </td>
                        <td className="py-2 pr-2">{u.walletCredits ?? 0}</td>
                        <td className="py-2 pr-2">{u.suspended ? 'yes' : 'no'}</td>
                        <td className="py-2">
                          <button
                            type="button"
                            className="rounded border border-white/20 px-2 py-1 text-xs hover:bg-white/10"
                            onClick={() => onPatchUser(u._id, { suspended: !u.suspended })}
                          >
                            {u.suspended ? 'Unsuspend' : 'Suspend'}
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

            {active === 'projects' && (
              <div className="space-y-4">
                <div className="metric-card overflow-x-auto">
                  <h3 className="mb-3 font-semibold text-amber-200">Pending verification ({pendingProjects.length})</h3>
                  {pendingProjects.length === 0 ? (
                    <p className="text-slate-400">No projects awaiting review.</p>
                  ) : (
                    <table className="w-full min-w-[720px] text-left text-sm">
                      <thead>
                        <tr className="border-b border-white/10 text-slate-400">
                          <th className="pb-2 pr-2">Project</th>
                          <th className="pb-2 pr-2">Owner</th>
                          <th className="pb-2 pr-2">Category</th>
                          <th className="pb-2 pr-2">Credits</th>
                          <th className="pb-2">Actions</th>
                        </tr>
                      </thead>
                      <tbody>
                        {pendingProjects.map((p) => (
                          <tr key={p._id} className="border-b border-white/5">
                            <td className="py-2 pr-2 font-medium">{p.name}</td>
                            <td className="py-2 pr-2 text-slate-400">
                              {(p.owner as any)?.name} · {(p.owner as any)?.email}
                            </td>
                            <td className="py-2 pr-2">{p.category}</td>
                            <td className="py-2 pr-2">{p.creditsAvailable}</td>
                            <td className="py-2 flex flex-wrap gap-2">
                              <button
                                type="button"
                                className="rounded bg-blue-600 px-2 py-1 text-xs font-semibold text-white hover:bg-blue-500"
                                onClick={() => onReviewProject(p._id, 'approved')}
                              >
                                Approve
                              </button>
                              <button
                                type="button"
                                className="rounded bg-rose-600/90 px-2 py-1 text-xs font-semibold text-white hover:bg-rose-500"
                                onClick={() => onReviewProject(p._id, 'rejected')}
                              >
                                Reject
                              </button>
                              <Link to={`/projects/${p._id}/edit`} className="text-xs text-blue-300 underline">
                                Open editor
                              </Link>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  )}
                </div>
                <div className="metric-card text-sm text-slate-400">
                  Supporting documents are attached on each project. Use <strong className="text-slate-200">Open editor</strong> to
                  review details and documents before approval.
                </div>
              </div>
            )}

            {active === 'credits' && (
              <div className="metric-card overflow-x-auto">
                <h3 className="mb-3 font-semibold text-blue-200">Approved listings & inventory</h3>
                <table className="w-full min-w-[640px] text-left text-sm">
                  <thead>
                    <tr className="border-b border-white/10 text-slate-400">
                      <th className="pb-2 pr-2">Project</th>
                      <th className="pb-2 pr-2">Status</th>
                      <th className="pb-2 pr-2">Credits available</th>
                      <th className="pb-2 pr-2">Price / credit</th>
                      <th className="pb-2">Owner</th>
                    </tr>
                  </thead>
                  <tbody>
                    {approvedProjects.map((p) => (
                      <tr key={p._id} className="border-b border-white/5">
                        <td className="py-2 pr-2">{p.name}</td>
                        <td className="py-2 pr-2 capitalize">{p.status}</td>
                        <td className="py-2 pr-2">{p.creditsAvailable}</td>
                        <td className="py-2 pr-2">${Number(p.pricePerCredit).toFixed(2)}</td>
                        <td className="py-2 text-slate-400">{(p.owner as any)?.email}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

            {active === 'marketplace' && (
              <div className="space-y-4">
                <div className="grid gap-3 sm:grid-cols-3">
                  <div className="metric-card">
                    <p className="text-xs uppercase tracking-wide text-slate-400">Completed trades</p>
                    <p className="mt-1 text-2xl font-bold text-blue-300">{txCount}</p>
                  </div>
                  <div className="metric-card">
                    <p className="text-xs uppercase tracking-wide text-slate-400">Notional volume</p>
                    <p className="mt-1 text-2xl font-bold text-blue-300">${volume.toLocaleString()}</p>
                  </div>
                  <div className="metric-card">
                    <p className="text-xs uppercase tracking-wide text-slate-400">Fraud flags (heuristic)</p>
                    <p className="mt-1 text-2xl font-bold text-amber-300">{fraud?.flaggedCount ?? 0}</p>
                  </div>
                </div>
                <div className="metric-card text-sm text-slate-300">
                  Large credit or dollar amounts are highlighted in <strong className="text-white">Transaction management</strong>{' '}
                  under the fraud report. Tune thresholds in production AI services.
                </div>
              </div>
            )}

            {active === 'transactions' && (
              <div className="space-y-4">
                <div className="metric-card">
                  <h3 className="mb-2 font-semibold text-rose-200">Heuristic fraud queue</h3>
                  <p className="text-sm text-slate-400">Flagged: {fraud?.flaggedCount ?? 0}</p>
                  <ul className="mt-2 max-h-40 overflow-y-auto text-xs text-slate-300">
                    {(fraud?.suspicious || []).map((tx: any) => (
                      <li key={tx._id} className="border-b border-white/5 py-1">
                        ${tx.totalAmount} · {tx.credits} credits · {tx.txHash?.slice(0, 12)}…
                      </li>
                    ))}
                  </ul>
                </div>
                <div className="metric-card overflow-x-auto">
                  <h3 className="mb-3 font-semibold text-blue-200">Recent transactions</h3>
                  <table className="w-full min-w-[800px] text-left text-sm">
                    <thead>
                      <tr className="border-b border-white/10 text-slate-400">
                        <th className="pb-2 pr-2">When</th>
                        <th className="pb-2 pr-2">Buyer</th>
                        <th className="pb-2 pr-2">Seller</th>
                        <th className="pb-2 pr-2">Project</th>
                        <th className="pb-2 pr-2">Credits</th>
                        <th className="pb-2 pr-2">Total</th>
                        <th className="pb-2">Tx hash</th>
                      </tr>
                    </thead>
                    <tbody>
                      {transactions.map((tx) => (
                        <tr key={tx._id} className="border-b border-white/5">
                          <td className="py-2 pr-2 text-slate-400">{tx.createdAt ? new Date(tx.createdAt).toLocaleString() : '—'}</td>
                          <td className="py-2 pr-2">{(tx.buyer as any)?.name}</td>
                          <td className="py-2 pr-2">{(tx.seller as any)?.name}</td>
                          <td className="py-2 pr-2">{(tx.project as any)?.name}</td>
                          <td className="py-2 pr-2">{tx.credits}</td>
                          <td className="py-2 pr-2">${tx.totalAmount}</td>
                          <td className="py-2 font-mono text-xs text-slate-500">{tx.txHash}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {active === 'analytics' && stats && (
              <div className="space-y-4">
                <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                  <div className="metric-card">
                    <p className="text-xs text-slate-400">Users</p>
                    <p className="text-2xl font-bold">{stats.userTotal}</p>
                  </div>
                  <div className="metric-card">
                    <p className="text-xs text-slate-400">Projects</p>
                    <p className="text-2xl font-bold">{stats.projectTotal}</p>
                  </div>
                  <div className="metric-card">
                    <p className="text-xs text-slate-400">Credits in wallets</p>
                    <p className="text-2xl font-bold">{stats.totalWalletCredits}</p>
                  </div>
                  <div className="metric-card">
                    <p className="text-xs text-slate-400">Credits traded</p>
                    <p className="text-2xl font-bold">{stats.transactions?.creditsTraded ?? 0}</p>
                  </div>
                </div>
                <div className="metric-card grid gap-4 sm:grid-cols-2">
                  <div>
                    <h4 className="font-semibold text-blue-200">Users by role</h4>
                    <ul className="mt-2 text-sm text-slate-300">
                      {(stats.usersByRole || []).map((r: any) => (
                        <li key={r._id}>
                          {r._id}: <strong>{r.count}</strong>
                        </li>
                      ))}
                    </ul>
                  </div>
                  <div>
                    <h4 className="font-semibold text-blue-200">Projects by status</h4>
                    <ul className="mt-2 text-sm text-slate-300">
                      {(stats.projectsByStatus || []).map((r: any) => (
                        <li key={r._id}>
                          {r._id}: <strong>{r.count}</strong>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
                <div className="metric-card flex flex-wrap items-center gap-4">
                  <LayoutDashboard className="h-8 w-8 text-blue-400" />
                  <div>
                    <p className="font-medium">Operational dashboards & ESG exports</p>
                    <p className="text-sm text-slate-400">Open role dashboards or download ESG packs for reporting cycles.</p>
                  </div>
                  <Link
                    to="/dashboard"
                    className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-500"
                  >
                    Dashboard
                  </Link>
                  <Link
                    to="/esg-reports"
                    className="rounded-lg border border-purple-500/50 px-4 py-2 text-sm font-semibold text-purple-300 hover:bg-purple-500/10"
                  >
                    ESG reports
                  </Link>
                </div>
              </div>
            )}

            {active === 'notifications' && (
              <div className="space-y-4">
                <form className="metric-card grid gap-3" onSubmit={onSendAnnouncement}>
                  <h3 className="font-semibold text-blue-200">Compose announcement</h3>
                  <input
                    className="rounded-lg border border-white/20 bg-slate-900/60 p-3"
                    placeholder="Title"
                    value={announceTitle}
                    onChange={(e) => setAnnounceTitle(e.target.value)}
                    required
                  />
                  <textarea
                    className="rounded-lg border border-white/20 bg-slate-900/60 p-3"
                    placeholder="Message body"
                    rows={4}
                    value={announceBody}
                    onChange={(e) => setAnnounceBody(e.target.value)}
                    required
                  />
                  <select
                    className="rounded-lg border border-white/20 bg-slate-900/60 p-3"
                    value={announceAudience}
                    onChange={(e) => setAnnounceAudience(e.target.value)}
                  >
                    <option value="all">All users</option>
                    <option value="companies">Companies only</option>
                    <option value="project-owners">Project owners only</option>
                  </select>
                  <button type="submit" className="rounded-lg bg-blue-600 py-2 font-semibold text-white hover:bg-blue-500">
                    Queue announcement
                  </button>
                  {announceMsg && <p className="text-sm text-blue-300">{announceMsg}</p>}
                </form>
                <div className="metric-card">
                  <h3 className="mb-2 font-semibold text-slate-200">Recent announcements (this session)</h3>
                  <ul className="space-y-3 text-sm">
                    {announcements.length === 0 ? (
                      <li className="text-slate-500">None yet.</li>
                    ) : (
                      announcements.map((a) => (
                        <li key={a.id} className="border-b border-white/10 pb-2">
                          <p className="font-medium text-blue-200">{a.title}</p>
                          <p className="text-slate-400">{a.body}</p>
                          <p className="mt-1 text-xs text-slate-500">
                            {a.audience} · {a.createdAt}
                          </p>
                        </li>
                      ))
                    )}
                  </ul>
                </div>
              </div>
            )}

            {active === 'settings' && settings && (
              <form className="metric-card grid max-w-xl gap-4" onSubmit={onSaveSettings}>
                <h3 className="font-semibold text-blue-200">Platform configuration</h3>
                <label className="text-sm">
                  Marketplace fee (%)
                  <input
                    type="number"
                    min={0}
                    max={100}
                    step={0.1}
                    className="mt-1 w-full rounded-lg border border-white/20 bg-slate-900/60 p-3"
                    value={fee}
                    onChange={(e) => setFee(e.target.value)}
                  />
                </label>
                <label className="text-sm">
                  Listing & verification rules (summary)
                  <textarea
                    className="mt-1 w-full rounded-lg border border-white/20 bg-slate-900/60 p-3"
                    rows={4}
                    value={rules}
                    onChange={(e) => setRules(e.target.value)}
                  />
                </label>
                <label className="text-sm">
                  Audit log retention (days)
                  <input
                    type="number"
                    min={1}
                    className="mt-1 w-full rounded-lg border border-white/20 bg-slate-900/60 p-3"
                    value={retention}
                    onChange={(e) => setRetention(e.target.value)}
                  />
                </label>
                <p className="text-xs text-slate-500">
                  Settings are stored in memory on the API process for this demo; use a persistent config store in production.
                </p>
                <button type="submit" className="rounded-lg bg-blue-600 py-2 font-semibold text-white hover:bg-blue-500">
                  Save settings
                </button>
                {settingsMsg && <p className="text-sm text-blue-300">{settingsMsg}</p>}
              </form>
            )}
          </>
        )}
      </div>
    </div>
  );
}
