'use client';

import Link from 'next/link';
import Script from 'next/script';
import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import OrderSellerSupport from '../order-seller-support';
import OrderIssueReport from './order-issue-report';
import DeliveryConfirmation from './delivery-confirmation';
import ReturnRequestPanel from './return-request-panel';

declare global {
  interface Window {
    PaystackPop?: new () => {
      resumeTransaction: (accessCode: string) => unknown;
    };
  }
}

type OrderItem = { id: string; quantity: number; unitPrice: string | number; lineTotal: string | number; product: { name: string; images: string[] }; vendor: { name: string } };
type VendorGroup = { id: string; status: string; subtotal: string | number; carrierName?:string|null; trackingNumber?:string|null; trackingUrl?:string|null; estimatedDeliveryAt?:string|null; shippedAt?:string|null; deliveredAt?:string|null; vendor: { name: string }; items: Array<{ id: string; quantity: number; product: { name: string } }>; statusHistory?: Array<{ id: string; fromStatus: string|null; toStatus: string; actorRole: string; note?: string | null; createdAt: string }> };
type StoreSettings = { bankName?: string|null; bankAccountName?: string|null; bankAccountNumber?: string|null; bankTransferInstructions?: string|null };
type PaystackInstructions = { displayText?: string; accountName?: string | null; accountNumber?: string | null; bankName?: string | null; expiresAt?: string | null; ussdCode?: string | null; nextAction?: string | null; url?: string | null };
type PaymentAttempt = { id: string; providerRef: string; providerChannel: string; status: string; amount: string | number; currency: string; verifiedAt?: string | null; createdAt: string };
type RefundRequest = { id: string; status: string; amount: string | number; currency: string; reason: string; resolutionNote?: string | null; requestedAt: string; processedAt?: string | null };
type OrderData = { id: string; paymentMethod?: string; orderNumber: string; status: string; subtotal: string | number; deliveryFee: string | number; rewardDiscount?: string | number; couponCode?: string | null; couponDiscount?: string | number; pointsRedeemed?: number; total: string | number; createdAt: string; shippingAddress: Record<string, string>; items: OrderItem[]; vendorOrders: VendorGroup[]; payment?: { status: string; provider?: string; providerRef?: string | null; transferReference?: string|null; providerChannel?: string | null; providerData?: PaystackInstructions | null; attempts?: PaymentAttempt[] } | null };
const money = (value: number) => new Intl.NumberFormat('en-NG', { style: 'currency', currency: 'NGN', maximumFractionDigits: 2 }).format(value);
const stages = ['PENDING', 'PROCESSING', 'SHIPPED', 'DELIVERED'];
const stageLabels = ['Order received', 'Being prepared', 'Shipped', 'Delivered'];
const pretty = (value: string) => value.toLowerCase().replaceAll('_', ' ').replace(/\\b\\w/g, letter => letter.toUpperCase());

function FulfilmentProgress({ status }: { status: string }) {
  const cancelled = status === 'CANCELLED';
  const current = stages.indexOf(status);
  return <div aria-label={cancelled ? 'Seller fulfilment cancelled' : `Seller fulfilment: ${pretty(status)}`} style={{ display: 'grid', gap: 10, margin: '8px 0 4px' }}>
    {cancelled ? <p role="status" style={{ margin: 0, padding: 11, borderRadius: 9, background: '#fff0ef', color: '#b42318', fontSize: 12, fontWeight: 800 }}>This seller fulfilment was cancelled. Contact marketplace support if you need help.</p> : <ol style={{ listStyle: 'none', display: 'grid', gridTemplateColumns: 'repeat(4,minmax(0,1fr))', gap: 6, padding: 0, margin: 0 }}>
      {stageLabels.map((label, index) => {
        const complete = current >= index;
        const active = current === index;
        return <li key={label} style={{ minWidth: 0, display: 'grid', gap: 7, alignContent: 'start' }}>
          <span aria-hidden="true" style={{ height: 5, borderRadius: 8, background: complete ? '#18a985' : '#e5eaf2' }} />
          <span style={{ color: active ? '#087f68' : complete ? '#42516a' : '#98a2b3', fontSize: 10, lineHeight: 1.35, fontWeight: active ? 900 : 650 }}>{label}</span>
        </li>;
      })}
    </ol>}
    <p style={{ margin: 0, color: '#718096', fontSize: 11, lineHeight: 1.5 }}>{status === 'PENDING' ? 'The seller has received the order request and has not started fulfilment.' : status === 'PROCESSING' ? 'The seller has started preparing the items.' : status === 'SHIPPED' ? 'The seller has marked the items as shipped.' : status === 'DELIVERED' ? 'The seller has marked the items as delivered.' : 'The seller has cancelled this fulfilment.'}</p>
  </div>;
}

export default function OrderDetailPage() {
  const params = useParams<{ id: string }>();
  const [order, setOrder] = useState<OrderData | null>(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);
  const [confirmCancel, setConfirmCancel] = useState(false);
  const [cancelling, setCancelling] = useState(false);
  const [actionMessage, setActionMessage] = useState('');
  const [actionError, setActionError] = useState('');
  const [startingPayment, setStartingPayment] = useState(false);
  const [storeSettings, setStoreSettings] = useState<StoreSettings>({});
  const [transferReference, setTransferReference] = useState('');
  const [submittingTransfer, setSubmittingTransfer] = useState(false);
  const [selectedPaymentChannel, setSelectedPaymentChannel] = useState<'card'|'bank_transfer'|'ussd'|'pay_with_bank'>('card');
  const [checkingPayment, setCheckingPayment] = useState(false);
  const [payWithBankBanks, setPayWithBankBanks] = useState<Array<{ name: string; code: string }>>([]);
  const [selectedBankCode, setSelectedBankCode] = useState('');
  const [bankAccountNumber, setBankAccountNumber] = useState('');
  const [bankPhone, setBankPhone] = useState('');
  const [kudaToken, setKudaToken] = useState('');
  const [bankActionValue, setBankActionValue] = useState('');
  const [bankBillingAddress, setBankBillingAddress] = useState({ address: '', city: '', state: '', zipCode: '' });
  const [submittingBankOtp, setSubmittingBankOtp] = useState(false);
  const [refundRequest, setRefundRequest] = useState<RefundRequest | null>(null);
  const [refundReason, setRefundReason] = useState('');
  const [submittingRefund, setSubmittingRefund] = useState(false);
  const [refundError, setRefundError] = useState('');

  useEffect(() => {
    let active = true;
    let inFlight = false;
    const loadOrder = async (initial = false) => {
      if (inFlight) return;
      inFlight = true;
      try {
        const response = await fetch(`/api/orders/${encodeURIComponent(params.id)}`, { cache: 'no-store' });
        let data = await response.json();
        if (!response.ok) throw new Error(response.status === 401 ? 'Sign in to view this order.' : data.message || 'Order not found.');
        if (data.payment?.provider === 'PAYSTACK' && data.payment.providerChannel === 'pay_with_bank' && data.payment.status === 'PENDING' && data.payment.providerRef) {
          try {
            const statusResponse = await fetch('/api/payments/verify/' + encodeURIComponent(data.payment.providerRef), { method: 'POST' });
            if (statusResponse.ok) {
              const latest = await fetch(`/api/orders/${encodeURIComponent(params.id)}`, { cache: 'no-store' });
              if (latest.ok) data = await latest.json();
            }
          } catch { /* Order details remain available when the payment provider is temporarily unreachable. */ }
        }
        let refundData: RefundRequest | null = null;
        try {
          const refundResponse = await fetch('/api/payments/orders/' + encodeURIComponent(params.id) + '/refund-request', { cache: 'no-store' });
          if (refundResponse.ok) refundData = await refundResponse.json();
        } catch { /* The order remains viewable if refund status is temporarily unavailable. */ }
        if (active) {
          setOrder(data);
          setRefundRequest(refundData);
          if (data.payment?.providerChannel === 'card' || data.payment?.providerChannel === 'bank_transfer' || data.payment?.providerChannel === 'ussd' || data.payment?.providerChannel === 'pay_with_bank') setSelectedPaymentChannel(data.payment.providerChannel);
          setError('');
        }
      } catch (error) {
        if (active && initial) setError(error instanceof Error ? error.message : 'Unable to load order.');
      } finally {
        inFlight = false;
        if (active && initial) setLoading(false);
      }
    };
    fetch('/api/store-settings',{cache:'no-store'}).then(r=>r.ok?r.json():null).then(data=>{if(active&&data)setStoreSettings(data);}).catch(()=>undefined);
    fetch('/api/payments/pay-with-bank/banks',{cache:'no-store'}).then(r=>r.ok?r.json():[]).then(data=>{if(active&&Array.isArray(data))setPayWithBankBanks(data.filter((bank): bank is {name:string;code:string} => !!bank && typeof bank.name === 'string' && typeof bank.code === 'string'));}).catch(()=>undefined);
    void loadOrder(true);
    const interval = window.setInterval(() => {
      if (document.visibilityState === 'visible') void loadOrder();
    }, 15000);
    const refreshWhenVisible = () => {
      if (document.visibilityState === 'visible') void loadOrder();
    };
    window.addEventListener('focus', refreshWhenVisible);
    document.addEventListener('visibilitychange', refreshWhenVisible);
    return () => {
      active = false;
      window.clearInterval(interval);
      window.removeEventListener('focus', refreshWhenVisible);
      document.removeEventListener('visibilitychange', refreshWhenVisible);
    };
  }, [params.id]);

  if (loading) return <main className="orders-page"><p role="status">Loading order…</p></main>;
  async function startPayment(method: 'card'|'bank_transfer'|'ussd'|'pay_with_bank' = selectedPaymentChannel) {
    if (!order) return;
    setStartingPayment(true);
    setActionError('');
    setActionMessage('');
    try {
      const response = await fetch('/api/payments/orders/' + encodeURIComponent(order.id) + '/initialize', {
        method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({
          method,
          ...(method === 'pay_with_bank' ? {
            bankCode: selectedBankCode,
            ...(selectedBankCode === '50211' ? { phone: bankPhone, token: kudaToken } : { accountNumber: bankAccountNumber }),
          } : {}),
        }),
      });
      const data = await response.json();
      if (!response.ok || typeof data.reference !== 'string') throw new Error(data.message || 'Unable to start this payment method.');
      if (method === 'card') {
        if (typeof data.accessCode !== 'string' || !data.accessCode) throw new Error('Secure card checkout could not be started.');
        if (!window.PaystackPop) throw new Error('Secure card entry is still loading. Please try again in a moment.');
        const popup = new window.PaystackPop();
        popup.resumeTransaction(data.accessCode);
        setActionMessage('Your card payment is securely handled by Paystack. NexaMarket will update this order after the backend independently confirms it.');
      } else {
        if (method === 'pay_with_bank') { setBankAccountNumber(''); setBankPhone(''); setKudaToken(''); }
        const instructions = data.instructions || {};
        const paymentStatus = data.status === 'success' ? 'SUCCESS' : data.status === 'failed' || data.status === 'timeout' ? 'FAILED' : 'PENDING';
        setOrder(current => current ? { ...current, payment: { ...(current.payment || { status: paymentStatus }), status: paymentStatus, provider: 'PAYSTACK', providerRef: data.reference, providerChannel: method, providerData: instructions } } : current);
        if (paymentStatus === 'SUCCESS') {
          const refreshed = await fetch('/api/orders/' + encodeURIComponent(order.id), { cache: 'no-store' });
          if (refreshed.ok) setOrder(await refreshed.json());
          setActionMessage('Payment confirmed. Your order is now paid.');
        } else if (paymentStatus === 'FAILED') {
          setActionMessage('This payment was not completed. Contact marketplace support before starting another attempt.');
        } else {
          setActionMessage(method === 'ussd'
            ? 'Your NexaMarket payment request is ready. Dial the displayed USSD code and authorize it with your bank.'
            : method === 'pay_with_bank'
              ? 'Your bank authorization request has started. Follow the NexaMarket instructions below to complete it.'
              : 'Your temporary transfer account is ready. Transfer the exact order amount; confirmation is automatic after Paystack notifies NexaMarket.');
        }
      }
    } catch (error) {
      setActionError(error instanceof Error ? error.message : 'Unable to start payment.');
    } finally {
      setStartingPayment(false);
    }
  }

  async function checkPaymentStatus(reference = order?.payment?.providerRef) {
    if (!order || !reference) return;
    setCheckingPayment(true); setActionError(''); setActionMessage('');
    try {
      const response = await fetch('/api/payments/verify/' + encodeURIComponent(reference), { method: 'POST' });
      const result = await response.json();
      if (!response.ok) throw new Error(result.message || 'Unable to check payment status.');
      const refreshed = await fetch('/api/orders/' + encodeURIComponent(order.id), { cache: 'no-store' });
      if (refreshed.ok) setOrder(await refreshed.json());
      setActionMessage(result.status === 'success' ? 'Payment confirmed. Your order is now paid.' : result.status === 'failed' ? 'This attempt failed. Its reference remains in your payment history; a new attempt is available when the order is eligible.' : 'Payment is still pending. NexaMarket will update this order when confirmation arrives.');
    } catch (error) {
      setActionError(error instanceof Error ? error.message : 'Unable to check payment status.');
    } finally { setCheckingPayment(false); }
  }

  async function submitPayWithBankAction(action: 'otp'|'phone'|'birthday'|'address') {
    if (!order) return;
    setSubmittingBankOtp(true); setActionError(''); setActionMessage('');
    const body = action === 'address' ? { action, ...bankBillingAddress } : { action, value: bankActionValue };
    try {
      const response = await fetch('/api/payments/orders/' + encodeURIComponent(order.id) + '/pay-with-bank/action', {
        method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.message || 'Unable to continue bank authorization.');
      setBankActionValue('');
      setBankBillingAddress({ address: '', city: '', state: '', zipCode: '' });
      const refreshed = await fetch('/api/orders/' + encodeURIComponent(order.id), { cache: 'no-store' });
      if (refreshed.ok) setOrder(await refreshed.json());
      setActionMessage(result.status === 'success' ? 'Bank authorization completed. NexaMarket is confirming the payment.' : result.status === 'failed' || result.status === 'timeout' ? result.displayText || 'Your bank could not authorize this payment. Contact support before retrying.' : result.displayText || 'Your bank authorization is being processed.');
    } catch (error) { setActionError(error instanceof Error ? error.message : 'Unable to continue bank authorization.'); }
    finally { setSubmittingBankOtp(false); }
  }

  async function submitTransferReference() {
    if (!order) return;
    setSubmittingTransfer(true); setActionError('');
    try {
      const response = await fetch('/api/payments/orders/' + encodeURIComponent(order.id) + '/bank-transfer-reference', { method:'POST', headers:{'Content-Type':'application/json'}, body:JSON.stringify({reference:transferReference}) });
      const data = await response.json();
      if (!response.ok) throw new Error(data.message || 'Unable to submit transfer reference.');
      setOrder(current => current ? {...current,payment:current.payment?{...current.payment,transferReference:data.transferReference}:current.payment} : current);
      setActionMessage('Transfer reference submitted. Your order will remain on hold until the marketplace verifies the funds.');
    } catch (error) { setActionError(error instanceof Error ? error.message : 'Unable to submit transfer reference.'); }
    finally { setSubmittingTransfer(false); }
  }

  async function submitRefundRequest() {
    if (!order) return;
    setSubmittingRefund(true);
    setRefundError('');
    try {
      const response = await fetch('/api/payments/orders/' + encodeURIComponent(order.id) + '/refund-request', {
        method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ reason: refundReason }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.message || 'Unable to submit your refund request.');
      setRefundRequest(data);
      setRefundReason('');
    } catch (error) {
      setRefundError(error instanceof Error ? error.message : 'Unable to submit your refund request.');
    } finally { setSubmittingRefund(false); }
  }

  async function cancelOrder() {
    if (!order) return;
    setCancelling(true);
    setActionError('');
    setActionMessage('');
    try {
      const response = await fetch('/api/orders/' + encodeURIComponent(order.id) + '/cancel', { method: 'PATCH' });
      const data = await response.json();
      if (!response.ok) throw new Error(data.message || 'Unable to cancel this order.');
      setOrder(data);
      setConfirmCancel(false);
      setActionMessage('Your unpaid order has been cancelled.');
    } catch (error) {
      setActionError(error instanceof Error ? error.message : 'Unable to cancel this order.');
    } finally {
      setCancelling(false);
    }
  }

  if (error || !order) return <main className="orders-page"><section className="orders-empty"><h1>Order unavailable</h1><p>{error || 'This order could not be found.'}</p><Link href="/orders">Back to orders</Link></section></main>;

  const delivered = order.vendorOrders.length > 0 && order.vendorOrders.every(group => group.status === 'DELIVERED');
  const latestAttempt = order.payment?.attempts?.[0];
  const canRetryPayment = order.status === 'PENDING' && order.payment?.provider === 'PAYSTACK' && order.payment.status === 'FAILED' && latestAttempt?.status === 'FAILED';
  return <main className="orders-page">
    <Script src="https://js.paystack.co/v2/inline.js" strategy="afterInteractive" />
    <Link href="/orders" className="cart-back-link">← All orders</Link>
    <p className="muted" role="status" aria-live="polite">Order status refreshes automatically while this page is open.</p>
    <header className="orders-heading">
      <p className="eyebrow">ORDER TRACKING</p>
      <h1>{order.orderNumber}</h1>
      <p>Placed {new Date(order.createdAt).toLocaleString('en-NG', { dateStyle: 'medium', timeStyle: 'short' })}</p>
      <span className="order-status">{delivered ? 'Delivered' : pretty(order.status)}</span>
    </header>

    {order.payment?.attempts && order.payment.attempts.length > 0 && <section className="order-detail-card" aria-label="Payment attempt history" style={{ marginBottom: 16 }}>
      <h2>Payment attempt history</h2>
      <p style={{ marginTop: 0, color: '#64748b', fontSize: 12 }}>Every attempt is kept for reconciliation, including older references that may receive delayed bank confirmation.</p>
      <div style={{ display: 'grid', gap: 10 }}>
        {order.payment.attempts.map((attempt, index) => <article key={attempt.id} style={{ display: 'grid', gap: 5, padding: 12, border: '1px solid #dbe5ef', borderRadius: 10 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', gap: 8, alignItems: 'center' }}><strong style={{ fontSize: 13 }}>Attempt {order.payment!.attempts!.length - index}</strong><span className="order-status">{pretty(attempt.status)}</span></div>
          <p style={{ margin: 0, color: '#64748b', fontSize: 11 }}>Method: {pretty(attempt.providerChannel)} · {new Date(attempt.createdAt).toLocaleString('en-NG', { dateStyle: 'medium', timeStyle: 'short' })}</p>
          <p style={{ margin: 0, fontSize: 11, overflowWrap: 'anywhere' }}>Reference: <strong>{attempt.providerRef}</strong></p>
          {attempt.status === 'PENDING' || attempt.status === 'INITIATED' ? <button type="button" className="checkout-submit" disabled={checkingPayment} onClick={() => checkPaymentStatus(attempt.providerRef)}>{checkingPayment ? 'Checking…' : 'Check this attempt'}</button> : null}
        </article>)}
      </div>
    </section>}
    {order.payment?.status === 'SUCCESS' || order.status === 'PAID' ? <section className="order-cancel-panel"><strong>Payment confirmed</strong><p>{order.payment?.provider === 'BANK_TRANSFER' ? 'Your bank transfer was verified by marketplace administration.' : order.payment?.provider === 'CASH_ON_DELIVERY' ? 'Cash collection has been confirmed by marketplace administration.' : 'Your online payment has been verified.'} Sellers can now access the order for fulfilment.</p></section>
    : order.payment?.provider === 'BANK_TRANSFER' ? <section className="order-cancel-panel"><strong>Direct bank transfer — awaiting verification</strong><p>Transfer the exact order total to the marketplace account below. Your order will not be sent to sellers until an administrator confirms receipt.</p>
      {storeSettings.bankName&&storeSettings.bankAccountName&&storeSettings.bankAccountNumber ? <div className="order-bank-details"><p><span>Bank</span><strong>{storeSettings.bankName}</strong></p><p><span>Account name</span><strong>{storeSettings.bankAccountName}</strong></p><p><span>Account number</span><strong>{storeSettings.bankAccountNumber}</strong></p>{storeSettings.bankTransferInstructions&&<p>{storeSettings.bankTransferInstructions}</p>}</div> : <p role="alert">Bank transfer details are not currently available. Contact marketplace support before making a transfer.</p>}
      {order.payment?.transferReference ? <p role="status">Transfer reference submitted: <strong>{order.payment.transferReference}</strong>. Awaiting admin verification.</p> : <div className="order-transfer-form"><label htmlFor="transfer-reference">Bank transfer reference</label><input id="transfer-reference" value={transferReference} maxLength={100} onChange={event=>setTransferReference(event.target.value)} placeholder="Enter the transaction reference" /><button type="button" className="checkout-submit" disabled={submittingTransfer||transferReference.trim().length<5} onClick={submitTransferReference}>{submittingTransfer?'Submitting…':'Submit transfer reference'}</button></div>}
      {actionError&&<p className="order-cancel-error" role="alert">{actionError}</p>}{actionMessage&&<p className="order-cancel-success" role="status">{actionMessage}</p>}
    </section>
    : order.payment?.provider === 'CASH_ON_DELIVERY' ? <section className="order-cancel-panel"><strong>Cash on delivery selected</strong><p>Your order can be prepared and delivered. Pay the seller on delivery. Marketplace administration will confirm cash collection after delivery; this order is not yet marked paid.</p></section>
    : <section className="order-cancel-panel" style={{ display: 'grid', gap: 14 }}>
      <div><strong>{order.payment?.status === 'PENDING' ? 'Payment awaiting confirmation' : 'Pay securely with NexaMarket'}</strong><p>Choose how you want to pay. Payment processing and verification are handled securely by NexaMarket’s payment service.</p></div>
      {order.payment?.provider === 'PAYSTACK' && order.payment.status === 'FAILED' ? <div role="alert" className="order-bank-details"><strong>Payment not completed</strong><p>This attempt was confirmed as failed. You can safely start a new attempt; NexaMarket keeps the previous reference in your payment history.</p>{canRetryPayment ? <>
          <div className="order-transfer-form">
            <label htmlFor="retry-payment-method">Choose a payment method</label>
            <select id="retry-payment-method" value={selectedPaymentChannel} onChange={event=>setSelectedPaymentChannel(event.target.value as 'card'|'bank_transfer'|'ussd'|'pay_with_bank')}>
              <option value="card">Debit / credit card</option><option value="bank_transfer">Bank transfer</option><option value="ussd">USSD</option><option value="pay_with_bank">Pay with Bank</option>
            </select>
            {selectedPaymentChannel === 'pay_with_bank' && <>
              <label htmlFor="retry-pay-with-bank-select">Select your bank</label>
              <select id="retry-pay-with-bank-select" value={selectedBankCode} onChange={event=>setSelectedBankCode(event.target.value)}>
                <option value="">Choose a supported bank</option>
                {payWithBankBanks.map(bank=><option key={bank.code} value={bank.code}>{bank.name}</option>)}
              </select>
              {selectedBankCode === '50211' ? <>
                <label htmlFor="retry-pay-with-bank-phone">Kuda phone number</label>
                <input id="retry-pay-with-bank-phone" inputMode="tel" value={bankPhone} onChange={event=>setBankPhone(event.target.value)} placeholder="+2348012345678" />
                <label htmlFor="retry-pay-with-bank-token">6-digit Kuda app token</label>
                <input id="retry-pay-with-bank-token" inputMode="numeric" maxLength={6} value={kudaToken} onChange={event=>setKudaToken(event.target.value.replace(/\\D/g,''))} />
              </> : selectedBankCode ? <>
                <label htmlFor="retry-pay-with-bank-account">Bank account number</label>
                <input id="retry-pay-with-bank-account" inputMode="numeric" maxLength={10} value={bankAccountNumber} onChange={event=>setBankAccountNumber(event.target.value.replace(/\\D/g,''))} />
              </> : null}
            </>}
          </div>
          <button type="button" className="checkout-submit" disabled={startingPayment || (selectedPaymentChannel === 'pay_with_bank' && (!selectedBankCode || (selectedBankCode === '50211' ? bankPhone.trim().length < 10 || kudaToken.length !== 6 : bankAccountNumber.length !== 10)))} onClick={() => startPayment(selectedPaymentChannel)}>{startingPayment ? 'Preparing payment…' : 'Try payment again'}</button>
        </> : <p>Another attempt is unavailable until the previous payment is fully reconciled.</p>}</div> : order.payment?.provider === 'PAYSTACK' && order.payment.providerChannel && order.payment.providerChannel !== 'card' && order.payment.status !== 'SUCCESS' ? <>
        {order.payment.providerChannel === 'bank_transfer' && <div className="order-bank-details">
          <p><span>Bank</span><strong>{order.payment.providerData?.bankName || 'Temporary transfer account'}</strong></p>
          <p><span>Account name</span><strong>{order.payment.providerData?.accountName || 'NexaMarket payment account'}</strong></p>
          <p><span>Account number</span><strong>{order.payment.providerData?.accountNumber || 'Not returned by payment provider'}</strong></p>
          {order.payment.providerData?.expiresAt && <p><span>Account expires</span><strong>{new Date(order.payment.providerData.expiresAt).toLocaleString('en-NG')}</strong></p>}
          <p>{order.payment.providerData?.displayText || 'Transfer the exact order total to this temporary account.'}</p>
        </div>}
        {order.payment.providerChannel === 'pay_with_bank' && <div className="order-bank-details">
          <p><span>Bank authorization</span><strong>{pretty(order.payment.providerData?.nextAction || 'pending')}</strong></p>
          <p>{order.payment.providerData?.displayText || 'Follow your bank’s authorization instructions.'}</p>
          {order.payment.providerData?.nextAction === 'send_otp' && <div className="order-transfer-form">
            <label htmlFor="pay-with-bank-otp">Bank verification code</label>
            <input id="pay-with-bank-otp" inputMode="numeric" autoComplete="one-time-code" maxLength={8} value={bankActionValue} onChange={event=>setBankActionValue(event.target.value.replace(/\D/g,''))} placeholder="Enter the code sent by your bank" />
            <button type="button" className="checkout-submit" disabled={submittingBankOtp || bankActionValue.length < 4} onClick={() => submitPayWithBankAction('otp')}>{submittingBankOtp ? 'Verifying…' : 'Verify bank code'}</button>
          </div>}
          {order.payment.providerData?.nextAction === 'send_phone' && <div className="order-transfer-form">
            <label htmlFor="pay-with-bank-phone-step">Bank-linked phone number</label>
            <input id="pay-with-bank-phone-step" type="tel" autoComplete="tel" value={bankActionValue} onChange={event=>setBankActionValue(event.target.value)} placeholder="Enter the phone number linked to your bank" />
            <button type="button" className="checkout-submit" disabled={submittingBankOtp || bankActionValue.trim().length < 10} onClick={() => submitPayWithBankAction('phone')}>{submittingBankOtp ? 'Submitting…' : 'Continue'}</button>
          </div>}
          {order.payment.providerData?.nextAction === 'send_birthday' && <div className="order-transfer-form">
            <label htmlFor="pay-with-bank-birthday">Date of birth</label>
            <input id="pay-with-bank-birthday" type="date" value={bankActionValue} onChange={event=>setBankActionValue(event.target.value)} />
            <button type="button" className="checkout-submit" disabled={submittingBankOtp || !bankActionValue} onClick={() => submitPayWithBankAction('birthday')}>{submittingBankOtp ? 'Submitting…' : 'Continue'}</button>
          </div>}
          {order.payment.providerData?.nextAction === 'send_address' && <div className="order-transfer-form">
            <label htmlFor="pay-with-bank-billing-address">Billing street address</label>
            <input id="pay-with-bank-billing-address" value={bankBillingAddress.address} onChange={event=>setBankBillingAddress(current=>({...current,address:event.target.value}))} maxLength={200} />
            <label htmlFor="pay-with-bank-billing-city">City</label>
            <input id="pay-with-bank-billing-city" value={bankBillingAddress.city} onChange={event=>setBankBillingAddress(current=>({...current,city:event.target.value}))} maxLength={100} />
            <label htmlFor="pay-with-bank-billing-state">State</label>
            <input id="pay-with-bank-billing-state" value={bankBillingAddress.state} onChange={event=>setBankBillingAddress(current=>({...current,state:event.target.value}))} maxLength={100} />
            <label htmlFor="pay-with-bank-billing-zip">Postal code (if applicable)</label>
            <input id="pay-with-bank-billing-zip" value={bankBillingAddress.zipCode} onChange={event=>setBankBillingAddress(current=>({...current,zipCode:event.target.value}))} maxLength={20} />
            <button type="button" className="checkout-submit" disabled={submittingBankOtp || bankBillingAddress.address.trim().length < 3 || bankBillingAddress.city.trim().length < 2 || bankBillingAddress.state.trim().length < 2} onClick={() => submitPayWithBankAction('address')}>{submittingBankOtp ? 'Submitting…' : 'Continue'}</button>
          </div>}
          {order.payment.providerData?.nextAction === 'open_url' && order.payment.providerData.url && <a className="checkout-submit" href={order.payment.providerData.url} target="_blank" rel="noopener noreferrer">Continue secure bank verification</a>}
        </div>}
        {order.payment.providerChannel === 'ussd' && <div style={{ border: '1px solid #d7e2ee', borderRadius: 12, padding: 16, background: '#f8fbff' }}>
          <p style={{ marginTop: 0 }}>Use your bank’s USSD service to authorize this payment.</p>
          <strong style={{ fontSize: 22, letterSpacing: 1.2 }}>{order.payment.providerData?.ussdCode || 'USSD instruction unavailable'}</strong>
          <p>{order.payment.providerData?.displayText}</p>
          {order.payment.providerData?.ussdCode && <button type="button" className="checkout-submit" onClick={() => { void navigator.clipboard?.writeText(order.payment?.providerData?.ussdCode || ''); }}>Copy USSD code</button>}
        </div>}
        <button type="button" className="checkout-submit" disabled={checkingPayment} onClick={() => checkPaymentStatus()}>{checkingPayment ? 'Checking…' : 'I have paid — check status'}</button>
      </> : <>
        <div style={{ display: 'grid', gap: 9 }}>
          <label className="checkout-payment-option"><input type="radio" name="order-payment-channel" checked={selectedPaymentChannel === 'card'} onChange={() => setSelectedPaymentChannel('card')} /><span><strong>Debit / credit card</strong><small>Secure card entry is provided by Paystack. NexaMarket never receives or stores your card number or CVV.</small></span></label>
          <label className="checkout-payment-option"><input type="radio" name="order-payment-channel" checked={selectedPaymentChannel === 'bank_transfer'} onChange={() => setSelectedPaymentChannel('bank_transfer')} /><span><strong>Bank transfer</strong><small>Get a temporary account for this order. Payment is confirmed automatically.</small></span></label>
          <label className="checkout-payment-option"><input type="radio" name="order-payment-channel" checked={selectedPaymentChannel === 'ussd'} onChange={() => setSelectedPaymentChannel('ussd')} /><span><strong>USSD</strong><small>Generate a bank USSD code and authorize the payment on your phone.</small></span></label>
          <label className="checkout-payment-option"><input type="radio" name="order-payment-channel" checked={selectedPaymentChannel === 'pay_with_bank'} onChange={() => setSelectedPaymentChannel('pay_with_bank')} /><span><strong>Pay with Bank</strong><small>Authorize directly from your bank account using its supported verification process.</small></span></label>
        </div>
        {selectedPaymentChannel === 'pay_with_bank' && <div className="order-transfer-form">
          <label htmlFor="pay-with-bank-select">Select your bank</label>
          <select id="pay-with-bank-select" value={selectedBankCode} onChange={event=>setSelectedBankCode(event.target.value)}>
            <option value="">Choose a supported bank</option>
            {payWithBankBanks.map(bank=><option key={bank.code} value={bank.code}>{bank.name}</option>)}
          </select>
          {selectedBankCode === '50211' ? <>
            <label htmlFor="pay-with-bank-phone">Kuda phone number</label>
            <input id="pay-with-bank-phone" inputMode="tel" autoComplete="tel" value={bankPhone} onChange={event=>setBankPhone(event.target.value)} placeholder="+2348012345678" />
            <label htmlFor="pay-with-bank-kuda-token">6-digit Kuda app token</label>
            <input id="pay-with-bank-kuda-token" inputMode="numeric" maxLength={6} value={kudaToken} onChange={event=>setKudaToken(event.target.value.replace(/\D/g,''))} placeholder="Enter token from Kuda app" />
          </> : <>
            <label htmlFor="pay-with-bank-account">Bank account number</label>
            <input id="pay-with-bank-account" inputMode="numeric" autoComplete="off" maxLength={10} value={bankAccountNumber} onChange={event=>setBankAccountNumber(event.target.value.replace(/\D/g,''))} placeholder="10-digit account number" />
          </>}
          {payWithBankBanks.length === 0 && <p role="status">Supported banks are loading or temporarily unavailable. Refresh this page to try again.</p>}
        </div>}
        <button type="button" className="checkout-submit" disabled={startingPayment || (order.payment?.provider === 'PAYSTACK' && !!order.payment.providerRef) || (selectedPaymentChannel === 'pay_with_bank' && (!selectedBankCode || (selectedBankCode === '50211' ? bankPhone.trim().length < 10 || kudaToken.length !== 6 : bankAccountNumber.length !== 10)))} onClick={() => startPayment()}>{startingPayment ? 'Preparing payment…' : 'Continue with selected method'}</button>
        {order.payment?.provider === 'PAYSTACK' && order.payment.providerRef && <button type="button" className="checkout-submit" disabled={checkingPayment} onClick={() => checkPaymentStatus()}>{checkingPayment ? 'Checking…' : 'Check existing payment status'}</button>}
      </>}
      {actionError && <p className="order-cancel-error" role="alert">{actionError}</p>}
      {actionMessage && <p className="order-cancel-success" role="status">{actionMessage}</p>}
    </section>}

    {order.payment?.status === 'SUCCESS' && order.status !== 'REFUNDED' && <section className="order-detail-card" aria-label="Refund request" style={{ marginBottom: 16, display: 'grid', gap: 10 }}>
      <div><h2 style={{ marginBottom: 5 }}>Refund request</h2><p style={{ margin: 0, color: '#64748b', fontSize: 12, lineHeight: 1.6 }}>If there is a problem with this purchase, submit a request for marketplace review. Refunds are not automatic; an administrator will review the request and update its status.</p></div>
      {refundRequest ? <div role="status" style={{ border: '1px solid #dbe5ef', borderRadius: 10, padding: 13, background: '#f8fafc', display: 'grid', gap: 6 }}>
        <strong>Request status: {pretty(refundRequest.status)}</strong>
        <span style={{ color: '#64748b', fontSize: 12 }}>Submitted {new Date(refundRequest.requestedAt).toLocaleString('en-NG', { dateStyle: 'medium', timeStyle: 'short' })}</span>
        <p style={{ margin: 0, fontSize: 12 }}>Reason: {refundRequest.reason}</p>
        {refundRequest.resolutionNote && <p style={{ margin: 0, fontSize: 12 }}>Marketplace update: {refundRequest.resolutionNote}</p>}
        {refundRequest.processedAt && <span style={{ color: '#64748b', fontSize: 12 }}>Updated {new Date(refundRequest.processedAt).toLocaleString('en-NG', { dateStyle: 'medium', timeStyle: 'short' })}</span>}
      </div> : <div style={{ display: 'grid', gap: 8 }}>
        <label htmlFor="refund-request-reason" style={{ fontWeight: 750, fontSize: 12 }}>Why are you requesting a refund?</label>
        <textarea id="refund-request-reason" value={refundReason} onChange={event => setRefundReason(event.target.value.slice(0, 500))} maxLength={500} rows={4} placeholder="Describe the issue with your order (5–500 characters)." style={{ width: '100%', boxSizing: 'border-box', padding: 12, border: '1px solid #cbd5e1', borderRadius: 9, font: 'inherit', fontSize: 13, resize: 'vertical' }} />
        <span style={{ color: '#718096', fontSize: 11 }}>{refundReason.trim().length}/500 characters</span>
        <button type="button" className="checkout-submit" disabled={submittingRefund || refundReason.trim().length < 5} onClick={submitRefundRequest}>{submittingRefund ? 'Submitting request…' : 'Submit refund request'}</button>
        {refundError && <p className="order-cancel-error" role="alert">{refundError}</p>}
      </div>}
    </section>}
    {order.status === 'PENDING' && (!order.payment || (order.payment.status === 'PENDING' && ((order.payment.provider === 'CASH_ON_DELIVERY') || (order.payment.provider === 'BANK_TRANSFER' && !order.payment.transferReference) || (order.payment.provider === 'PAYSTACK' && !order.payment.providerRef)))) && <section className="order-cancel-panel">
      <div><strong>Changed your mind?</strong><p>This order has not been paid for or started by the sellers. You can cancel it here.</p></div>
      {!confirmCancel ? <button type="button" className="order-cancel-button" onClick={() => { setConfirmCancel(true); setActionError(''); }}>Cancel order</button> : <div className="order-cancel-confirm">
        <span>Cancel this order and all its seller requests?</span>
        <button type="button" disabled={cancelling} onClick={cancelOrder}>{cancelling ? 'Cancelling…' : 'Yes, cancel order'}</button>
        <button type="button" disabled={cancelling} onClick={() => setConfirmCancel(false)}>Keep order</button>
      </div>}
      {actionError && <p className="order-cancel-error" role="alert">{actionError}</p>}
      {actionMessage && <p className="order-cancel-success" role="status">{actionMessage}</p>}
    </section>}
    <section className="order-detail-card" style={{ marginBottom: 16 }}>
      <h2>Fulfilment overview</h2>
      <p style={{ margin: 0, color: '#64748b', fontSize: 12, lineHeight: 1.6 }}>{order.vendorOrders.length} seller {order.vendorOrders.length === 1 ? 'is' : 'sellers are'} handling this order. Each seller updates their items separately, so progress can differ between sellers.</p>
      {order.vendorOrders.map((group, index) => <article className="seller-order" key={group.id}>
        <div className="seller-order-heading"><strong>{group.vendor.name}</strong><span className="order-status">{pretty(group.status)}</span></div>
        <FulfilmentProgress status={group.status} />
        {(group.carrierName||group.trackingNumber||group.trackingUrl||group.estimatedDeliveryAt||group.shippedAt||group.deliveredAt)&&<section aria-label={`Shipment tracking for ${group.vendor.name}`} style={{margin:'10px 0',padding:12,border:'1px solid #dbe5ef',borderRadius:10,background:'#f8fafc',display:'grid',gap:6}}>
          <strong style={{fontSize:12,color:'#172033'}}>Shipment tracking</strong>
          {group.carrierName&&<p style={{margin:0,fontSize:12,color:'#475569'}}>Delivery company: <strong>{group.carrierName}</strong></p>}
          {group.trackingNumber&&<p style={{margin:0,fontSize:12,color:'#475569'}}>Tracking number: <strong>{group.trackingNumber}</strong></p>}
          {group.estimatedDeliveryAt&&<p style={{margin:0,fontSize:12,color:'#475569'}}>Estimated delivery: <strong>{new Date(group.estimatedDeliveryAt).toLocaleDateString('en-NG',{dateStyle:'medium'})}</strong></p>}
          {group.shippedAt&&<p style={{margin:0,fontSize:11,color:'#718096'}}>Shipped {new Date(group.shippedAt).toLocaleString('en-NG',{dateStyle:'medium',timeStyle:'short'})}</p>}
          {group.deliveredAt&&<p style={{margin:0,fontSize:11,color:'#718096'}}>Delivered {new Date(group.deliveredAt).toLocaleString('en-NG',{dateStyle:'medium',timeStyle:'short'})}</p>}
          {group.trackingUrl&&<a href={group.trackingUrl} target="_blank" rel="noopener noreferrer" style={{display:'inline-flex',width:'fit-content',fontSize:12,fontWeight:800,color:'#087f68',textDecoration:'underline'}}>Track with delivery company ↗</a>}
        </section>}
        <DeliveryConfirmation orderId={order.id} vendorOrderId={group.id} initialConfirmedAt={group.statusHistory?.find(event => event.actorRole === 'CUSTOMER' && event.note === 'Customer confirmed receipt of this shipment.')?.createdAt || null} />
        <ReturnRequestPanel orderId={order.id} vendorOrderId={group.id} vendorName={group.vendor.name} delivered={group.status === 'DELIVERED' && Boolean(group.deliveredAt)} items={group.items} />
        <details style={{ margin: '8px 0', borderTop: '1px solid #edf0f5', paddingTop: 8 }}>
          <summary style={{ cursor: 'pointer', fontSize: 12, fontWeight: 750, color: '#334155' }}>View fulfilment history</summary>
          <ol aria-label={`Fulfilment history for ${group.vendor.name}`} style={{ display: 'grid', gap: 9, margin: '10px 0 4px', paddingLeft: 18 }}>
            <li style={{ color: '#475569', fontSize: 11 }}>Order placed · {new Date(order.createdAt).toLocaleString('en-NG')}</li>
            {(group.statusHistory || []).map(event => <li key={event.id} style={{ color: '#475569', fontSize: 11 }}>
              <strong>{pretty(event.fromStatus || 'ORDER_PLACED')} → {pretty(event.toStatus)}</strong>
              <span style={{ display: 'block', color: '#718096' }}>{event.actorRole === 'VENDOR' ? 'Seller update' : event.actorRole === 'CUSTOMER' ? 'Customer confirmation' : 'Marketplace update'} · {new Date(event.createdAt).toLocaleString('en-NG')}</span>
            </li>)}
          </ol>
        </details>
        <div style={{ display: 'grid', gap: 7, paddingTop: 7 }}>
          {group.items.map(item => <p key={item.id}>{item.product.name}<span>× {item.quantity}</span></p>)}
        </div>
        <strong>{money(Number(group.subtotal))}</strong>
      </article>)}
    </section>

    <div className="order-detail-layout">
      <section className="order-detail-card">
        <h2>Items in this order</h2>
        {order.items.map(item => <div key={item.id} style={{ display: 'flex', justifyContent: 'space-between', gap: 12, padding: '10px 0', borderBottom: '1px solid #edf0f5' }}>
          <div style={{ minWidth: 0 }}><strong style={{ display: 'block', color: '#172033', fontSize: 13 }}>{item.product.name}</strong><span style={{ color: '#718096', fontSize: 11 }}>{item.vendor.name} · Qty {item.quantity}</span></div>
          <strong style={{ flexShrink: 0, color: '#087f68', fontSize: 12 }}>{money(Number(item.lineTotal))}</strong>
        </div>)}
      </section>
      <aside className="order-detail-card">
        <h2>Delivery address</h2>
        <p>{order.shippingAddress.fullName}</p>
        <p>{order.shippingAddress.phone}</p>
        <p>{order.shippingAddress.addressLine1}{order.shippingAddress.addressLine2 ? `, ${order.shippingAddress.addressLine2}` : ''}, {order.shippingAddress.city}, {order.shippingAddress.state}, {order.shippingAddress.country}</p>
        {order.shippingAddress.deliveryInstructions && <p><strong>Delivery instructions:</strong> {order.shippingAddress.deliveryInstructions}</p>}
        <h2>Order summary</h2>
        <div className="order-total-row"><span>Items subtotal</span><strong>{money(Number(order.subtotal))}</strong></div>
        <div className="order-total-row"><span>Delivery fee</span><strong>{money(Number(order.deliveryFee))}</strong></div>{Number(order.couponDiscount||0)>0&&<div className="order-total-row"><span>Coupon discount ({order.couponCode||'Coupon'})</span><strong>−{money(Number(order.couponDiscount))}</strong></div>}{Number(order.rewardDiscount||0)>0&&<div className="order-total-row"><span>Loyalty points discount ({Number(order.pointsRedeemed||0).toLocaleString()} pts)</span><strong>−{money(Number(order.rewardDiscount))}</strong></div>}
        <div className="order-total-row"><strong>Current order total</strong><strong>{money(Number(order.total))}</strong></div>
        <p className="order-payment-note">{order.payment?.status === 'SUCCESS' ? 'Marketplace payment has been verified.' : order.payment?.provider === 'BANK_TRANSFER' ? 'Bank transfer is awaiting manual verification. Do not pay a different account.' : order.payment?.provider === 'CASH_ON_DELIVERY' ? 'Payment is due when the order is delivered.' : 'Payment remains pending until the marketplace independently confirms the transaction. Do not share your card details in messages or support chats.'}</p>
      </aside>
    </div>
    <OrderIssueReport orderId={order.id} orderStatus={order.status} />
    <section className="order-detail-card" style={{marginTop:16}}>
      <h2>Contact your sellers</h2>
      <p style={{color:'#64748b',fontSize:12,lineHeight:1.6}}>Ask a question or request help directly from the seller responsible for each part of this order. Conversations stay private to the order participants and authorized marketplace administrators.</p>
      {order.vendorOrders.map(group=><OrderSellerSupport key={group.id} vendorOrderId={group.id} vendorName={group.vendor.name} orderNumber={order.orderNumber} />)}
    </section>
    <p style={{ margin: '18px 0 0', color: '#718096', fontSize: 11, lineHeight: 1.6 }}>Order status is updated by the seller handling each part of your purchase. If an update looks incorrect, contact marketplace support before making another order.</p>
  </main>;
}
