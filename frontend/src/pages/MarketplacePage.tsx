import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { fetchProjects } from '../services/api';

export function MarketplacePage() {
  const [filter, setFilter] = useState('All');
  const [projects, setProjects] = useState<Array<any>>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const userId = localStorage.getItem('carbonx_userId');

  useEffect(() => {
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

    loadProjects();
  }, [filter]);

  const visible = useMemo(() => projects, [projects]);
  const ownedProjects = useMemo(
    () => visible.filter((project) => project.owner?._id === userId || project.owner === userId),
    [visible, userId]
  );
  const otherProjects = useMemo(
    () => visible.filter((project) => !(project.owner?._id === userId || project.owner === userId)),
    [visible, userId]
  );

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
      {!loading && !error && ownedProjects.length === 0 && userId && (
        <p className="mb-4 text-slate-300">You currently have no registered projects to edit. Register a project and it will appear here.</p>
      )}
      {!loading && !error && !userId && (
        <p className="mb-4 text-slate-300">Login to edit projects you have registered.</p>
      )}
      {ownedProjects.length > 0 && (
        <div className="mb-6">
          <h3 className="mb-3 text-2xl font-semibold">Your Registered Projects</h3>
          <div className="grid gap-4 lg:grid-cols-3">
            {ownedProjects.map((project) => (
              <article key={project._id || project.id} className="metric-card border-emerald-500/20">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h3 className="text-xl font-semibold">{project.name}</h3>
                    <p className="text-sm text-slate-300">{project.location || 'Unknown'} • {project.category}</p>
                  </div>
                  <Link to={`/projects/${project._id}/edit`} className="rounded-lg border border-white/20 bg-slate-900/70 px-3 py-2 text-xs text-emerald-300 hover:bg-slate-800">
                    Edit
                  </Link>
                </div>
                <p className="mt-2 text-emerald-300">${project.pricePerCredit ?? 0}/credit</p>
                <p>Available: {(project.creditsAvailable ?? 0).toLocaleString()}</p>
                <p>{project.description || 'No description provided.'}</p>
                <span className={`mt-3 inline-block rounded px-2 py-1 text-xs ${project.status === 'approved' ? 'bg-emerald-500/20 text-emerald-300' : project.status === 'rejected' ? 'bg-rose-500/20 text-rose-300' : 'bg-amber-500/20 text-amber-300'}`}>
                  {project.status ? project.status.charAt(0).toUpperCase() + project.status.slice(1) : 'Pending'}
                </span>
              </article>
            ))}
          </div>
        </div>
      )}
      {!loading && !error && visible.length === 0 && <p className="text-slate-300">No projects found.</p>}
      {otherProjects.length > 0 && (
        <div className="grid gap-4 lg:grid-cols-3">
          {otherProjects.map((project) => {
            const ownedByMe = project.owner?._id === userId || project.owner === userId;
            return (
              <article key={project._id || project.id} className="metric-card">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h3 className="text-xl font-semibold">{project.name}</h3>
                    <p className="text-sm text-slate-300">{project.location || 'Unknown'} • {project.category}</p>
                  </div>
                  {ownedByMe && (
                    <Link to={`/projects/${project._id}/edit`} className="rounded-lg border border-white/20 bg-slate-900/70 px-3 py-2 text-xs text-emerald-300 hover:bg-slate-800">
                      Edit
                    </Link>
                  )}
                </div>
                <p className="mt-2 text-emerald-300">${project.pricePerCredit ?? 0}/credit</p>
                <p>Available: {(project.creditsAvailable ?? 0).toLocaleString()}</p>
                <p>{project.description || 'No description provided.'}</p>
                <p className="mt-2 text-sm text-slate-400">Owner: {project.owner?.name || 'Unknown'}</p>
                <span className={`mt-3 inline-block rounded px-2 py-1 text-xs ${project.status === 'approved' ? 'bg-emerald-500/20 text-emerald-300' : project.status === 'rejected' ? 'bg-rose-500/20 text-rose-300' : 'bg-amber-500/20 text-amber-300'}`}>
                  {project.status ? project.status.charAt(0).toUpperCase() + project.status.slice(1) : 'Pending'}
                </span>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
