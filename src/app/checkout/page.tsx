'use client';

import Link from 'next/link';
import { FormEvent, useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useCart } from '../components/cart-context';
import MoneyDisplay from '../components/money-display';
import { useMarketplacePreferences } from '../components/marketplace-preferences';

type StoreSettings = { bankName?: string | null; bankAccountName?: string | null; bankAccountNumber?: string | null; bankTransferInstructions?: string | null };
type SavedAddress = { id:string; label:string; fullName:string; phone:string; addressLine1:string; addressLine2?:string|null; city:string; state:string; postalCode?:string|null; country:string; deliveryInstructions?:string|null; isDefault:boolean };
type DeliveryMethod = { id:string; methodName:string; fee:number|string; currency:string; minDeliveryDays:number; maxDeliveryDays:number };
type DeliveryQuote = { available:boolean; methods:DeliveryMethod[] };
type CheckoutRewards = { pointsBalance:number; redemptionEnabled:boolean; redemptionTerms?:{pointsPerNaira:number;minimumRedemptionPoints:number;maximumRedemptionPercent:number}|null };
type CouponPreview = { valid:boolean; code:string; discountType:'PERCENTAGE'|'FIXED_AMOUNT'; discountValue:number|string; discountAmount:number|string; subtotal:number|string; estimatedTotal:number|string; message:string };

export default function CheckoutPage() {
  const { t } = useMarketplacePreferences();
  const router = useRouter();
  const { items, ready, count, clear } = useCart();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [savedAddresses,setSavedAddresses]=useState<SavedAddress[]>([]);
  const [storeSettings,setStoreSettings]=useState<StoreSettings>({});
  const [checkoutRewards,setCheckoutRewards]=useState<CheckoutRewards|null>(null);
  const [redeemPoints,setRedeemPoints]=useState(0);
  const [couponCode,setCouponCode]=useState('');
  const [couponPreview,setCouponPreview]=useState<CouponPreview|null>(null);
  const [couponError,setCouponError]=useState('');
  const [couponBusy,setCouponBusy]=useState(false);
  const [paymentMethod,setPaymentMethod]=useState<'PAYSTACK'|'BANK_TRANSFER'|'CASH_ON_DELIVERY'>('PAYSTACK');
  const [selectedAddress,setSelectedAddress]=useState('');
  const [deliveryQuote,setDeliveryQuote]=useState<{status:'idle'|'loading'|'available'|'unavailable'|'error';quote?:DeliveryQuote}>({status:'idle'});
  const [address, setAddress] = useState({
    fullName: '', phone: '', addressLine1: '', addressLine2: '', city: '', state: '', postalCode: '', country: 'Nigeria', deliveryInstructions: '',
  });
  useEffect(()=>{let active=true;fetch('/api/rewards/me',{cache:'no-store'}).then(r=>r.ok?r.json():null).then((data:CheckoutRewards|null)=>{if(active&&data)setCheckoutRewards(data);}).catch(()=>undefined);fetch('/api/store-settings',{cache:'no-store'}).then(r=>r.ok?r.json():null).then((data:StoreSettings|null)=>{if(active&&data)setStoreSettings(data);}).catch(()=>undefined);fetch('/api/addresses',{cache:'no-store'}).then(async response=>{if(!response.ok)return[];return response.json();}).then((data:SavedAddress[])=>{if(!active||!Array.isArray(data))return;setSavedAddresses(data);const preferred=data.find(item=>item.isDefault)||data[0];if(preferred){setSelectedAddress(preferred.id);setAddress({fullName:preferred.fullName,phone:preferred.phone,addressLine1:preferred.addressLine1,addressLine2:preferred.addressLine2||'',city:preferred.city,state:preferred.state,postalCode:preferred.postalCode||'',country:preferred.country,deliveryInstructions:preferred.deliveryInstructions||''});}}).catch(()=>undefined);return()=>{active=false;};},[]);
  useEffect(() => {
    const country = address.country.trim();
    const state = address.state.trim();
    const city = address.city.trim();
    if (!country || !state) { setDeliveryQuote({ status: 'idle' }); return; }
    const controller = new AbortController();
    setDeliveryQuote({ status: 'loading' });
    const timer = window.setTimeout(async () => {
      try {
        const query = new URLSearchParams({ country, state, ...(city ? { city } : {}) });
        const response = await fetch('/api/shipping/quote?' + query.toString(), { cache: 'no-store', signal: controller.signal });
        const data = await response.json();
        if (!response.ok || typeof data.available !== 'boolean' || !Array.isArray(data.methods)) throw new Error('Delivery availability could not be checked.');
        setDeliveryQuote({ status: data.available && data.methods.length > 0 ? 'available' : 'unavailable', quote: data });
      } catch { if (!controller.signal.aborted) setDeliveryQuote({ status: 'error' }); }
    }, 350);
    return () => { window.clearTimeout(timer); controller.abort(); };
  }, [address.country, address.state, address.city]);
  const subtotal = items.reduce((sum, line) => sum + line.product.price * line.quantity, 0);
  const redemptionTerms = checkoutRewards?.redemptionTerms;
  const pointsPerNaira = redemptionTerms?.pointsPerNaira ?? 0;
  const maxDiscountNaira = redemptionTerms ? Math.floor(subtotal * redemptionTerms.maximumRedemptionPercent / 100) : 0;
  const maxRedeemablePoints = pointsPerNaira > 0 ? Math.floor(Math.min(checkoutRewards?.pointsBalance ?? 0, maxDiscountNaira * pointsPerNaira) / pointsPerNaira) * pointsPerNaira : 0;
  const roundedRequestedPoints = pointsPerNaira > 0 ? Math.min(Math.floor(Math.max(0, redeemPoints) / pointsPerNaira) * pointsPerNaira, maxRedeemablePoints) : 0;
  const appliedPreviewPoints = roundedRequestedPoints >= (redemptionTerms?.minimumRedemptionPoints ?? Number.MAX_SAFE_INTEGER) ? roundedRequestedPoints : 0;
  const rewardDiscountPreview = pointsPerNaira > 0 ? appliedPreviewPoints / pointsPerNaira : 0;
  // Keep the same request key across refreshes/retries for an unchanged cart.
  // The cart fingerprint prevents a previous checkout attempt from being reused
  // after the customer changes products or quantities.
  const checkoutFingerprint = JSON.stringify({paymentMethod,address,redeemPoints:appliedPreviewPoints,couponCode:couponPreview?.code||'',items:items.map(line => [line.product.id, line.quantity]).sort(([a], [b]) => String(a).localeCompare(String(b)))});
  const stockValid = items.every(line => line.product.stock >= line.quantity && line.product.stock > 0);
  function update(field: keyof typeof address, value: string) { setSelectedAddress('');setAddress(current => ({ ...current, [field]: value })); }
  function chooseSaved(id:string){setSelectedAddress(id);const selected=savedAddresses.find(item=>item.id===id);if(selected)setAddress({fullName:selected.fullName,phone:selected.phone,addressLine1:selected.addressLine1,addressLine2:selected.addressLine2||'',city:selected.city,state:selected.state,postalCode:selected.postalCode||'',country:selected.country,deliveryInstructions:selected.deliveryInstructions||''});else setAddress({fullName:'',phone:'',addressLine1:'',addressLine2:'',city:'',state:'',postalCode:'',country:'Nigeria',deliveryInstructions:''});}
  async function applyCoupon() {
    setCouponError('');
    setCouponPreview(null);
    if (!couponCode.trim()) { setCouponError('Enter a coupon code first.'); return; }
    setCouponBusy(true);
    try {
      const response=await fetch('/api/coupons/validate',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({code:couponCode.trim().toUpperCase()})});
      const data=await response.json().catch(()=>({}));
      if(!response.ok) throw new Error(typeof data.message==='string'?data.message:'This coupon could not be applied.');
      setCouponPreview(data as CouponPreview);
      setRedeemPoints(0);
      setCouponCode(String(data.code||couponCode).toUpperCase());
    } catch(error) {
      setCouponError(error instanceof Error?error.message:'This coupon could not be applied.');
    } finally { setCouponBusy(false); }
  }
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();setError('');
    if (!stockValid) {setError('One or more products have changed stock availability. Return to your cart and update the quantities.');return;}
    if (deliveryQuote.status === 'unavailable') {setError('Delivery is not available for this address yet. Please choose another destination or contact support.');return;}
    setBusy(true);
    try {
    // Hash the complete checkout intent so address changes cannot reuse an old
    // order key, while raw delivery PII is never written to browser storage.
    const fingerprintBytes = new TextEncoder().encode(checkoutFingerprint);
    const digest = await crypto.subtle.digest('SHA-256', fingerprintBytes);
    const fingerprintHash = Array.from(new Uint8Array(digest), byte => byte.toString(16).padStart(2, '0')).join('');
    const idempotencyStorageKey = `nexamarket_checkout:${fingerprintHash}`;
    let requestKey = '';
    try { requestKey = window.localStorage.getItem(idempotencyStorageKey) || ''; } catch { /* storage may be unavailable */ }
    if (!requestKey) {
      requestKey = crypto.randomUUID();
      try { window.localStorage.setItem(idempotencyStorageKey, requestKey); } catch { /* continue with an in-memory request key */ }
    }
      const response = await fetch('/api/orders', {method:'POST',headers:{'Content-Type':'application/json','Idempotency-Key':requestKey},body:JSON.stringify({shippingAddress:address,paymentMethod,redeemPoints:appliedPreviewPoints,...(couponPreview?{couponCode:couponPreview.code}:{}),...(selectedAddress?{addressId:selectedAddress}:{})})});
      const data = await response.json();
      if (!response.ok) {if(response.status===401)setError('Please sign in before placing your order.');else setError(typeof data.message==='string'?data.message:'We could not place your order. Please review your cart and try again.');return;}
      try { window.localStorage.removeItem(idempotencyStorageKey); } catch { /* order creation already succeeded */ }
      clear();router.push(`/orders/${encodeURIComponent(data.id)}`);
    } catch {setError('We could not reach the order service. You can retry safely without creating a duplicate order.');}
    finally {setBusy(false);}
  }
  if (!ready) return <main className="checkout-page"><p role="status">Preparing checkout…</p></main>;
  if (!items.length) return <main className="checkout-page"><section className="checkout-empty"><h1>Your cart is empty</h1><p>Add products before continuing to checkout.</p><Link className="button" href="/products">Browse products</Link></section></main>;
  return <main className="checkout-page">
    <Link href="/cart" className="cart-back-link">← Back to cart</Link>
    <header className="checkout-heading"><p className="eyebrow">ORDER DETAILS</p><h1>{t('deliveryInfo')}</h1><p>Confirm where your order should be delivered.</p></header>
    <div className="checkout-layout">
      <form className="checkout-form" onSubmit={submit}><p className="auth-form-audience">Customer checkout form</p><p className="form-legend">Fields marked with a red * are required. Other fields are Optional.</p>
        <div className="checkout-form-title"><h2>Delivery address</h2><Link href="/account/addresses">Manage saved addresses</Link></div>
        {savedAddresses.length>0&&<fieldset className="saved-address-options">
          <legend>Delivery address</legend>
          {savedAddresses.map(item=><label className="saved-address-option" key={item.id}>
            <input type="radio" name="deliveryAddress" value={item.id} checked={selectedAddress===item.id} onChange={()=>chooseSaved(item.id)} />
            <span><strong>{item.label}{item.isDefault?' · Default':''}</strong><small>{item.fullName} · {item.phone}</small><small>{item.addressLine1}, {item.city}, {item.state}, {item.country}</small></span>
          </label>)}
          <label className="saved-address-option">
            <input type="radio" name="deliveryAddress" value="new" checked={!selectedAddress} onChange={()=>chooseSaved('')} />
            <span><strong>Use a new address</strong><small>Enter a different delivery address below.</small></span>
          </label>
        </fieldset>}
        <div className="checkout-fields">
          <label className="field-required">Full name<input required maxLength={100} autoComplete="name" value={address.fullName} onChange={e=>update('fullName',e.target.value)} /></label>
          <label className="field-required">Phone number<input required maxLength={30} type="tel" autoComplete="tel" value={address.phone} onChange={e=>update('phone',e.target.value)} /></label>
          <label className="field-required checkout-field-wide">Street address<input required maxLength={200} autoComplete="street-address" value={address.addressLine1} onChange={e=>update('addressLine1',e.target.value)} /></label>
          <label className="field-optional checkout-field-wide">Apartment, suite or landmark<input maxLength={180} value={address.addressLine2} onChange={e=>update('addressLine2',e.target.value)} /></label>
          <label className="field-required">City<input required maxLength={100} autoComplete="address-level2" value={address.city} onChange={e=>update('city',e.target.value)} /></label>
          <label className="field-required">State<input required maxLength={100} autoComplete="address-level1" value={address.state} onChange={e=>update('state',e.target.value)} /></label>
          <label className="field-optional">Postal code<input maxLength={20} value={address.postalCode} onChange={e=>update('postalCode',e.target.value)} /></label>
          <label className="field-required">Country<input required maxLength={80} autoComplete="country-name" value={address.country} onChange={e=>update('country',e.target.value)} /></label>
          <label className="field-optional checkout-field-wide">Delivery instructions<textarea maxLength={300} value={address.deliveryInstructions} onChange={e=>update('deliveryInstructions',e.target.value)} /></label>
        </div>
        <section className="checkout-delivery-quote" aria-live="polite" aria-atomic="true">
          <h2>Delivery estimate</h2><p className="checkout-delivery-admin-note">Delivery times are set by NexaMarket and updated by the marketplace team.</p>
          {deliveryQuote.status === 'idle' && <p>Enter your city and state to check delivery availability.</p>}
          {deliveryQuote.status === 'loading' && <p role="status">Checking delivery options…</p>}
          {deliveryQuote.status === 'error' && <p>We could not check delivery right now. You can still submit; the server will revalidate the address before creating an order.</p>}
          {deliveryQuote.status === 'unavailable' && <p role="alert">Delivery is not currently available for this destination.</p>}
          {deliveryQuote.status === 'available' && deliveryQuote.quote?.methods.map(method => (
            <div className="checkout-summary-item" key={method.id}>
              <span>{method.methodName} · {method.minDeliveryDays}–{method.maxDeliveryDays} days</span>
              <strong><MoneyDisplay amount={Number(method.fee)} /></strong>
            </div>
          ))}
        </section>
        {checkoutRewards?.redemptionEnabled && redemptionTerms && !couponPreview && <section className="checkout-loyalty-redemption" aria-labelledby="checkout-loyalty-heading">
          <div><p className="eyebrow">NEXAMARKET REWARDS</p><h2 id="checkout-loyalty-heading">Use your loyalty points</h2><p>You have <strong>{checkoutRewards.pointsBalance.toLocaleString()} points</strong> available. Every {pointsPerNaira.toLocaleString()} points gives ₦1 off eligible items.</p></div>
          <label htmlFor="checkout-redeem-points">Points to redeem</label>
          <div className="checkout-redeem-controls"><input id="checkout-redeem-points" type="number" inputMode="numeric" min={redemptionTerms.minimumRedemptionPoints} max={maxRedeemablePoints} step={pointsPerNaira} value={redeemPoints || ''} onChange={event=>setRedeemPoints(Math.max(0,Math.min(maxRedeemablePoints,Number.parseInt(event.target.value||'0',10)||0)))} placeholder="Enter points"/><button type="button" onClick={()=>setRedeemPoints(maxRedeemablePoints)} disabled={maxRedeemablePoints<redemptionTerms.minimumRedemptionPoints}>Use maximum</button></div>
          <p className="checkout-loyalty-hint">Minimum redemption: {redemptionTerms.minimumRedemptionPoints.toLocaleString()} points. Maximum discount: {redemptionTerms.maximumRedemptionPercent}% of item subtotal.</p>
          {appliedPreviewPoints>0 && <p className="checkout-loyalty-applied">{appliedPreviewPoints.toLocaleString()} points selected · Estimated discount <strong><MoneyDisplay amount={rewardDiscountPreview}/></strong></p>}
          {maxRedeemablePoints<redemptionTerms.minimumRedemptionPoints && <p className="checkout-loyalty-hint">This order does not currently meet the minimum redemption requirement.</p>}
        </section>}
        <section className="checkout-coupon" aria-labelledby="checkout-coupon-heading">
          <div><p className="eyebrow">NEXAMARKET OFFER</p><h2 id="checkout-coupon-heading">Apply a discount code</h2><p>Enter a coupon code from a NexaMarket promotion.</p></div>
          <div className="checkout-coupon-controls"><input aria-label="Coupon code" value={couponCode} maxLength={40} autoComplete="off" placeholder="Enter coupon code" onChange={event=>{setCouponCode(event.target.value.toUpperCase());setCouponPreview(null);setCouponError('');}}/><button type="button" onClick={applyCoupon} disabled={couponBusy||!couponCode.trim()}>{couponBusy?'Checking…':'Apply code'}</button></div>
          {couponError&&<p className="checkout-error" role="alert">{couponError}</p>}
          {couponPreview&&<div className="checkout-coupon-applied"><span><strong>{couponPreview.code}</strong> applied · {couponPreview.discountType==='PERCENTAGE'?String(couponPreview.discountValue)+'% off':'Fixed discount'}</span><strong>−<MoneyDisplay amount={Number(couponPreview.discountAmount)}/></strong><button type="button" onClick={()=>{setCouponPreview(null);setCouponCode('');setCouponError('');}}>Remove</button></div>}
          {couponPreview&&<p className="checkout-loyalty-hint">Coupon discounts cannot be combined with loyalty point redemption.</p>}
        </section>
        <section className="checkout-payment-methods" aria-labelledby="payment-method-heading">
          <h2 id="payment-method-heading">Payment method</h2>
          <label className="checkout-payment-option"><input type="radio" name="paymentMethod" value="PAYSTACK" checked={paymentMethod==='PAYSTACK'} onChange={()=>setPaymentMethod('PAYSTACK')} /><span><strong>Pay online</strong><small>Choose card, bank transfer or USSD on your NexaMarket order page. Customers outside Nigeria can pay by international Visa, Mastercard or Verve when NexaMarket’s Paystack account has international payments enabled; your bank converts the NGN charge and may apply its own exchange rate or foreign-currency fee. Card entry uses a secure Paystack surface; other supported channels use NexaMarket payment instructions.</small></span></label>
          {storeSettings.bankName&&storeSettings.bankAccountName&&storeSettings.bankAccountNumber&&<label className="checkout-payment-option"><input type="radio" name="paymentMethod" value="BANK_TRANSFER" checked={paymentMethod==='BANK_TRANSFER'} onChange={()=>setPaymentMethod('BANK_TRANSFER')} /><span><strong>Direct bank transfer</strong><small>Transfer to the marketplace account and submit your bank reference. Admin verification is required before seller fulfilment.</small></span></label>}
          <label className="checkout-payment-option"><input type="radio" name="paymentMethod" value="CASH_ON_DELIVERY" checked={paymentMethod==='CASH_ON_DELIVERY'} onChange={()=>setPaymentMethod('CASH_ON_DELIVERY')} /><span><strong>Cash on delivery (COD)</strong><small>Pay when your order is delivered.</small></span></label>
        </section>
        <div className="checkout-notice"><strong>{paymentMethod==='PAYSTACK'?'Pay securely online':paymentMethod==='BANK_TRANSFER'?'Bank transfer requires verification':'Pay when your order arrives'}</strong><span>{paymentMethod==='PAYSTACK'?'You will complete secure payment from your NexaMarket order page. Your order is released only after the backend verifies payment.':paymentMethod==='BANK_TRANSFER'?'Your order will remain on hold until the marketplace verifies the funds. Do not transfer to any account other than the details shown on your order page.':'The seller can prepare and deliver your order. Cash collection is confirmed separately by marketplace administration.'}</span></div>
        {error && <p className="checkout-error" role="alert">{error} {error.includes('sign in') && <Link href="/login">Sign in</Link>}</p>}
        <button className="checkout-submit" type="submit" disabled={busy || !stockValid}>{busy ? 'Submitting request…' : t('submitOrder')}</button>
      </form>
      <aside className="checkout-summary"><h2>{t('orderSummary')}</h2><p>{count} {count === 1 ? 'item' : 'items'} from {new Set(items.map(item=>item.product.vendorSlug)).size} seller(s)</p>{items.map(({product,quantity})=><div className="checkout-summary-item" key={product.id}><span>{product.name} × {quantity}</span><strong><MoneyDisplay amount={product.price*quantity} /></strong></div>)}<div className="checkout-summary-total"><span>Items subtotal</span><strong><MoneyDisplay amount={subtotal} /></strong></div>{rewardDiscountPreview>0&&<div className="checkout-summary-total"><span>Loyalty points discount</span><strong>−<MoneyDisplay amount={rewardDiscountPreview}/></strong></div>}{couponPreview&&<div className="checkout-summary-total"><span>Coupon ({couponPreview.code})</span><strong>−<MoneyDisplay amount={Number(couponPreview.discountAmount)}/></strong></div>}<div className="checkout-summary-total"><span>Delivery</span><strong>{deliveryQuote.status === "available" && deliveryQuote.quote?.methods[0] ? <MoneyDisplay amount={Number(deliveryQuote.quote.methods[0].fee)} /> : deliveryQuote.status === "loading" ? "Checking…" : deliveryQuote.status === "unavailable" ? "Unavailable" : "Confirmed at order creation"}</strong></div>
        {deliveryQuote.status === "available" && deliveryQuote.quote?.methods[0] && <div className="checkout-summary-total"><span>Estimated total</span><strong><MoneyDisplay amount={subtotal + Number(deliveryQuote.quote.methods[0].fee) - rewardDiscountPreview - Number(couponPreview?.discountAmount||0)} /></strong></div>}
        <small>Final delivery charges are revalidated by the marketplace when your order is created.</small></aside>
    </div>
  </main>;
}
