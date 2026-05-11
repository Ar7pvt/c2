import { useState } from 'react';
import { downloadEsgReport } from '../services/api';

export function ESGReportsPage() {
  const [downloading, setDownloading] = useState(false);
  const [message, setMessage] = useState('');

  async function handleDownload() {
    try {
      setDownloading(true);
      const role = localStorage.getItem('c6_role') || 'company';
      const blob = await downloadEsgReport(role);
      const url = URL.createObjectURL(blob);
      const anchor = document.createElement('a');
      anchor.href = url;
      anchor.download = 'c6-esg-report.pdf';
      anchor.click();
      URL.revokeObjectURL(url);
      setMessage('ESG report downloaded.');
    } catch (error) {
      setMessage('Login required before exporting PDF report.');
    } finally {
      setDownloading(false);
    }
  }

  return (
    <div className="space-y-4">
      <h2 className="text-3xl font-bold">AI-Powered ESG Reports</h2>
      <div className="metric-card">
        <p>Generate enterprise ESG report with emission trends, reduction plans, project allocation, and disclosure-ready metrics.</p>
        <button
          onClick={handleDownload}
          disabled={downloading}
          className="mt-4 rounded-lg bg-blue-600 px-4 py-3 font-semibold text-white hover:bg-blue-500 disabled:opacity-60"
        >
          {downloading ? 'Generating PDF...' : 'Generate ESG Report (PDF)'}
        </button>
        {message && <p className="mt-2 text-sm text-slate-300">{message}</p>}
      </div>
      <div className="metric-card">
        <h3 className="text-xl font-semibold">Blockchain-Inspired Transparency</h3>
        <p className="mt-2 text-slate-300">Immutable transaction timeline, certificate ownership history, and public verification logs for each carbon credit batch.</p>
      </div>
    </div>
  );
}
