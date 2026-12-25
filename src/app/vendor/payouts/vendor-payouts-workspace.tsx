'use client';

import { useCallback, useEffect, useState } from 'react';
import type { FormEvent } from 'react';
import SellerFinancialStatement from './seller-financial-statement';

type Bank = { name: string; code: string };
type Account = { bankName: string; accountName: string; accountNumberLast4: string; verifiedAt: string } | null;
type Summary = { currency: string; eligibleEarnings: number; paidOut: number; reserved: number; available: number; payoutAccount: Account; note: string };
type Eligibility = { holdHours: number; eligibleCount: number; eligibleAmount: number; availableToRequest: number; shipments: { vendorOrderId: string; orderId: string; amount: number; status: string }[]; note: string };
type History = { fromStatus: string | null; toStatus: string; note: string | null; createdAt: string };
type Payout = { id: string; amount: number; currency: string; status: string; bankName: string; accountName: string; accountNumberLast4: string; reviewNote?: string | null; externalReference?: string | null; transferReference?: string | null; transferStatus?: string | null; transferFailureReason?: string | null; paidAt?: string | null; createdAt: string; histories: History[] };

const money = (amount: number) => new Intl.NumberFormat('en-NG', { style: 'currency', currency: 'NGN', maximumFractionDigits: 2 }).format(Number(amount || 0));
const inputStyle = { width: '100%', minHeight: 46, padding: '10px 12px', border: '1px solid #d5dce6', borderRadius: 10, background: '#fff', color: '#172033', fontSize: 14 } as const;
const labelStyle = { display: 'grid', gap: 6, color: '#334155', fontSize: 13, fontWeight: 650 } as const;
const panelStyle = { border: '1px solid #e2e8f0', borderRadius: 14, padding: 16, background: '#fff', minWidth: 0 } as const;

export default function VendorPayoutsWorkspace() {
  const [summary, setSummary] = useState<Summary | null>(null);
  const [requests, setRequests] = useState<Payout[]>([]);
  const [eligibility, setEligibility] = useState<Eligibility | null>(null);
  const [banks, setBanks] = useState<Bank[]>([]);
  const [bankCode, setBankCode] = useState('');
  const [accountNumber, setAccountNumber] = useState('');
  const [amount, setAmount] = useState('');
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState('');
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [summaryResponse, requestsResponse, banksResponse, eligibilityResponse] = await Promise.all([
        fetch('/api/vendor/payouts', { cache: 'no-store' }),
        fetch('/api/vendor/payouts/requests', { cache: 'no-store' }),
        fetch('/api/vendor/payout-account', { cache: 'no-store' }),
        fetch('/api/vendor/payouts/eligibility', { cache: 'no-store' }),
      ]);
      const [summaryData, requestData, bankData, eligibilityData] = await Promise.all([
        summaryResponse.json(), requestsResponse.json(), banksResponse.json(), eligibilityResponse.json(),
      ]);
      if (!summaryResponse.ok) throw new Error(summaryData.message || 'Unable to load your payout balance.');
      if (!requestsResponse.ok) throw new Error(requestData.message || 'Unable to load your payout history.');
      setSummary(summaryData);
      if (eligibilityResponse.ok) setEligibility(eligibilityData); else setEligibility(null);
      setRequests(Array.isArray(requestData) ? requestData : []);
      if (banksResponse.ok) {
        const list = Array.isArray(bankData) ? bankData : [];
        setBanks(list);
        if (!bankCode && list.length) setBankCode(list[0].code);
      } else {
        setBanks([]);
      }
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Unable to load payout information.');
    } finally {
      setLoading(false);
    }
  }, [bankCode]);

  useEffect(() => { void load(); }, [load]);

  async function verifyAccount(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy('account');
    setError('');
    setMessage('');
    try {
      const response = await fetch('/api/vendor/payout-account', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ accountNumber, bankCode }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.message || 'Unable to verify this bank account.');
      setAccountNumber('');
      setMessage('Your payout bank account has been verified and saved.');
      await load();
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Unable to verify this bank account.');
    } finally {
      setBusy('');
    }
  }

  async function requestPayout(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy('payout');
    setError('');
    setMessage('');
    try {
      const response = await fetch('/api/vendor/payouts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ amount }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.message || 'Unable to submit payout request.');
      setAmount('');
      setMessage(data.message || 'Your payout request has been submitted.');
      await load();
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Unable to submit payout request.');
    } finally {
      setBusy('');
    }
  }

  return <section style={{ display: 'grid', gap: 16 }}>
    <SellerFinancialStatement />
    {error && <p className="vendor-message vendor-error" role="alert">{error}</p>}
    {message && <p className="vendor-message vendor-success" role="status">{message}</p>}
    {loading && !summary ? <div className="vendor-empty">Loading payout information…</div> : <>
      <section aria-label="Settlement balance" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(145px,1fr))', gap: 10 }}>
        {[
          ['Eligible earnings', summary?.eligibleEarnings ?? 0],
          ['Already settled', summary?.paidOut ?? 0],
          ['Reserved requests', summary?.reserved ?? 0],
          ['Available to request', summary?.available ?? 0],
        ].map(([label, value]) => <article key={String(label)} style={panelStyle}><span style={{ display: 'block', color: '#64748b', fontSize: 12, marginBottom: 8 }}>{label}</span><strong style={{ fontSize: 20, color: '#14213d' }}>{money(Number(value))}</strong></article>)}
      </section>

      <section style={{ ...panelStyle, display: 'grid', gap: 12 }}>
        <div><h2 style={{ margin: '0 0 5px', fontSize: 18, color: '#172033' }}>Eligible delivery breakdown</h2><p style={{ margin: 0, color: '#64748b', fontSize: 13 }}>Only qualifying shipments are listed. Current post-delivery hold: {eligibility?.holdHours ?? 48} hours.</p></div>
        {!eligibility || eligibility.shipments.length === 0 ? <p style={{ margin: 0, color: '#64748b', fontSize: 13 }}>No shipments currently qualify. Deliveries must be customer-confirmed, paid through an eligible method, free of active order issues, past the hold period, and have a posted seller credit.</p> : <div style={{ display: 'grid', gap: 8 }}>{eligibility.shipments.map(shipment => <div key={shipment.vendorOrderId} style={{ display: 'flex', justifyContent: 'space-between', gap: 12, flexWrap: 'wrap', borderTop: '1px solid #e2e8f0', paddingTop: 9 }}><span style={{ color: '#475569', fontSize: 13 }}>Order {shipment.orderId.slice(-10)}</span><strong style={{ color: '#14213d' }}>{money(shipment.amount)}</strong></div>)}</div>}
        <small style={{ color: '#64748b' }}>{eligibility?.note || 'Eligibility is recalculated when this page is refreshed.'}</small>
      </section>

      <section style={{ ...panelStyle, display: 'grid', gap: 12 }}>
        <div><h2 style={{ margin: '0 0 5px', fontSize: 18, color: '#172033' }}>Verified payout bank account</h2><p style={{ margin: 0, color: '#64748b', fontSize: 13 }}>Your full account number is used only for verification and is not stored by NexaMarket.</p></div>
        {summary?.payoutAccount ? <div style={{ borderRadius: 10, background: '#f8fafc', padding: 12, display: 'grid', gap: 4 }}>
          <strong>{summary.payoutAccount.accountName}</strong>
          <span>{summary.payoutAccount.bankName} · •••• {summary.payoutAccount.accountNumberLast4}</span>
          <small style={{ color: '#64748b' }}>Verified {new Date(summary.payoutAccount.verifiedAt).toLocaleDateString('en-NG')}</small>
        </div> : <p style={{ color: '#92400e', background: '#fffbeb', borderRadius: 9, padding: 11, margin: 0, fontSize: 13 }}>No payout account has been verified yet.</p>}
        <form onSubmit={verifyAccount} style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(190px,1fr))', gap: 12 }}>
          <label style={labelStyle}>Bank<select value={bankCode} onChange={e => setBankCode(e.target.value)} required style={inputStyle}><option value="">Select bank</option>{banks.map(bank => <option key={bank.code} value={bank.code}>{bank.name}</option>)}</select></label>
          <label style={labelStyle}>10-digit account number<input value={accountNumber} onChange={e => setAccountNumber(e.target.value.replace(/\D/g, '').slice(0, 10))} inputMode="numeric" autoComplete="off" maxLength={10} pattern="\d{10}" placeholder="Enter account number" required style={inputStyle} /></label>
          <div style={{ display: 'flex', alignItems: 'end' }}><button className="button" type="submit" disabled={busy === 'account' || banks.length === 0 || accountNumber.length !== 10} style={{ width: '100%', minHeight: 46 }}>{busy === 'account' ? 'Verifying…' : summary?.payoutAccount ? 'Update bank account' : 'Verify bank account'}</button></div>
        </form>
        {banks.length === 0 && <small style={{ color: '#92400e' }}>Bank verification is temporarily unavailable. A live Paystack account configuration is required to verify payout accounts.</small>}
      </section>

      <section style={{ ...panelStyle, display: 'grid', gap: 12 }}>
        <div><h2 style={{ margin: '0 0 5px', fontSize: 18, color: '#172033' }}>Request a settlement</h2><p style={{ margin: 0, color: '#64748b', fontSize: 13 }}>Requests are reviewed by marketplace administrators. Approval does not mean money has been sent.</p></div>
        <form onSubmit={requestPayout} style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(190px,1fr))', gap: 12 }}>
          <label style={labelStyle}>Amount (NGN)<input type="number" value={amount} onChange={e => setAmount(e.target.value)} min="0.01" max={summary?.available ?? 0} step="0.01" inputMode="decimal" placeholder="Enter amount" required style={inputStyle} /></label>
          <div style={{ display: 'flex', alignItems: 'end' }}><button className="button" type="submit" disabled={busy === 'payout' || !summary?.payoutAccount || Number(amount) <= 0 || Number(amount) > (summary?.available ?? 0)} style={{ width: '100%', minHeight: 46 }}>{busy === 'payout' ? 'Submitting…' : 'Request payout'}</button></div>
        </form>
        <p style={{ margin: 0, fontSize: 12, color: '#64748b' }}>{summary?.note || 'Eligible earnings are based on delivered and confirmed paid orders.'}</p>
      </section>

      <section style={{ ...panelStyle, display: 'grid', gap: 12 }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 10, flexWrap: 'wrap' }}><h2 style={{ margin: 0, fontSize: 18, color: '#172033' }}>Payout request history</h2><button type="button" className="secondary-button" onClick={() => void load()} disabled={loading}>Refresh</button></div>
        {requests.length === 0 ? <div className="vendor-empty"><h3>No payout requests yet</h3><p>Your submitted settlement requests and their review history will appear here.</p></div> : <div style={{ display: 'grid', gap: 10 }}>
          {requests.map(request => <article key={request.id} style={{ border: '1px solid #e2e8f0', borderRadius: 11, padding: 12, display: 'grid', gap: 8 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start', gap: 10, flexWrap: 'wrap' }}><div><strong style={{ color: '#172033' }}>{money(request.amount)}</strong><p style={{ margin: '4px 0 0', color: '#64748b', fontSize: 12 }}>{request.bankName} · •••• {request.accountNumberLast4} · {new Date(request.createdAt).toLocaleString('en-NG')}</p></div><span className="vendor-status">{request.status.replaceAll('_', ' ')}</span></div>
            {request.reviewNote && <p style={{ margin: 0, color: '#475569', fontSize: 13 }}>Admin note: {request.reviewNote}</p>}
            {request.externalReference && <p style={{ margin: 0, color: '#475569', fontSize: 13 }}>Settlement reference: {request.externalReference}</p>}
            {request.transferStatus && <p style={{ margin: 0, color: '#475569', fontSize: 13 }}>Paystack transfer: {request.transferStatus.replaceAll('_', ' ')}{request.transferReference ? ' · '+request.transferReference : ''}</p>}
            {request.transferFailureReason && <p style={{ margin: 0, color: '#92400e', fontSize: 13 }}>{request.transferFailureReason}</p>}
            {(request.histories || []).length > 0 && <details><summary style={{ cursor: 'pointer', color: '#334155', fontSize: 13 }}>View status history</summary><ol style={{ paddingLeft: 20, marginBottom: 0 }}>{request.histories.map((item, index) => <li key={index} style={{ padding: '5px 0', color: '#475569', fontSize: 12 }}><strong>{item.toStatus.replaceAll('_', ' ')}</strong> · {new Date(item.createdAt).toLocaleString('en-NG')}<div>{item.note}</div></li>)}</ol></details>}
          </article>)}
        </div>}
      </section>
    </>}
  </section>;
}
