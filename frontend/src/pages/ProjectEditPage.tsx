import { FormEvent, useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { X } from 'lucide-react';
import { fetchProject, updateProject, deleteProject } from '../services/api';

export function ProjectEditPage() {
  const { projectId } = useParams();
  const navigate = useNavigate();
  const [name, setName] = useState('');
  const [category, setCategory] = useState('Renewable Energy');
  const [description, setDescription] = useState('');
  const [location, setLocation] = useState('');
  const [creditsAvailable, setCreditsAvailable] = useState(0);
  const [pricePerCredit, setPricePerCredit] = useState(0);
  const [docFile, setDocFile] = useState<File | null>(null);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);

  useEffect(() => {
    if (!projectId) return;
    fetchProject(projectId)
      .then((project) => {
        setName(project.name || '');
        setCategory(project.category || 'Renewable Energy');
        setDescription(project.description || '');
        setLocation(project.location || '');
        setCreditsAvailable(project.creditsAvailable ?? 0);
        setPricePerCredit(project.pricePerCredit ?? 0);
      })
      .catch((err) => {
        console.error('Failed to load project', err);
        setError('Unable to load project details.');
      });
  }, [projectId]);

  async function onSubmit(event: FormEvent) {
    event.preventDefault();
    setMessage('');
    setError('');

    if (!projectId) {
      setError('No project selected.');
      return;
    }

    try {
      const formData = new FormData();
      formData.append('name', name);
      formData.append('category', category);
      formData.append('description', description);
      formData.append('location', location);
      formData.append('creditsAvailable', creditsAvailable.toString());
      formData.append('pricePerCredit', pricePerCredit.toString());
      if (docFile) {
        formData.append('verificationDocs', docFile);
      }

      await updateProject(projectId, formData);
      setMessage('Project updated successfully. Redirecting to marketplace...');
      setTimeout(() => navigate('/marketplace'), 1200);
    } catch (err: any) {
      const responseMessage = err?.response?.data?.message;
      const status = err?.response?.status;
      setError(
        responseMessage
          ? `Update failed: ${responseMessage}`
          : status
          ? `Update failed: HTTP ${status}`
          : 'Update failed. Please try again.'
      );
      console.error('Project update error', err);
    }
  }

  async function onDelete() {
    if (!projectId) {
      setError('No project selected.');
      return;
    }

    try {
      await deleteProject(projectId);
      setMessage('Project deleted successfully. Redirecting to marketplace...');
      setTimeout(() => navigate('/marketplace'), 1200);
    } catch (err: any) {
      const responseMessage = err?.response?.data?.message;
      const status = err?.response?.status;
      setError(
        responseMessage
          ? `Delete failed: ${responseMessage}`
          : status
          ? `Delete failed: HTTP ${status}`
          : 'Delete failed. Please try again.'
      );
      console.error('Project delete error', err);
    }
  }

  return (
    <div className="mx-auto max-w-3xl metric-card relative">
      <button
        type="button"
        onClick={() => navigate('/marketplace')}
        className="absolute right-4 top-4 rounded-full border border-white/10 bg-slate-900/80 p-2 text-slate-300 transition hover:bg-slate-800"
        aria-label="Cancel editing"
      >
        <X className="h-4 w-4" />
      </button>
      <h2 className="mb-4 text-3xl font-bold">Edit Project</h2>
      <form className="grid gap-4" onSubmit={onSubmit}>
        <input
          className="rounded-lg border border-white/20 bg-slate-900/60 p-3"
          placeholder="Project Name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          required
        />
        <select
          className="rounded-lg border border-white/20 bg-slate-900/60 p-3"
          value={category}
          onChange={(e) => setCategory(e.target.value)}
        >
          <option>Renewable Energy</option>
          <option>Reforestation</option>
          <option>Waste Management</option>
          <option>Carbon Capture</option>
          <option>Agriculture</option>
        </select>
        <textarea
          className="rounded-lg border border-white/20 bg-slate-900/60 p-3"
          rows={4}
          placeholder="Environmental impact details"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          required
        />
        <input
          value={location}
          onChange={(e) => setLocation(e.target.value)}
          className="rounded-lg border border-white/20 bg-slate-900/60 p-3"
          placeholder="Project location"
          required
        />
        <div className="grid gap-3 lg:grid-cols-2">
          <label className="block text-sm">
            Credits available (credits)
            <input
              type="number"
              min={0}
              value={creditsAvailable}
              onChange={(e) => setCreditsAvailable(Number(e.target.value))}
              className="mt-1 w-full rounded-lg border border-white/20 bg-slate-900/60 p-3"
              placeholder="Credits available"
              required
            />
          </label>
          <label className="block text-sm">
            Price per credit ($)
            <input
              type="number"
              min={0}
              step="0.01"
              value={pricePerCredit}
              onChange={(e) => setPricePerCredit(Number(e.target.value))}
              className="mt-1 w-full rounded-lg border border-white/20 bg-slate-900/60 p-3"
              placeholder="Price per credit"
              required
            />
          </label>
        </div>
        <input
          type="file"
          onChange={(e) => setDocFile(e.target.files?.[0] || null)}
          className="rounded-lg border border-white/20 bg-slate-900/60 p-3"
        />
        <button className="rounded-lg bg-blue-600 px-4 py-3 font-semibold text-white hover:bg-blue-500">Save Changes</button>
        <button
          type="button"
          onClick={() => setShowDeleteConfirm(true)}
          className="rounded-lg border border-rose-500 bg-rose-500/10 px-4 py-3 font-semibold text-rose-400 hover:bg-rose-500/20"
        >
          Delete Project
        </button>
      </form>

      {showDeleteConfirm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
          <div className="metric-card max-w-md p-6">
            <h3 className="mb-4 text-xl font-bold">Delete Project</h3>
            <p className="mb-6 text-slate-300">
              Are you sure you want to delete this project? This action cannot be undone.
            </p>
            <div className="flex gap-3">
              <button
                onClick={() => setShowDeleteConfirm(false)}
                className="flex-1 rounded-lg border border-white/20 px-4 py-2 hover:bg-white/10"
              >
                Cancel
              </button>
              <button
                onClick={onDelete}
                className="flex-1 rounded-lg bg-rose-500 px-4 py-2 font-semibold text-slate-900 hover:bg-rose-600"
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}

      {message && <p className="mt-3 text-sm text-blue-300">{message}</p>}
      {error && <p className="mt-3 text-sm text-rose-400">{error}</p>}
    </div>
  );
}
