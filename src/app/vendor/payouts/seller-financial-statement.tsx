'use client';

import { useCallback, useEffect, useState } from 'react';

type LedgerEntry = {
  id: string;
  entryType: string;
  amount: string | number;
  currency: string;
  description?: string | null;
  createdAt: string;
  order?: { orderNumber: string } | null;
  payment?: { provider: string; providerRef?: string | null } | null;
};
type LedgerResponse = {
  items: LedgerEntry[];
  total: number;
  page: number;
  limit: number;
  pages: number;
  totalsByType: { entryType: string; amount: number; count: number }[];
  note: string;
};

const money = (value: number) => new Intl.NumberFormat('en-NG', { style: 'currency', currency: 'NGN', maximumFractionDigits: 2 }).format(value);
const panel = { border: '1px solid #e2e8f0', borderRadius: 14, padding: 16, background: '#fff', minWidth: 0 } as const;

export default function SellerFinancialStatement() {
  const [data, setData] = useState<LedgerResponse | null>(null);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [exporting, setExporting] = useState(false);
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const response = await fetch(`/api/vendor/ledger?page=${page}&limit=25`, { cache: 'no-store' });
      const result = await response.json();
      if (!response.ok) throw new Error(result.message || 'Unable to load ledger records.');
      setData(result);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Unable to load ledger records.');
    } finally {
      setLoading(false);
    }
  }, [page]);

  useEffect(() => { void load(); }, [load]);

  const exportStatement = async () => {
    setExporting(true);
    setError('');
    try {
      const firstResponse = await fetch('/api/vendor/ledger?page=1&limit=100', { cache: 'no-store' });
      const first = await firstResponse.json();
      if (!firstResponse.ok) throw new Error(first.message || 'Unable to prepare statement.');
      const all: LedgerEntry[] = [...(first.items || [])];
      for (let next = 2; next <= Number(first.pages || 1); next += 1) {
        const response = await fetch(`/api/vendor/ledger?page=${next}&limit=100`, { cache: 'no-store' });
        const result = await response.json();
        if (!response.ok) throw new Error(result.message || 'Unable to complete statement export.');
        all.push(...(result.items || []));
      }
      const columns = ['Date (UTC)', 'Entry type', 'Order number', 'Amount (NGN)', 'Description', 'Payment provider', 'Provider reference'];
      const cell = (value: unknown) => '"' + String(value ?? '').replace(/"/g, '""') + '"';
      const rows = all.map(item => [
        new Date(item.createdAt).toISOString(), item.entryType, item.order?.orderNumber || '',
        Number(item.amount).toFixed(2), item.description || '', item.payment?.provider || '', item.payment?.providerRef || '',
      ]);
      const csv = [columns, ...rows].map(row => row.map(cell).join(',')).join('\r\n');
      const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
      const url = URL.createObjectURL(blob);
      const anchor = document.createElement('a');
      anchor.href = url;
      anchor.download = `nexamarket-seller-statement-${new Date().toISOString().slice(0, 10)}.csv`;
      anchor.click();
      URL.revokeObjectURL(url);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Unable to export statement.');
    } finally {
      setExporting(false);
    }
  };

  const total = (type: string) => Number(data?.totalsByType.find(item => item.entryType === type)?.amount || 0);

  return <section style={{ display: 'grid', gap: 12 }}>
    <div style={{ ...panel, display: 'grid', gap: 12 }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12, flexWrap: 'wrap' }}>
        <div><h2 style={{ margin: 0, color: '#172033', fontSize: 19 }}>Earnings & financial statement</h2><p style={{ margin: '5px 0 0', color: '#64748b', fontSize: 13 }}>Posted seller-ledger entries only. Order totals are not treated as earnings.</p></div>
        <button type="button" className="button" onClick={() => void exportStatement()} disabled={exporting || loading}>{exporting ? 'Preparing…' : 'Download CSV statement'}</button>
      </div>
      {error && <p className="vendor-message vendor-error" role="alert">{error}</p>}
      {loading && !data ? <p className="vendor-empty">Loading financial records…</p> : <>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(145px,1fr))', gap: 10 }}>
          {[
            ['Seller credits', total('SELLER_CREDIT')],
            ['Marketplace commission', total('MARKETPLACE_COMMISSION')],
            ['Payouts posted', total('SELLER_PAYOUT')],
            ['Payout reversals', total('PAYOUT_REVERSAL')],
            ['Refund reversals', total('REFUND_REVERSAL')],
          ].map(([label, value]) => <article key={String(label)} style={{ border: '1px solid #e2e8f0', borderRadius: 10, padding: 12 }}><span style={{ display: 'block', color: '#64748b', fontSize: 12, marginBottom: 6 }}>{label}</span><strong style={{ color: '#172033', fontSize: 17 }}>{money(Number(value))}</strong></article>)}
        </div>
        <p style={{ margin: 0, color: '#64748b', fontSize: 12 }}>{data?.note}</p>
        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', minWidth: 650, borderCollapse: 'collapse', fontSize: 13 }}>
            <thead><tr>{['Date', 'Entry', 'Order', 'Amount', 'Description'].map(label => <th key={label} style={{ textAlign: 'left', padding: '10px 8px', borderBottom: '1px solid #e2e8f0', color: '#475569' }}>{label}</th>)}</tr></thead>
            <tbody>{(data?.items || []).map(item => <tr key={item.id}>
              <td style={{ padding: '10px 8px', borderBottom: '1px solid #f1f5f9', whiteSpace: 'nowrap' }}>{new Date(item.createdAt).toLocaleString('en-NG')}</td>
              <td style={{ padding: '10px 8px', borderBottom: '1px solid #f1f5f9' }}>{item.entryType.replaceAll('_', ' ')}</td>
              <td style={{ padding: '10px 8px', borderBottom: '1px solid #f1f5f9' }}>{item.order?.orderNumber || '—'}</td>
              <td style={{ padding: '10px 8px', borderBottom: '1px solid #f1f5f9', whiteSpace: 'nowrap' }}>{money(Number(item.amount))}</td>
              <td style={{ padding: '10px 8px', borderBottom: '1px solid #f1f5f9' }}>{item.description || '—'}</td>
            </tr>)}</tbody>
          </table>
          {!data?.items?.length && <p className="vendor-empty">No posted ledger entries are available yet. Seller credits are recorded only after payment confirmation and an active commission policy.</p>}
        </div>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
          <small style={{ color: '#64748b' }}>{data?.total || 0} ledger entries · Page {data?.page || 1} of {Math.max(1, data?.pages || 1)}</small>
          <div style={{ display: 'flex', gap: 8 }}>
            <button type="button" className="secondary-button" disabled={loading || page <= 1} onClick={() => setPage(value => Math.max(1, value - 1))}>Previous</button>
            <button type="button" className="secondary-button" disabled={loading || page >= (data?.pages || 1)} onClick={() => setPage(value => value + 1)}>Next</button>
          </div>
        </div>
      </>}
    </div>
  </section>;
}
