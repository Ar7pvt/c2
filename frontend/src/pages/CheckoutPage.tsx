import { FormEvent, useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { ArrowLeft, CreditCard, Lock } from 'lucide-react';
import { buyCredits, fetchProject } from '../services/api';

function clampQty(raw: number, max: number): number {
  const cap = Math.max(1, Math.floor(Number(max)) || 1);
  if (Number.isNaN(raw)) return 1;
  return Math.min(Math.max(1, Math.floor(raw)), cap);
}

export function CheckoutPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const projectId = searchParams.get('projectId') || '';
  const initialCredits = Math.max(1, parseInt(searchParams.get('credits') || '1', 10) || 1);

  const [project, setProject] = useState<any>(null);
  const [loadError, setLoadError] = useState('');
  const [credits, setCredits] = useState(initialCredits);
  const [cardName, setCardName] = useState('');
  const [cardNumber, setCardNumber] = useState('');
  const [cardExpiry, setCardExpiry] = useState('');
  const [cardCvc, setCardCvc] = useState('');
  const [agree, setAgree] = useState(false);
  const [step, setStep] = useState<'review' | 'payment' | 'processing'>('review');
  const [payError, setPayError] = useState('');

  const maxCredits = useMemo(
    () => Math.max(0, Math.floor(Number(project?.creditsAvailable ?? 0))),
    [project]
  );

  useEffect(() => {
    if (!projectId.trim()) return;
    let cancelled = false;
    (async () => {
      try {
        const data = await fetchProject(projectId);
        if (cancelled) return;
        setProject(data);
        setCredits((c) => clampQty(c, Math.max(1, Math.floor(Number(data.creditsAvailable ?? 0)) || 1)));
      } catch (e: any) {
        if (!cancelled) setLoadError(e?.response?.data?.message || 'Could not load this listing.');
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [projectId]);

  const approved = project?.status === 'approved' && maxCredits > 0;
  const price = Number(project?.pricePerCredit ?? 0);
  const qty = approved ? clampQty(credits, maxCredits) : 0;
  const total = qty * price;

  function goPayment(e: FormEvent) {
    e.preventDefault();
    setPayError('');
    if (!approved) {
      setPayError('This listing cannot be purchased.');
      return;
    }
    setStep('payment');
  }

  async function completePayment(e: FormEvent) {
    e.preventDefault();
    setPayError('');
    if (!agree) {
      setPayError('Please confirm you understand this is a simulated payment in the demo environment.');
      return;
    }
    const digits = cardNumber.replace(/\s/g, '');
    if (digits.length < 12 || digits.length > 19 || !/^\d+$/.test(digits)) {
      setPayError('Enter a valid card number (digits only, 12–19 characters).');
      return;
    }
    if (!cardName.trim()) {
      setPayError('Enter the name on card.');
      return;
    }
    if (!/^\d{2}\/\d{2}$/.test(cardExpiry.trim())) {
      setPayError('Enter expiry as MM/YY.');
      return;
    }
    if (!/^\d{3,4}$/.test(cardCvc.trim())) {
      setPayError('Enter a valid CVC (3 or 4 digits).');
      return;
    }

    setStep('processing');
    try {
      await new Promise((r) => setTimeout(r, 900));
      await buyCredits(projectId, qty);
      navigate('/marketplace?purchase=success');
    } catch (err: any) {
      setStep('payment');
      setPayError(err?.response?.data?.message || 'Payment failed. Try again or use fewer credits.');
    }
  }

  if (!projectId.trim()) {
    return (
      <div className="mx-auto max-w-lg metric-card">
        <p className="text-slate-300">Missing project. Return to the marketplace and choose a listing.</p>
        <Link to="/marketplace" className="mt-4 inline-block text-blue-300 underline">
          Back to marketplace
        </Link>
      </div>
    );
  }

  if (loadError && !project) {
    return (
      <div className="mx-auto max-w-lg metric-card">
        <p className="text-rose-300">{loadError}</p>
        <Link to="/marketplace" className="mt-4 inline-block text-blue-300 underline">
          Back to marketplace
        </Link>
      </div>
    );
  }

  if (!project) {
    return (
      <div className="mx-auto max-w-lg metric-card">
        <p className="text-slate-400">Loading checkout…</p>
      </div>
    );
  }

  if (!approved) {
    return (
      <div className="mx-auto max-w-lg metric-card space-y-4">
        <h1 className="text-2xl font-bold">Checkout unavailable</h1>
        <p className="text-slate-300">
          This project is not approved for sale or has no credits in stock. Choose another listing on the marketplace.
        </p>
        <Link to="/marketplace" className="inline-flex items-center gap-2 text-blue-300 hover:underline">
          <ArrowLeft className="h-4 w-4" />
          Marketplace
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div className="flex items-center gap-4">
        <Link
          to="/marketplace"
          className="inline-flex items-center gap-2 rounded-lg border border-white/15 px-3 py-2 text-sm text-slate-300 hover:border-blue-400/40 hover:text-blue-300"
        >
          <ArrowLeft className="h-4 w-4" />
          Marketplace
        </Link>
        <div className="flex gap-2 text-xs text-slate-500">
          <span className={step === 'review' ? 'text-blue-300' : ''}>1. Review</span>
          <span>→</span>
          <span className={step === 'payment' || step === 'processing' ? 'text-purple-300' : ''}>2. Payment</span>
        </div>
      </div>

      <div className="metric-card">
        <h1 className="text-2xl font-bold">Checkout</h1>
        <p className="mt-1 text-sm text-slate-400">{project.name}</p>
        <p className="mt-2 text-slate-300">
          {project.location || '—'} · {project.category}
        </p>
        <p className="mt-2 text-sm text-slate-400">Seller: {project.owner?.name || 'Unknown'}</p>
      </div>

      {step === 'review' && (
        <form className="metric-card space-y-4" onSubmit={goPayment}>
          <h2 className="flex items-center gap-2 text-lg font-semibold">
            <Lock className="h-5 w-5 text-blue-400" />
            Order summary
          </h2>
          <label className="block text-sm text-slate-400">
            Credits
            <input
              type="number"
              min={1}
              max={maxCredits}
              step={1}
              className="mt-1 w-full rounded-lg border border-white/20 bg-slate-900/60 p-3 text-white"
              value={credits}
              onChange={(e) => setCredits(clampQty(parseInt(e.target.value, 10) || 1, maxCredits))}
            />
          </label>
          <div className="rounded-xl border border-white/10 bg-slate-900/40 p-4 text-sm">
            <div className="flex justify-between py-1">
              <span className="text-slate-400">Price per credit</span>
              <span>${price.toFixed(2)}</span>
            </div>
            <div className="flex justify-between py-1">
              <span className="text-slate-400">Quantity</span>
              <span>{qty}</span>
            </div>
            <div className="mt-2 flex justify-between border-t border-white/10 pt-2 font-semibold text-blue-300">
              <span>Total</span>
              <span>${total.toFixed(2)}</span>
            </div>
          </div>
          <button type="submit" className="w-full rounded-lg bg-blue-600 py-3 font-semibold text-white hover:bg-blue-500">
            Continue to payment
          </button>
        </form>
      )}

      {(step === 'payment' || step === 'processing') && (
        <form className="metric-card space-y-4" onSubmit={completePayment}>
          <h2 className="flex items-center gap-2 text-lg font-semibold">
            <CreditCard className="h-5 w-5 text-purple-400" />
            Payment
          </h2>
          <p className="text-sm text-slate-400">
            Demo only — no real charge. Use test-style values (e.g. card <code className="text-blue-200">4242424242424242</code>, any
            future MM/YY, CVC <code className="text-purple-200">123</code>).
          </p>
          <div className="rounded-xl border border-white/10 bg-slate-900/40 p-4 text-sm">
            <div className="flex justify-between">
              <span className="text-slate-400">Due today</span>
              <span className="text-lg font-bold text-blue-300">${total.toFixed(2)}</span>
            </div>
            <p className="mt-1 text-xs text-slate-500">
              {qty} credit(s) · {project.name}
            </p>
          </div>
          <input
            className="w-full rounded-lg border border-white/20 bg-slate-900/60 p-3"
            placeholder="Name on card"
            value={cardName}
            onChange={(e) => setCardName(e.target.value)}
            autoComplete="cc-name"
          />
          <input
            className="w-full rounded-lg border border-white/20 bg-slate-900/60 p-3 font-mono"
            placeholder="Card number"
            value={cardNumber}
            onChange={(e) => setCardNumber(e.target.value)}
            inputMode="numeric"
            autoComplete="cc-number"
          />
          <div className="grid grid-cols-2 gap-3">
            <input
              className="rounded-lg border border-white/20 bg-slate-900/60 p-3 font-mono"
              placeholder="MM/YY"
              value={cardExpiry}
              onChange={(e) => setCardExpiry(e.target.value)}
              autoComplete="cc-exp"
            />
            <input
              className="rounded-lg border border-white/20 bg-slate-900/60 p-3 font-mono"
              placeholder="CVC"
              value={cardCvc}
              onChange={(e) => setCardCvc(e.target.value)}
              inputMode="numeric"
              autoComplete="cc-csc"
            />
          </div>
          <label className="flex cursor-pointer items-start gap-2 text-sm text-slate-300">
            <input type="checkbox" className="mt-1" checked={agree} onChange={(e) => setAgree(e.target.checked)} />
            <span>I understand this is a simulated payment for the C6 demo; no real funds will be transferred.</span>
          </label>
          {payError && <p className="text-sm text-rose-400">{payError}</p>}
          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              disabled={step === 'processing'}
              onClick={() => {
                setStep('review');
                setPayError('');
              }}
              className="rounded-lg border border-white/20 px-4 py-3 text-sm hover:bg-white/5 disabled:opacity-50"
            >
              Back
            </button>
            <button
              type="submit"
              disabled={step === 'processing'}
              className="flex-1 rounded-lg bg-blue-600 py-3 font-semibold text-white hover:bg-blue-500 disabled:opacity-60"
            >
              {step === 'processing' ? 'Processing…' : `Pay $${total.toFixed(2)}`}
            </button>
          </div>
        </form>
      )}
    </div>
  );
}
