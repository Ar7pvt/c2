import { FormEvent, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { X } from 'lucide-react';
import { createProject } from '../services/api';

export function ProjectRegistrationPage() {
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
  const [createdProjectId, setCreatedProjectId] = useState('');

  async function onSubmit(event: FormEvent) {
    event.preventDefault();
    setMessage('');
    setError('');

    if (!localStorage.getItem('c6_token')) {
      setError('You must log in before submitting a project.');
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

      const project = await createProject(formData);
      setCreatedProjectId(project._id || project.id || '');
      setMessage('Project submitted successfully. Redirecting to marketplace...');
      setTimeout(() => navigate('/marketplace'), 1200);
    } catch (err: any) {
      const responseMessage = err?.response?.data?.message;
      const status = err?.response?.status;
      setError(
        responseMessage
          ? `Failed to submit project: ${responseMessage}`
          : status
          ? `Failed to submit project: HTTP ${status}`
          : 'Failed to submit project. Please check your connection.'
      );
      console.error('Project registration error', err);
    }
  }

  return (
    <div className="mx-auto max-w-3xl metric-card relative">
      <button
        type="button"
        onClick={() => navigate('/marketplace')}
        className="absolute right-4 top-4 rounded-full border border-white/10 bg-slate-900/80 p-2 text-slate-300 transition hover:bg-slate-800"
        aria-label="Cancel registration"
      >
        <X className="h-4 w-4" />
      </button>
      <h2 className="mb-4 text-3xl font-bold">Register Carbon Reduction Project</h2>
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
        <button className="rounded-lg bg-blue-600 px-4 py-3 font-semibold text-white hover:bg-blue-500">Submit for Verification</button>
      </form>
      {message && <p className="mt-3 text-sm text-blue-300">{message}</p>}
      {createdProjectId && (
        <p className="mt-3 text-sm text-slate-300">
          Your project is registered. <Link to={`/projects/${createdProjectId}/edit`} className="text-blue-300 underline">Edit it now</Link> or manage it in the marketplace.
        </p>
      )}
      {error && <p className="mt-3 text-sm text-rose-400">{error}</p>}
    </div>
  );
}
