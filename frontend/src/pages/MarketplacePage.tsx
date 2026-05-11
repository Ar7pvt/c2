import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { fetchProjects } from '../services/api';

type Role = 'company' | 'project-owner' | 'admin' | null;

function ownerMatchesUser(project: any, userId: string | null) {
  if (!userId) return false;
  const oid = project.owner?._id ?? project.owner;
  return String(oid) === String(userId);
}

export function MarketplacePage() {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const [filter, setFilter] = useState('All');
  const [projects, setProjects] = useState<Array<any>>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [checkoutMsg, setCheckoutMsg] = useState('');
  const [quantities, setQuantities] = useState<Record<string, number>>({});

  const userId = localStorage.getItem('c6_userId');
  const role = (localStorage.getItem('c6_role') as Role) || null;
  const canPurchase = Boolean(userId && role && ['company', 'project-owner', 'admin'].includes(role));

  async function loadProjects() {
    setLoading(true);
    setError('');
    try {
      const params = filter === 'All' ? {} : { category: filter };
      const data = await fetchProjects(params);
      setProjects(data);
    } catch (err: any) {
      setError(err?.response?.data?.message || 'Unable to load projects');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadProjects();
  }, [filter]);

  useEffect(() => {
    if (searchParams.get('purchase') !== 'success') return;
    setCheckoutMsg('Payment completed. Credits are in your wallet — see Dashboard.');
    const next = new URLSearchParams(searchParams);
    next.delete('purchase');
    setSearchParams(next, { replace: true });
    loadProjects();
    // eslint-disable-next-line react-hooks/exhaustive-deps -- run once when returning from checkout with ?purchase=success
  }, []);

  const visible = useMemo(() => projects, [projects]);
  const ownedProjects = useMemo(
    () => visible.filter((project) => ownerMatchesUser(project, userId)),
    [visible, userId]
  );
  const otherProjects = useMemo(
    () => visible.filter((project) => !ownerMatchesUser(project, userId)),
    [visible, userId]
  );

  function projectKey(project: any): string {
    const raw = project._id ?? project.id;
    return raw != null ? String(raw) : '';
  }

  function clampQty(raw: number | undefined, max: number): number {
    const cap = Math.max(1, Math.floor(Number(max)) || 1);
    if (raw === undefined || Number.isNaN(raw)) return 1;
    return Math.min(Math.max(1, Math.floor(raw)), cap);
  }

  return (
    <div>
      <h2 className="mb-4 text-3xl font-bold">Carbon Credit Marketplace</h2>
      <div className="mb-6 flex flex-wrap gap-2">
        {['All', 'Renewable Energy', 'Reforestation', 'Waste Management', 'Carbon Capture', 'Agriculture'].map((category) => (
          <button key={category} onClick={() => setFilter(category)} className="rounded-lg border border-white/20 px-3 py-2 text-sm">
            {category}
          </button>
        ))}
      </div>

      {loading && <p className="text-slate-300">Loading projects...</p>}
      {error && <p className="text-rose-400">{error}</p>}
      {checkoutMsg && <p className="mb-4 rounded-lg border border-blue-500/30 bg-blue-950/40 px-4 py-3 text-sm text-blue-200">{checkoutMsg}</p>}
      {!loading && !error && role === 'project-owner' && ownedProjects.length === 0 && userId && (
        <p className="mb-4 text-slate-300">
          You have no registered projects yet.{' '}
          <Link to="/project-registration" className="text-blue-300 underline">
            Register a project
          </Link>{' '}
          and it will appear here under your listings.
        </p>
      )}

      {!loading && !error && role === 'company' && userId && (
        <p className="mb-4 rounded-xl border border-blue-500/20 bg-blue-950/20 px-4 py-3 text-slate-300">
          Browse <strong className="text-blue-200">approved</strong> listings below, set credits, then open{' '}
          <strong className="text-purple-200">Checkout</strong> to review and complete the demo payment. Credits appear in your wallet after payment.
        </p>
      )}

      {!loading && !error && !userId && (
        <p className="mb-4 text-slate-300">
          <Link to="/login" className="text-blue-300 underline">
            Log in
          </Link>{' '}
          as a company (or project owner) to purchase credits. Project owners can also{' '}
          <Link to="/project-registration" className="text-blue-300 underline">
            register listings
          </Link>
          .
        </p>
      )}

      {ownedProjects.length > 0 && (
        <div className="mb-6">
          <h3 className="mb-3 text-2xl font-semibold">Your registered projects</h3>
          <div className="grid gap-4 lg:grid-cols-3">
            {ownedProjects.map((project) => (
              <article key={project._id || project.id} className="metric-card border-blue-500/20">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h3 className="text-xl font-semibold">{project.name}</h3>
                    <p className="text-sm text-slate-300">
                      {project.location || 'Unknown'} • {project.category}
                    </p>
                  </div>
                  <Link
                    to={`/projects/${project._id}/edit`}
                    className="rounded-lg border border-white/20 bg-slate-900/70 px-3 py-2 text-xs text-blue-300 hover:bg-slate-800"
                  >
                    Edit
                  </Link>
                </div>
                <p className="mt-2 text-blue-300">${project.pricePerCredit ?? 0}/credit</p>
                <p>Available: {(project.creditsAvailable ?? 0).toLocaleString()}</p>
                <p>{project.description || 'No description provided.'}</p>
                <span
                  className={`mt-3 inline-block rounded px-2 py-1 text-xs ${
                    project.status === 'approved'
                      ? 'bg-blue-500/20 text-blue-300'
                      : project.status === 'rejected'
                        ? 'bg-rose-500/20 text-rose-300'
                        : 'bg-amber-500/20 text-amber-300'
                  }`}
                >
                  {project.status ? project.status.charAt(0).toUpperCase() + project.status.slice(1) : 'Pending'}
                </span>
              </article>
            ))}
          </div>
        </div>
      )}

      {otherProjects.length > 0 && (
        <div>
          <h3 className="mb-3 text-2xl font-semibold">
            {ownedProjects.length > 0 ? 'Other listings' : 'Available listings'}
          </h3>
          <div className="grid gap-4 lg:grid-cols-3">
            {otherProjects.map((project) => {
              const id = projectKey(project);
              const maxCredits = Math.max(0, Math.floor(Number(project.creditsAvailable ?? 0)));
              const approved = project.status === 'approved' && maxCredits > 0;
              const price = Number(project.pricePerCredit ?? 0);
              const q = clampQty(quantities[id], maxCredits);
              const lineTotal = approved ? (q * price).toFixed(2) : '0.00';

              return (
                <article key={id || project.name} className="metric-card flex flex-col">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <h3 className="text-xl font-semibold">{project.name}</h3>
                      <p className="text-sm text-slate-300">
                        {project.location || 'Unknown'} • {project.category}
                      </p>
                    </div>
                  </div>
                  <p className="mt-2 text-blue-300">${price.toFixed(2)}/credit</p>
                  <p>Available: {maxCredits.toLocaleString()}</p>
                  <p className="flex-1">{project.description || 'No description provided.'}</p>
                  <p className="mt-2 text-sm text-slate-400">Owner: {project.owner?.name || 'Unknown'}</p>
                  <span
                    className={`mt-3 inline-block rounded px-2 py-1 text-xs ${
                      project.status === 'approved'
                        ? 'bg-blue-500/20 text-blue-300'
                        : project.status === 'rejected'
                          ? 'bg-rose-500/20 text-rose-300'
                          : 'bg-amber-500/20 text-amber-300'
                    }`}
                  >
                    {project.status ? project.status.charAt(0).toUpperCase() + project.status.slice(1) : 'Pending'}
                  </span>

                  {approved && canPurchase && (
                    <div className="mt-4 space-y-3 border-t border-white/10 pt-4">
                      <label className="block text-xs text-slate-400">
                        Credits to buy
                        <input
                          type="number"
                          inputMode="numeric"
                          min={1}
                          max={maxCredits}
                          step={1}
                          className="mt-1 w-full rounded-lg border border-white/20 bg-slate-900/60 p-2 text-sm text-white"
                          value={quantities[id] === undefined ? '' : String(quantities[id])}
                          placeholder="1"
                          onChange={(e) => {
                            const raw = e.target.value;
                            if (raw === '') {
                              setQuantities((prev) => {
                                const next = { ...prev };
                                delete next[id];
                                return next;
                              });
                              return;
                            }
                            const n = parseInt(raw, 10);
                            if (Number.isNaN(n)) return;
                            setQuantities((prev) => ({ ...prev, [id]: Math.min(Math.max(1, n), maxCredits) }));
                          }}
                          onBlur={() => {
                            setQuantities((prev) => ({
                              ...prev,
                              [id]: clampQty(prev[id], maxCredits)
                            }));
                          }}
                        />
                      </label>
                      <p className="text-sm text-slate-300">
                        Subtotal: <strong className="text-blue-300">${lineTotal}</strong>
                      </p>
                      <button
                        type="button"
                        className="w-full rounded-lg bg-blue-600 py-2.5 text-sm font-semibold text-white hover:bg-blue-500"
                        onClick={() => {
                          const qty = clampQty(quantities[id], maxCredits);
                          navigate(`/checkout?projectId=${encodeURIComponent(id)}&credits=${qty}`);
                        }}
                      >
                        Buy credits — checkout
                      </button>
                    </div>
                  )}

                  {approved && !canPurchase && (
                    <p className="mt-4 border-t border-white/10 pt-4 text-sm text-slate-500">
                      Log in as a company or project owner to buy credits from this listing.
                    </p>
                  )}

                  {!approved && (
                    <p className="mt-4 border-t border-white/10 pt-4 text-sm text-slate-500">
                      {project.status !== 'approved' ? 'Awaiting approval before credits can be sold.' : 'Sold out for now.'}
                    </p>
                  )}
                </article>
              );
            })}
          </div>
        </div>
      )}

      {!loading && !error && visible.length === 0 && <p className="text-slate-300">No projects found.</p>}
    </div>
  );
}
