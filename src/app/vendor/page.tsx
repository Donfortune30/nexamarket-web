import Link from 'next/link';
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import VendorApplicationForm from './vendor-application-form';
import EmailVerificationPanel from '../components/email-verification-panel';
import PhoneVerificationPanel from '../account/phone-verification-panel';
import BusinessVerificationForm from './business-verification-form';
import { getApiBaseUrl } from '../../lib/api-url';
import WorkspaceShell from '../components/workspace-shell';

export const dynamic = 'force-dynamic';

export default async function VendorPage() {
  const token = (await cookies()).get('nexa_session')?.value;
  if (!token) redirect('/login');

  const headers = { Authorization: `Bearer ${token}` };
  const baseUrl = getApiBaseUrl();
  const profileResponse = await fetch(`${baseUrl}/api/v1/auth/me`, { headers, cache: 'no-store' });
  if (profileResponse.status === 401) redirect('/login');
  if (!profileResponse.ok) throw new Error('Unable to load your account.');

  const user = await profileResponse.json();
  if (user.role === 'ADMIN') {
    return <WorkspaceShell role="vendor" title="Seller workspace"><main className="vendor-page"><section className="vendor-panel">
      <p className="eyebrow">NEXAMARKET SELLER CENTRE</p>
      <h1>Administrator account</h1>
      <p className="muted">Administrator accounts cannot submit vendor applications.</p>
      <Link className="button" href="/">Return to marketplace</Link>
    </section></main></WorkspaceShell>;
  }

  const vendorResponse = await fetch(`${baseUrl}/api/v1/vendors/me`, { headers, cache: 'no-store' });
  if (vendorResponse.status === 404) {
    return <WorkspaceShell role="vendor" title="Seller workspace"><main className="vendor-page">
      <header className="vendor-header"><Link className="brand" href="/">NEXA<span>MARKET</span></Link><Link href="/account">My account</Link></header>
      <section className="vendor-intro">
        <p className="eyebrow">SELL ON NEXAMARKET</p>
        <h1>Bring your business online.</h1>
        <p>Tell us about your store. Our team will review your application before seller tools and product listings are enabled.</p>
      </section>
      <EmailVerificationPanel email={user.email} verified={Boolean(user.emailVerifiedAt)} />
      <PhoneVerificationPanel initialPhone={user.phone} />
      <VendorApplicationForm email={user.email} />
    </main></WorkspaceShell>;
  }
  if (!vendorResponse.ok) throw new Error('Unable to load your vendor application.');

  const vendor = await vendorResponse.json();
  let businessVerification: any = null;
  if (vendor.status !== 'APPROVED' && vendor.status !== 'SUSPENDED') {
    try {
      const response = await fetch(`${baseUrl}/api/v1/vendors/business-verification`, { headers, cache: 'no-store' });
      if (response.ok) businessVerification = await response.json();
    } catch { /* Seller can still see their application status while verification data is unavailable. */ }
  }
  const statusCopy: Record<string, { title: string; description: string }> = {
    PENDING: { title: 'Application under review', description: 'Your application has been received. Seller tools will be enabled after an administrator completes the review.' },
    APPROVED: { title: 'Your store is approved', description: 'Your seller account has been approved. Product and store-management tools are being prepared for your workspace.' },
    REJECTED: { title: 'Application not approved', description: vendor.reviewNote || 'Your application was not approved. Please review the information submitted before contacting support.' },
    SUSPENDED: { title: 'Seller account suspended', description: vendor.reviewNote || 'Your seller account is currently suspended. Contact marketplace support for assistance.' },
  };
  const status = statusCopy[vendor.status] ?? statusCopy.PENDING;
  let dashboard: { products: { total: number; active: number; lowStock: number; outOfStock: number }; orders: { PENDING: number; PROCESSING: number; SHIPPED: number; DELIVERED: number; CANCELLED: number }; paidOrders: number; grossPaidOrderValue: number; salesPerformance: { periodDays: number; currentPeriodGross: number; previousPeriodGross: number; changePercent: number | null; dailyGross: { date: string; amount: number }[] }; productPerformance?: { periodDays: number; topProducts: { productId: string; name: string; image: string | null; stock: number; status: string; unitsSold: number; grossSales: number; orderLines: number }[] }; performanceInsights?: { periodDays: number; score: number | null; scoreStatus: string; completedOrders: number; deliveredOrders: number; cancelledOrders: number; fulfilmentRatePercent: number | null; returnRequests: number; returnRatePercent: number | null; approvedReviewCount: number; averageRating: number | null; scoreNote: string }; currency: string; revenueNote: string } | null = null;
  if (vendor.status === 'APPROVED') {
    try {
      const response = await fetch(`${baseUrl}/api/v1/vendors/dashboard`, { headers, cache: 'no-store' });
      if (response.ok) dashboard = await response.json();
    } catch { /* Keep seller tools available if metrics are temporarily unavailable. */ }
  }
  const formatMoney = (amount: number) => new Intl.NumberFormat('en-NG', { style: 'currency', currency: dashboard?.currency || 'NGN', maximumFractionDigits: 2 }).format(amount);
  const salesBars = dashboard?.salesPerformance.dailyGross ?? [];
  const maxDailyGross = Math.max(1, ...salesBars.map(day => day.amount));

  return <WorkspaceShell role="vendor" title="Seller workspace"><main className="vendor-page">
    <header className="vendor-header"><Link className="brand" href="/">NEXA<span>MARKET</span></Link><Link href="/account">My account</Link></header>
    <PhoneVerificationPanel initialPhone={user.phone} />
    <section className="vendor-panel">
      <p className="eyebrow">SELLER APPLICATION</p>
      <span className={`vendor-status vendor-status-${String(vendor.status).toLowerCase()}`}>{vendor.status.replace('_', ' ')}</span>
      <h1>{status.title}</h1>
      <p className="muted">{status.description}</p>
      {vendor.status !== 'APPROVED' && vendor.status !== 'SUSPENDED' && <>
        <EmailVerificationPanel email={user.email} verified={Boolean(user.emailVerifiedAt)} />
        <BusinessVerificationForm emailVerified={Boolean(user.emailVerifiedAt)} verification={businessVerification} />
      </>}
      {vendor.status === 'REJECTED' && <>
        <p className="muted">Correct the details below and resubmit. Your application will return to the review queue; seller access remains disabled until approval.</p>
        <VendorApplicationForm
          email={vendor.contactEmail}
          resubmission
          initialValues={{
            name: vendor.name,
            description: vendor.description,
            businessType: vendor.businessType,
            businessAddress: vendor.businessAddress,
            contactPhone: vendor.contactPhone,
            contactEmail: vendor.contactEmail,
          }}
        />
      </>}
      <div className="vendor-details">
        <div><span>Store name</span><strong>{vendor.name}</strong></div>
        <div><span>Application submitted</span><strong>{new Date(vendor.createdAt).toLocaleDateString('en-NG')}</strong></div>
      </div>
      {vendor.status === 'APPROVED' && <>
        {dashboard ? <section className="vendor-operations-dashboard" aria-label="Store operations overview">
          <h2>Store operations</h2>
          <div className="vendor-operations-grid">
            <article><span>Total products</span><strong>{dashboard.products.total}</strong><small>{dashboard.products.active} active listings</small></article>
            <article><span>Stock attention</span><strong>{dashboard.products.lowStock + dashboard.products.outOfStock}</strong><small>{dashboard.products.lowStock} low · {dashboard.products.outOfStock} out of stock</small></article>
            <article><span>Open fulfilment</span><strong>{dashboard.orders.PENDING + dashboard.orders.PROCESSING + dashboard.orders.SHIPPED}</strong><small>{dashboard.orders.PENDING} pending · {dashboard.orders.PROCESSING} processing · {dashboard.orders.SHIPPED} shipped</small></article>
            <article><span>Delivered orders</span><strong>{dashboard.orders.DELIVERED}</strong><small>{dashboard.paidOrders} orders with confirmed payment</small></article>
            <article className="vendor-operations-revenue"><span>Gross paid order value</span><strong>{formatMoney(dashboard.grossPaidOrderValue)}</strong><small>{dashboard.revenueNote}</small></article>
          </div>
          <section aria-label="Sales performance over the last 30 days" style={{ marginTop: 18, padding: 16, border: '1px solid #e2e8f0', borderRadius: 14, background: '#fff' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start', gap: 12, flexWrap: 'wrap' }}>
              <div><h3 style={{ margin: 0, color: '#172033', fontSize: 17 }}>Sales performance</h3><p style={{ margin: '5px 0 0', color: '#64748b', fontSize: 13 }}>Confirmed paid orders · last 30 days</p></div>
              <div style={{ textAlign: 'right' }}><strong style={{ display: 'block', color: '#172033', fontSize: 20 }}>{formatMoney(dashboard.salesPerformance.currentPeriodGross)}</strong><small style={{ color: dashboard.salesPerformance.changePercent === null ? '#64748b' : dashboard.salesPerformance.changePercent >= 0 ? '#15803d' : '#b45309' }}>{dashboard.salesPerformance.changePercent === null ? 'No prior-period comparison' : `${dashboard.salesPerformance.changePercent > 0 ? '+' : ''}${dashboard.salesPerformance.changePercent}% vs previous 30 days`}</small></div>
            </div>
            {salesBars.some(day => day.amount > 0) ? <div role="img" aria-label="Daily gross value of confirmed paid orders for the last 30 days" style={{ display: 'grid', gridTemplateColumns: 'repeat(30,minmax(0,1fr))', alignItems: 'end', gap: 3, height: 118, marginTop: 18, borderBottom: '1px solid #cbd5e1', paddingBottom: 1 }}>
              {salesBars.map(day => <div key={day.date} title={`${day.date}: ${formatMoney(day.amount)}`} aria-label={`${day.date}: ${formatMoney(day.amount)}`} style={{ height: `${Math.max(day.amount > 0 ? 5 : 1, (day.amount / maxDailyGross) * 100)}%`, background: day.amount > 0 ? '#3159a5' : '#e2e8f0', borderRadius: '4px 4px 0 0', minWidth: 0 }} />)}
            </div> : <p style={{ margin: '18px 0 0', color: '#64748b', fontSize: 13 }}>No confirmed paid orders were recorded in the last 30 days.</p>}
            <div style={{ display: 'flex', justifyContent: 'space-between', color: '#64748b', fontSize: 11, marginTop: 7 }}><span>{salesBars[0]?.date}</span><span>Daily gross sales</span><span>{salesBars[salesBars.length - 1]?.date}</span></div>
            <div style={{ display: 'flex', gap: 18, flexWrap: 'wrap', marginTop: 12, color: '#475569', fontSize: 12 }}><span>Previous 30 days: <strong>{formatMoney(dashboard.salesPerformance.previousPeriodGross)}</strong></span><span>Current 30 days: <strong>{formatMoney(dashboard.salesPerformance.currentPeriodGross)}</strong></span></div>
          </section>
          {dashboard.productPerformance && <section aria-label="Best-selling products" style={{ marginTop: 18, padding: 16, border: '1px solid #e2e8f0', borderRadius: 14, background: '#fff' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start', gap: 12, flexWrap: 'wrap' }}>
              <div><h3 style={{ margin: 0, color: '#172033', fontSize: 17 }}>Best-selling products</h3><p style={{ margin: '5px 0 0', color: '#64748b', fontSize: 13 }}>Top products by confirmed paid sales · last {dashboard.productPerformance.periodDays} days</p></div>
              <Link href="/vendor/products">Manage listings</Link>
            </div>
            {dashboard.productPerformance.topProducts.length ? <div style={{ overflowX: 'auto', marginTop: 12 }}>
              <table style={{ width: '100%', borderCollapse: 'collapse', minWidth: 460, fontSize: 13 }}>
                <thead><tr style={{ textAlign: 'left', color: '#64748b' }}><th style={{ padding: '9px 8px' }}>Product</th><th style={{ padding: '9px 8px' }}>Units sold</th><th style={{ padding: '9px 8px' }}>Gross sales</th><th style={{ padding: '9px 8px' }}>Stock</th></tr></thead>
                <tbody>{dashboard.productPerformance.topProducts.map(product => <tr key={product.productId} style={{ borderTop: '1px solid #e2e8f0' }}>
                  <td style={{ padding: '10px 8px', color: '#172033', fontWeight: 600 }}>{product.name}<small style={{ display: 'block', color: '#64748b', fontWeight: 400 }}>{product.status.replaceAll('_', ' ')}</small></td>
                  <td style={{ padding: '10px 8px', color: '#172033' }}>{product.unitsSold.toLocaleString('en-NG')}</td>
                  <td style={{ padding: '10px 8px', color: '#172033', fontWeight: 600 }}>{formatMoney(product.grossSales)}</td>
                  <td style={{ padding: '10px 8px', color: product.stock <= 5 ? '#b45309' : '#475569' }}>{product.stock.toLocaleString('en-NG')}</td>
                </tr>)}</tbody>
              </table>
            </div> : <p style={{ margin: '14px 0 0', color: '#64748b', fontSize: 13 }}>No confirmed paid product sales were recorded in the last 30 days.</p>}
          </section>}
          {dashboard.performanceInsights && <section className="vendor-performance-insights" aria-label="Seller performance insights">
            <div className="vendor-performance-heading">
              <div><h3>Seller performance</h3><p>Operational indicators over the last {dashboard.performanceInsights.periodDays} days</p></div>
              <div className="vendor-performance-score">
                <strong>{dashboard.performanceInsights.score === null ? 'Building' : `${dashboard.performanceInsights.score}/100`}</strong>
                <small>{dashboard.performanceInsights.score === null ? 'More verified activity needed' : 'Performance indicator'}</small>
              </div>
            </div>
            <div className="vendor-performance-grid">
              <article><span>Order completion</span><strong>{dashboard.performanceInsights.fulfilmentRatePercent === null ? '—' : `${dashboard.performanceInsights.fulfilmentRatePercent}%`}</strong><small>{dashboard.performanceInsights.deliveredOrders} delivered of {dashboard.performanceInsights.completedOrders} completed paid orders</small></article>
              <article><span>Return requests</span><strong>{dashboard.performanceInsights.returnRatePercent === null ? '—' : `${dashboard.performanceInsights.returnRatePercent}%`}</strong><small>{dashboard.performanceInsights.returnRequests} requests against delivered orders</small></article>
              <article><span>Product rating</span><strong>{dashboard.performanceInsights.averageRating === null ? '—' : `${dashboard.performanceInsights.averageRating}/5 ★`}</strong><small>{dashboard.performanceInsights.approvedReviewCount} approved reviews in this period</small></article>
            </div>
            <p className="vendor-performance-note">{dashboard.performanceInsights.scoreNote}</p>
          </section>}
        </section> : <p className="muted" role="status">Store tools are available. Operations metrics are temporarily unavailable.</p>}
        <div className="vendor-workspace-links"><Link className="button" href="/vendor/products">Manage products & inventory</Link><Link className="button" href="/vendor/orders">View customer orders</Link><Link className="button" href="/vendor/order-issues">Order issues &amp; disputes</Link><Link className="button" href="/vendor/returns">Returns &amp; exchanges</Link><Link className="button" href="/vendor/payouts">Payouts & settlements</Link><Link className="button" href="/vendor/support">Customer conversations</Link><Link className="button" href="/vendor/questions">Product questions</Link></div>
      </>}
      <Link className="button" href="/">Return to marketplace</Link>
    </section>
  </main></WorkspaceShell>;
}
