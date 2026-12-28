'use client';

import { FormEvent, useEffect, useState } from 'react';
import Image from 'next/image';

type Category = { id: string; name: string; slug: string };
type Product = {
  id: string; name: string; description?: string | null; price: string | number; promotionPrice?: string | number | null; promotionStartsAt?: string | null; promotionEndsAt?: string | null; publishAt?: string | null; stock: number;
  categoryId?: string | null; displaySection: 'STANDARD' | 'NEW_ARRIVAL' | 'SPECIAL_OFFER'; status: 'DRAFT' | 'ACTIVE' | 'ARCHIVED'; images: string[];
  category?: { name: string } | null;
  stockAdjustments?: Array<{ id: string; previousStock: number; newStock: number; quantityDelta: number; reason?: string | null; createdAt: string }>;
};
const money = (value: string | number) => new Intl.NumberFormat('en-NG', {
  style: 'currency', currency: 'NGN', maximumFractionDigits: 2,
}).format(Number(value));

const allowedImageTypes = ['image/jpeg', 'image/png', 'image/webp', 'image/avif'];
const maxImageSize = 5 * 1024 * 1024;

const localDateTimeToIso = (value: FormDataEntryValue | null): string | undefined => {
  const raw = String(value || '');
  if (!raw) return undefined;
  const parsed = new Date(raw);
  return Number.isNaN(parsed.getTime()) ? undefined : parsed.toISOString();
};

export default function VendorProductsManager() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [stockDrafts, setStockDrafts] = useState<Record<string, string>>({});
  const [stockReasonDrafts, setStockReasonDrafts] = useState<Record<string, string>>({});
  const [editingProductId, setEditingProductId] = useState<string | null>(null);
  const [editSaving, setEditSaving] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');

  async function loadProducts() {
    const response = await fetch('/api/vendor/products?limit=50', { cache: 'no-store' });
    const data = await response.json();
    if (!response.ok) throw new Error(data.message || 'Unable to load your products.');
    setProducts(data.items ?? []);
    setStockDrafts(Object.fromEntries((data.items ?? []).map((item: Product) => [item.id, String(item.stock)])));
    setStockReasonDrafts(Object.fromEntries((data.items ?? []).map((item: Product) => [item.id, ''])));
  }

  useEffect(() => {
    let active = true;
    Promise.all([
      fetch('/api/categories').then(r => r.json()),
      loadProducts(),
    ]).then(([items]) => {
      if (active && Array.isArray(items)) setCategories(items);
    }).catch(err => {
      if (active) setError(err instanceof Error ? err.message : 'Unable to load your seller workspace.');
    }).finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, []);

  async function uploadProductImages(files: File[]) {
    if (files.length < 3 || files.length > 6) throw new Error('Add at least 3 and no more than 6 product photos.');
    // Validate the complete selection before requesting any signed URLs. This avoids
    // leaving partially uploaded objects behind when a later file is invalid.
    if (files.some(imageFile => !allowedImageTypes.includes(imageFile.type))) {
      throw new Error('Choose JPG, PNG, WebP or AVIF product photos.');
    }
    if (files.some(imageFile => imageFile.size <= 0 || imageFile.size > maxImageSize)) {
      throw new Error('Each product photo must be larger than 0 bytes and no more than 5 MB.');
    }
    const urls: string[] = [];
    for (const imageFile of files) {
      const signingResponse = await fetch('/api/vendor/product-image-upload', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ contentType: imageFile.type, size: imageFile.size }),
      });
      const signing = await signingResponse.json();
      if (!signingResponse.ok) throw new Error(signing.message || 'Unable to prepare a product photo upload.');
      const uploadResponse = await fetch(signing.signedUrl, {
        method: 'PUT', headers: { 'Content-Type': imageFile.type, 'x-upsert': 'false' }, body: imageFile,
      });
      if (!uploadResponse.ok) throw new Error('A product photo upload failed. Check your connection and retry.');
      urls.push(signing.publicUrl);
    }
    return urls;
  }

  async function createProduct(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(''); setMessage(''); setSaving(true);
    const form = event.currentTarget;
    const data = new FormData(form);
    const files = data.getAll('imageFiles').filter((file): file is File => file instanceof File && file.size > 0);
    const payload = {
      name: String(data.get('name') || ''),
      description: String(data.get('description') || ''),
      categoryId: String(data.get('categoryId') || '') || undefined,
      displaySection: String(data.get('displaySection') || 'STANDARD'),
      price: Number(data.get('price')),
      stock: Number(data.get('stock')),
      images: [] as string[],
      status: String(data.get('status') || 'ACTIVE'),
      publishAt: localDateTimeToIso(data.get('publishAt')),
      promotionPrice: String(data.get('promotionPrice') || '') ? Number(data.get('promotionPrice')) : undefined,
      promotionStartsAt: localDateTimeToIso(data.get('promotionStartsAt')),
      promotionEndsAt: localDateTimeToIso(data.get('promotionEndsAt')),
    };
    try {
      payload.images = await uploadProductImages(files);
      const response = await fetch('/api/vendor/products', {
        method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(Array.isArray(result.message) ? result.message.join(' ') : result.message || 'Unable to create product.');
      form.reset();
      setMessage(payload.status === 'ACTIVE' ? 'Product published to your store.' : 'Product saved as a draft.');
      await loadProducts();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to create product.');
    } finally { setSaving(false); }
  }

  async function saveProductEdits(event: FormEvent<HTMLFormElement>, product: Product) {
    event.preventDefault();
    setError(''); setMessage(''); setEditSaving(true);
    const data = new FormData(event.currentTarget);
    const payload: { name: string; description: string; categoryId: string; displaySection: string; price: number; images?: string[]; publishAt?: string | null; promotionPrice?: number | null; promotionStartsAt?: string | null; promotionEndsAt?: string | null } = {
      name: String(data.get('name') || '').trim(),
      description: String(data.get('description') || ''),
      categoryId: String(data.get('categoryId') || ''),
      displaySection: String(data.get('displaySection') || 'STANDARD'),
      price: Number(data.get('price')),
      publishAt: localDateTimeToIso(data.get('publishAt')) ?? null,
      promotionPrice: String(data.get('promotionPrice') || '') ? Number(data.get('promotionPrice')) : null,
      promotionStartsAt: localDateTimeToIso(data.get('promotionStartsAt')) ?? null,
      promotionEndsAt: localDateTimeToIso(data.get('promotionEndsAt')) ?? null,
    };
    const files = data.getAll('imageFiles').filter((file): file is File => file instanceof File && file.size > 0);
    if (payload.name.length < 2 || !Number.isFinite(payload.price) || payload.price <= 0) {
      setError('Enter a product name and a valid price greater than zero.'); setEditSaving(false); return;
    }
    try {
      if (files.length) payload.images = await uploadProductImages(files);
      const response = await fetch(`/api/vendor/products/${encodeURIComponent(product.id)}`, {
        method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(Array.isArray(result.message) ? result.message.join(' ') : result.message || 'Unable to save product changes.');
      setEditingProductId(null);
      setMessage('Product details updated. Your listing remains under your control.');
      await loadProducts();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to save product changes.');
    } finally { setEditSaving(false); }
  }

  async function updateStock(product: Product) {
    setError(''); setMessage('');
    const stock = Number(stockDrafts[product.id]);
    if (!Number.isInteger(stock) || stock < 0) { setError('Enter a valid stock quantity.'); return; }
    try {
      const response = await fetch(`/api/vendor/products/${product.id}/stock`, {
        method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ stock, ...(stockReasonDrafts[product.id]?.trim() ? { reason: stockReasonDrafts[product.id].trim() } : {}) }),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.message || 'Unable to update stock.');
      setMessage('Stock updated.');
      await loadProducts();
    } catch (err) { setError(err instanceof Error ? err.message : 'Unable to update stock.'); }
  }

  async function archive(product: Product) {
    setError(''); setMessage('');
    try {
      const response = await fetch(`/api/vendor/products/${product.id}`, { method: 'DELETE' });
      const result = await response.json();
      if (!response.ok) throw new Error(result.message || 'Unable to archive product.');
      setMessage('Product archived.');
      await loadProducts();
    } catch (err) { setError(err instanceof Error ? err.message : 'Unable to archive product.'); }
  }

  return <div className="vendor-products-layout">
    <section className="vendor-form-panel">
      <div className="vendor-form-heading"><p className="auth-form-audience">Vendor product listing form</p><h2>Add a product</h2><p className="form-legend">Fields marked with a red * are required. Other fields are Optional.</p><p>You control when your products are published, updated or removed from your store. Marketplace administrators may block listings that breach marketplace standards.</p></div>
      <form className="vendor-form" onSubmit={createProduct}>
        <label className="field-required" htmlFor="product-name">Product name</label>
        <input id="product-name" name="name" required minLength={2} maxLength={140} placeholder="Product name" />
        <label className="field-optional" htmlFor="product-category">Category</label>
        <select id="product-category" name="categoryId" defaultValue="">
          <option value="">Choose a category</option>
          {categories.map(item => <option key={item.id} value={item.id}>{item.name}</option>)}
        </select>
        <label className="field-optional" htmlFor="product-display-section">Storefront display section</label>
        <select id="product-display-section" name="displaySection" defaultValue="STANDARD">
          <option value="STANDARD">Regular store listing</option>
          <option value="NEW_ARRIVAL">New arrivals</option>
          <option value="SPECIAL_OFFER">Special offers</option>
        </select>
        <p className="muted">Choose where shoppers can discover this product. Featured placements and flash sales remain separately managed by marketplace administration.</p>
        <label className="field-optional" htmlFor="product-description">Description</label>
        <textarea id="product-description" name="description" rows={3} maxLength={4000} placeholder="Describe your product" />
        <div className="vendor-product-fields">
          <div><label className="field-required" htmlFor="product-price">Price (NGN)</label><input id="product-price" name="price" type="number" required min="0.01" step="0.01" /></div>
          <div><label className="field-required" htmlFor="product-stock">Available stock</label><input id="product-stock" name="stock" type="number" required min="0" step="1" /></div>
        </div>
        <label className="field-required" htmlFor="product-images">Product photos (3–6 required)</label>
        <input id="product-images" name="imageFiles" type="file" accept="image/jpeg,image/png,image/webp,image/avif" multiple required />
        <p className="muted">Choose at least 3 and up to 6 photos. JPG, PNG, WebP or AVIF · Maximum 5 MB each.</p>
        <label htmlFor="product-publication">Publication</label>
        <select id="product-publication" name="status" defaultValue="ACTIVE"><option value="ACTIVE">Publish now</option><option value="DRAFT">Save as draft</option></select>
        <label className="field-optional" htmlFor="product-publish-at">Schedule publication (optional)</label>
        <input id="product-publish-at" name="publishAt" type="datetime-local" />
        <p className="muted">If set, an active listing stays hidden until this date and time.</p>
        <label className="field-optional" htmlFor="product-promotion-price">Promotional price (NGN)</label>
        <input id="product-promotion-price" name="promotionPrice" type="number" min="0.01" step="0.01" placeholder="Leave empty for no promotion" />
        <div className="vendor-product-fields">
          <div><label className="field-optional" htmlFor="product-promotion-start">Promotion starts</label><input id="product-promotion-start" name="promotionStartsAt" type="datetime-local" /></div>
          <div><label className="field-optional" htmlFor="product-promotion-end">Promotion ends</label><input id="product-promotion-end" name="promotionEndsAt" type="datetime-local" /></div>
        </div>
        <p className="muted">Promotional price must be lower than the regular price. Marketplace flash-sale pricing may apply instead when it offers customers a better price.</p>
        <button type="submit" disabled={saving}>{saving ? 'Saving product…' : 'Save product'}</button>
      </form>
    </section>

    <section className="vendor-inventory">
      <div className="vendor-inventory-heading"><h2>Your inventory</h2><span>{products.length} products</span></div>
      {error && <p className="vendor-message vendor-error" role="alert">{error}</p>}
      {message && <p className="vendor-message vendor-success" role="status">{message}</p>}
      {loading ? <div className="vendor-empty">Loading your inventory…</div> : products.length === 0 ? (
        <div className="vendor-empty"><h3>No products yet</h3><p>Add your first product using the form.</p></div>
      ) : <div className="vendor-product-list">
        {products.map(product => <article className="vendor-product-row" key={product.id}>
          <div className="vendor-product-summary">
            <div className="vendor-product-thumb">{product.images?.[0] ? <Image src={product.images[0]} alt="" width={64} height={64} sizes="64px" unoptimized loading="lazy" /> : <span>Item</span>}</div>
            <div><h3>{product.name}</h3><p>{product.category?.name || 'Uncategorised'} · {money(product.price)}{product.promotionPrice != null ? ` · Promo ${money(product.promotionPrice)}` : ''}</p>
              <small className="muted">{product.displaySection === 'NEW_ARRIVAL' ? 'New arrival' : product.displaySection === 'SPECIAL_OFFER' ? 'Special offer' : 'Regular listing'}</small>{product.publishAt && new Date(product.publishAt) > new Date() && <small className="muted">Scheduled for {new Date(product.publishAt).toLocaleString('en-NG')}</small>}<span className={`vendor-status vendor-status-${product.status.toLowerCase()}`}>{product.status}</span><span style={{display:'inline-block',marginLeft:6,padding:'3px 7px',borderRadius:999,fontSize:10,fontWeight:800,background:product.stock===0?'#fee2e2':product.stock<=5?'#fef3c7':'#dcfce7',color:product.stock===0?'#991b1b':product.stock<=5?'#92400e':'#166534'}}>{product.stock===0?'Out of stock':product.stock<=5?'Low stock':'In stock'}</span></div>
          </div>
          <div className="vendor-stock-controls">
            <label htmlFor={`stock-${product.id}`}>Stock quantity</label>
            <input id={`stock-${product.id}`} type="number" min="0" step="1" value={stockDrafts[product.id] ?? String(product.stock)} onChange={e => setStockDrafts(current => ({ ...current, [product.id]: e.target.value }))} />
            <input aria-label={`Reason for stock adjustment for ${product.name}`} type="text" maxLength={500} placeholder="Adjustment reason (optional)" value={stockReasonDrafts[product.id] ?? ''} onChange={e => setStockReasonDrafts(current => ({ ...current, [product.id]: e.target.value }))} />
            <button type="button" onClick={() => updateStock(product)}>Update stock</button>
          </div>
          <details style={{margin:'8px 0 12px',borderTop:'1px solid #e5eaf1',paddingTop:8}}>
            <summary style={{cursor:'pointer',fontSize:12,fontWeight:750}}>Stock adjustment history ({product.stockAdjustments?.length||0})</summary>
            {(product.stockAdjustments||[]).length===0?<p className="muted" style={{fontSize:11}}>No stock adjustments recorded yet.</p>:<ol style={{display:'grid',gap:8,paddingLeft:18,margin:'10px 0'}}>
              {(product.stockAdjustments||[]).map(adjustment=><li key={adjustment.id} style={{fontSize:11,color:'#475569'}}>
                <strong>{adjustment.previousStock} → {adjustment.newStock} units ({adjustment.quantityDelta>0?'+':''}{adjustment.quantityDelta})</strong>
                <span style={{display:'block',color:'#718096'}}>{new Date(adjustment.createdAt).toLocaleString('en-NG')}</span>
                {adjustment.reason&&<span style={{display:'block',color:'#64748b'}}>{adjustment.reason}</span>}
              </li>)}
            </ol>}
          </details>
          <div className="vendor-product-actions">
            <button type="button" className="button-secondary" aria-expanded={editingProductId === product.id} onClick={() => setEditingProductId(current => current === product.id ? null : product.id)}>{editingProductId === product.id ? 'Close editor' : 'Edit details'}</button>
            {product.status !== 'ARCHIVED' && <button type="button" className="button-secondary" onClick={async () => {
              const next = product.status === 'ACTIVE' ? 'DRAFT' : 'ACTIVE';
              const response = await fetch(`/api/vendor/products/${product.id}`, { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ status: next }) });
              const result = await response.json();
              if (!response.ok) { setError(result.message || 'Unable to change publication status.'); return; }
              setMessage(next === 'ACTIVE' ? 'Product published.' : 'Product unpublished.');
              await loadProducts();
            }}>{product.status === 'ACTIVE' ? 'Unpublish' : 'Publish'}</button>}
            {product.status !== 'ARCHIVED' && <button type="button" className="button-danger" onClick={() => archive(product)}>Archive</button>}
          </div>
          {editingProductId === product.id && <form className="vendor-product-edit" onSubmit={event => void saveProductEdits(event, product)}>
            <label className="field-required" htmlFor={`edit-name-${product.id}`}>Product name</label>
            <input id={`edit-name-${product.id}`} name="name" required minLength={2} maxLength={140} defaultValue={product.name} />
            <label className="field-optional" htmlFor={`edit-description-${product.id}`}>Description</label>
            <textarea id={`edit-description-${product.id}`} name="description" rows={3} maxLength={4000} defaultValue={product.description || ''} />
            <label className="field-optional" htmlFor={`edit-category-${product.id}`}>Category</label>
            <select id={`edit-category-${product.id}`} name="categoryId" defaultValue={product.categoryId || ''}>
              <option value="">Uncategorised</option>
              {categories.map(item => <option key={item.id} value={item.id}>{item.name}</option>)}
            </select>
            <label className="field-optional" htmlFor={`edit-display-section-${product.id}`}>Storefront display section</label>
            <select id={`edit-display-section-${product.id}`} name="displaySection" defaultValue={product.displaySection || 'STANDARD'}>
              <option value="STANDARD">Regular store listing</option>
              <option value="NEW_ARRIVAL">New arrivals</option>
              <option value="SPECIAL_OFFER">Special offers</option>
            </select>
            <label className="field-required" htmlFor={`edit-price-${product.id}`}>Price (NGN)</label>
            <input id={`edit-price-${product.id}`} name="price" type="number" required min="0.01" step="0.01" defaultValue={Number(product.price)} />
            <label className="field-optional" htmlFor={`edit-publish-at-${product.id}`}>Schedule publication</label>
            <input id={`edit-publish-at-${product.id}`} name="publishAt" type="datetime-local" defaultValue={product.publishAt ? new Date(new Date(product.publishAt).getTime() - new Date(product.publishAt).getTimezoneOffset() * 60000).toISOString().slice(0,16) : ''} />
            <label className="field-optional" htmlFor={`edit-promo-price-${product.id}`}>Promotional price (NGN)</label>
            <input id={`edit-promo-price-${product.id}`} name="promotionPrice" type="number" min="0.01" step="0.01" defaultValue={product.promotionPrice == null ? '' : Number(product.promotionPrice)} placeholder="No promotion" />
            <div className="vendor-product-fields">
              <div><label className="field-optional" htmlFor={`edit-promo-start-${product.id}`}>Promotion starts</label><input id={`edit-promo-start-${product.id}`} name="promotionStartsAt" type="datetime-local" defaultValue={product.promotionStartsAt ? new Date(new Date(product.promotionStartsAt).getTime() - new Date(product.promotionStartsAt).getTimezoneOffset() * 60000).toISOString().slice(0,16) : ''} /></div>
              <div><label className="field-optional" htmlFor={`edit-promo-end-${product.id}`}>Promotion ends</label><input id={`edit-promo-end-${product.id}`} name="promotionEndsAt" type="datetime-local" defaultValue={product.promotionEndsAt ? new Date(new Date(product.promotionEndsAt).getTime() - new Date(product.promotionEndsAt).getTimezoneOffset() * 60000).toISOString().slice(0,16) : ''} /></div>
            </div>
            <p className="muted">Leave promotional price empty to remove the promotion. Dates are optional; when omitted the promotion is active immediately or until you end it.</p>
            <label className="field-optional" htmlFor={`edit-images-${product.id}`}>Replace product photos (optional)</label>
            <input id={`edit-images-${product.id}`} name="imageFiles" type="file" accept="image/jpeg,image/png,image/webp,image/avif" multiple />
            <p className="muted">If replacing, select 3–6 photos. Leave empty to keep the current photos.</p>
            <p className="muted">Current photos: {product.images?.length ?? 0}</p>
            <button type="submit" disabled={editSaving}>{editSaving ? 'Saving changes…' : 'Save product changes'}</button>
          </form>}
        </article>)}
      </div>}
    </section>
  </div>;
}
