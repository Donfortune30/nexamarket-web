'use client';

import Link from 'next/link';
import { useCallback, useEffect, useState } from 'react';
import type { FormEvent } from 'react';

type Review = {
  id: string;
  rating: number;
  title?: string | null;
  comment?: string | null;
  verifiedPurchase: boolean;
  createdAt: string;
  user?: { firstName?: string | null };
};
type ReviewPayload = { items?: Review[]; total?: number; averageRating?: number; message?: string };

export default function ProductReviewSection({ productId }: { productId: string }) {
  const [data, setData] = useState<ReviewPayload>({ items: [], total: 0, averageRating: 0 });
  const [loading, setLoading] = useState(true);
  const [rating, setRating] = useState(5);
  const [title, setTitle] = useState('');
  const [comment, setComment] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState('');

  const loadReviews = useCallback(async () => {
    setLoading(true);
    try {
      const response = await fetch(`/api/products/${encodeURIComponent(productId)}/reviews`, { cache: 'no-store' });
      const payload = await response.json();
      if (!response.ok) throw new Error(payload.message || 'Unable to load reviews.');
      setData(payload);
    } catch (error) {
      setMessage(error instanceof Error ? error.message : 'Reviews are temporarily unavailable.');
    } finally {
      setLoading(false);
    }
  }, [productId]);

  useEffect(() => { void loadReviews(); }, [loadReviews]);

  async function submitReview(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubmitting(true);
    setMessage('');
    try {
      const response = await fetch(`/api/products/${encodeURIComponent(productId)}/reviews`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ rating, title: title.trim() || undefined, comment: comment.trim() || undefined }),
      });
      const payload = await response.json();
      if (!response.ok) throw new Error(payload.message || (response.status === 401 ? 'Sign in to submit a review.' : 'Unable to submit your review.'));
      setTitle('');
      setComment('');
      setMessage('Your review has been saved.');
      await loadReviews();
    } catch (error) {
      setMessage(error instanceof Error ? error.message : 'Unable to submit your review.');
    } finally {
      setSubmitting(false);
    }
  }

  const reviews = data.items ?? [];
  return <section className="product-reviews" aria-labelledby="product-reviews-title">
    <div className="product-reviews-heading">
      <div><p className="eyebrow">CUSTOMER FEEDBACK</p><h2 id="product-reviews-title">Ratings &amp; reviews</h2></div>
      <div className="product-rating-summary"><strong>{Number(data.averageRating ?? 0).toFixed(1)} <span aria-hidden="true">★</span></strong><small>{data.total ?? 0} {(data.total ?? 0) === 1 ? 'review' : 'reviews'}</small></div>
    </div>
    <form className="product-review-form" onSubmit={submitReview}><p className="auth-form-audience">Customer review form</p><p className="form-legend">Your rating is required. The review title and comments are Optional.</p>
      <h3>Share your experience</h3>
      <fieldset className="product-rating-picker">
        <legend className="field-required">Your rating</legend>
        <div role="group" aria-label="Choose a rating from one to five stars" className="product-rating-stars">
          {[1,2,3,4,5].map(value => <button key={value} type="button" className={value <= rating ? 'is-selected' : ''} aria-label={`${value} star${value===1?'':'s'}`} aria-pressed={rating===value} onClick={() => setRating(value)}>★</button>)}
        </div>
        <small>{['','Very poor','Poor','Average','Good','Excellent'][rating]}</small>
      </fieldset>
      <label className="field-optional" htmlFor="review-title">Review title</label>
      <input id="review-title" value={title} onChange={event => setTitle(event.target.value)} maxLength={120} placeholder="Summarise your experience" />
      <label className="field-optional" htmlFor="review-comment">Your review</label>
      <textarea id="review-comment" value={comment} onChange={event => setComment(event.target.value)} maxLength={2000} rows={4} placeholder="What should other shoppers know?" />
      <button className="button" type="submit" disabled={submitting}>{submitting ? 'Submitting…' : 'Submit review'}</button>
      <p className="product-review-hint">Only customers with a delivered order containing this product can submit or update a review. Verified purchase status is assigned automatically.</p>
      {message && <p className="product-review-message" role="status">{message} {message.toLowerCase().includes('sign in') && <Link href="/login">Sign in</Link>}</p>}
    </form>
    <div className="product-review-list" aria-live="polite">
      {loading ? <p className="muted">Loading reviews…</p> : reviews.length === 0 ? <p className="product-review-empty">No reviews yet. Be the first to share your experience.</p> : reviews.map(review => <article className="product-review-card" key={review.id}>
        <div className="product-review-card-top"><div><strong>{review.user?.firstName || 'NexaMarket customer'}</strong><span className="product-review-stars" aria-label={`${review.rating} out of 5 stars`}>{'★'.repeat(review.rating)}{'☆'.repeat(5 - review.rating)}</span></div><time dateTime={review.createdAt}>{new Date(review.createdAt).toLocaleDateString()}</time></div>
        {review.verifiedPurchase && <span className="verified-purchase">Verified purchase</span>}
        {review.title && <h3>{review.title}</h3>}{review.comment && <p>{review.comment}</p>}
      </article>)}
    </div>
  </section>;
}
