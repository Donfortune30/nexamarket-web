'use client';

import { useCallback, useEffect, useState } from 'react';

type Vendor = {
  id: string; name: string; slug: string; businessType: string; businessAddress: string;
  contactPhone: string; contactEmail: string; status: string; reviewNote?: string | null;
  createdAt: string;
  statusHistory?: { id: string; fromStatus: string | null; toStatus: string; note?: string | null; changedById: string; createdAt: string }[];
  owner: { email: string; firstName: string; lastName: string; phone?: string | null };
};

export default function AdminVendorApplications() {
  const [items, setItems] = useState<Vendor[]>([]);
  const [status, setStatus] = useState('PENDING');
  const [search, setSearch] = useState('');
  const [notes, setNotes] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState('');
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');

  const load = useCallback(async () => {
    setLoading(true); setError('');
    try {
      const response = await fetch(`/api/admin/vendors?status=${status}`, { cache: 'no-store' });
      const data = await response.json();
      if (!response.ok) throw new Error(data.message || 'Unable to load vendor applications.');
      setItems(data.items ?? []);
    } catch (err) { setError(err instanceof Error ? err.message : 'Unable to load applications.'); }
    finally { setLoading(false); }
  }, [status]);

  useEffect(() => { void load(); }, [load]);

  async function manageStatus(vendor: Vendor, nextStatus: 'APPROVED' | 'SUSPENDED') {
    setBusy(vendor.id); setError(''); setMessage('');
    try {
      const response = await fetch(`/api/admin/vendors/${vendor.id}/status`, {
        method: 'PATCH', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: nextStatus, reviewNote: notes[vendor.id] || undefined }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.message || 'Unable to update vendor status.');
      setMessage(nextStatus === 'SUSPENDED' ? `${vendor.name} has been suspended.` : `${vendor.name} has been reinstated.`);
      await load();
    } catch (err) { setError(err instanceof Error ? err.message : 'Unable to update vendor status.'); }
    finally { setBusy(''); }
  }

  async function review(vendor: Vendor, decision: 'APPROVED' | 'REJECTED') {
    setBusy(vendor.id); setError(''); setMessage('');
    try {
      const response = await fetch(`/api/admin/vendors/${vendor.id}`, {
        method: 'PATCH', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: decision, reviewNote: notes[vendor.id] || undefined }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.message || 'Unable to update this application.');
      setMessage(decision === 'APPROVED' ? `${vendor.name} has been approved.` : `${vendor.name} has been rejected.`);
      await load();
    } catch (err) { setError(err instanceof Error ? err.message : 'Unable to review application.'); }
    finally { setBusy(''); }
  }

  const filtered = items.filter(item => {
    const term = search.trim().toLowerCase();
    return !term || [item.name, item.contactEmail, item.owner.email, item.owner.firstName, item.owner.lastName].some(value => value?.toLowerCase().includes(term));
  });

  return <section className="admin-workspace">
    <div className="admin-workspace-heading"><div><h2>Seller review queue</h2><p>Verify business details before activating vendor access.</p></div><span>{filtered.length} shown</span></div>
    <div className="admin-filters">
      <label>Application status<select value={status} onChange={e => setStatus(e.target.value)}><option value="PENDING">Pending review</option><option value="APPROVED">Approved</option><option value="REJECTED">Rejected</option><option value="SUSPENDED">Suspended</option></select></label>
      <label className="admin-search">Search<input value={search} onChange={e => setSearch(e.target.value)} placeholder="Store, owner or email" /></label>
    </div>
    {error && <p className="admin-alert admin-alert-error" role="alert">{error}</p>}
    {message && <p className="admin-alert admin-alert-success" role="status">{message}</p>}
    {loading ? <div className="admin-empty">Loading applications…</div> : filtered.length === 0 ? <div className="admin-empty"><h3>No applications found</h3><p>There are no applications matching this filter.</p></div> : (
      <div className="admin-vendor-list">
        {filtered.map(vendor => <article className="admin-vendor-card" key={vendor.id}>
          <div className="admin-vendor-card-top"><div><h3>{vendor.name}</h3><p>{vendor.businessType} · Submitted {new Date(vendor.createdAt).toLocaleDateString('en-NG')}</p></div><span className={`vendor-status vendor-status-${vendor.status.toLowerCase()}`}>{vendor.status}</span></div>
          <div className="admin-vendor-details">
            <div><span>Account owner</span><strong>{vendor.owner.firstName} {vendor.owner.lastName}</strong></div>
            <div><span>Owner email</span><strong>{vendor.owner.email}</strong></div>
            <div><span>Business email</span><strong>{vendor.contactEmail}</strong></div>
            <div><span>Phone</span><strong>{vendor.contactPhone}</strong></div>
            <div className="wide"><span>Business address</span><strong>{vendor.businessAddress}</strong></div>
          </div>
          {vendor.status === 'PENDING' && <div className="admin-review-actions">
            <label>Review note / reason (optional)<textarea rows={2} value={notes[vendor.id] ?? ''} onChange={e => setNotes(current => ({ ...current, [vendor.id]: e.target.value }))} placeholder="Add a reason or instructions for the applicant" /></label>
            <div><button type="button" disabled={busy === vendor.id} onClick={() => review(vendor, 'APPROVED')}>{busy === vendor.id ? 'Saving…' : 'Approve vendor'}</button><button type="button" className="admin-reject" disabled={busy === vendor.id} onClick={() => review(vendor, 'REJECTED')}>Reject application</button></div>
          </div>}
          {vendor.status === 'APPROVED' && <div className="admin-review-actions">
            <label>Suspension reason (optional)<textarea rows={2} value={notes[vendor.id] ?? ''} onChange={e => setNotes(current => ({ ...current, [vendor.id]: e.target.value }))} placeholder="Explain why seller access should be paused" /></label>
            <div><button type="button" className="admin-reject" disabled={busy === vendor.id} onClick={() => manageStatus(vendor, 'SUSPENDED')}>{busy === vendor.id ? 'Saving…' : 'Suspend vendor'}</button></div>
          </div>}
          {vendor.status === 'SUSPENDED' && <div className="admin-review-actions">
            <label>Reinstatement note (optional)<textarea rows={2} value={notes[vendor.id] ?? ''} onChange={e => setNotes(current => ({ ...current, [vendor.id]: e.target.value }))} placeholder="Add a note about restoring seller access" /></label>
            <div><button type="button" disabled={busy === vendor.id} onClick={() => manageStatus(vendor, 'APPROVED')}>{busy === vendor.id ? 'Saving…' : 'Reinstate vendor'}</button></div>
          </div>}
          {vendor.reviewNote && <p className="admin-review-note"><strong>Latest vendor note:</strong> {vendor.reviewNote}</p>}
          {vendor.statusHistory && vendor.statusHistory.length > 0 && <details className="admin-vendor-history">
            <summary>View status history ({vendor.statusHistory.length})</summary>
            <ol>{vendor.statusHistory.map(entry => <li key={entry.id}>
              <div><strong>{entry.fromStatus ?? 'APPLICATION'} → {entry.toStatus}</strong><time>{new Date(entry.createdAt).toLocaleString('en-NG')}</time></div>
              {entry.note && <p>{entry.note}</p>}
              <small>Recorded by {entry.changedById === vendor.owner.email ? 'account owner' : 'authorised account'}</small>
            </li>)}</ol>
          </details>}
        </article>)}
      </div>
    )}
  </section>;
}
