'use client';
import Link from 'next/link';
import { Suspense } from 'react';
import { useEffect, useState } from 'react';
import { useSearchParams } from 'next/navigation';
function PaymentCallbackContent() {
  const params = useSearchParams();
  const reference = params.get('reference') || '';
  const [status, setStatus] = useState<'checking'|'success'|'pending'|'review'|'refunded'|'error'>('checking');
  const [message, setMessage] = useState('Confirming your payment securely with secure payment provider…');
  useEffect(() => {
    let active = true;
    if (!reference) { setStatus('error'); setMessage('The payment reference is missing. Check your order status before trying again.'); return; }
    fetch('/api/payments/verify/' + encodeURIComponent(reference), { method: 'POST', cache: 'no-store' })
      .then(async response => {
        const data = await response.json();
        if (!response.ok) throw new Error(data.message || 'We could not verify this payment.');
        if (!active) return;
        if (data.status === 'success') {
          setStatus('success');
          setMessage('Your payment has been verified. Your order is now marked as paid.');
        } else if (data.status === 'reconciliation_required') {
          setStatus('review');
          setMessage('secure payment provider confirmed funds for an order that is cancelled or refunded. The order has not been reopened. Contact marketplace support for reconciliation and do not pay again.');
        } else if (data.status === 'refunded') {
          setStatus('refunded');
          setMessage('This payment has already been refunded. Check your order details for the latest status.');
        } else if (data.status === 'failed') {
          setStatus('error');
          setMessage('secure payment provider marked this payment attempt as failed. Check your order status before trying another payment.');
        } else {
          setStatus('pending');
          setMessage('secure payment provider has not confirmed this payment yet. Do not pay again until you check your order status.');
        }
      })
      .catch(error => { if (active) { setStatus('error'); setMessage(error instanceof Error ? error.message : 'Payment verification failed.'); } });
    return () => { active = false; };
  }, [reference]);
  return <main className="orders-page"><section className="orders-empty" style={{ maxWidth: 620, margin: '48px auto' }}>
    <p className="eyebrow">NEXAMARKET SECURE CHECKOUT</p>
    <h1>{status === 'success' ? 'Payment confirmed' : status === 'checking' ? 'Verifying payment' : status === 'pending' ? 'Payment pending' : status === 'review' ? 'Payment needs review' : status === 'refunded' ? 'Payment refunded' : 'Verification needs attention'}</h1>
    <p role="status">{message}</p>
    {status === 'checking' && <p>Keep this page open while we confirm the transaction.</p>}
    <Link className="button" href="/orders">View my orders</Link>
  </section></main>;
}

export default function PaymentCallbackPage() {
  return <Suspense fallback={<main className="orders-page"><p role="status">Preparing payment verification…</p></main>}><PaymentCallbackContent /></Suspense>;
}
