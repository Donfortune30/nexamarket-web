# NexaMarket Admin Console

A separately deployed, mobile-responsive administrator website for NexaMarket. It authenticates directly against the NexaMarket API and verifies the ADMIN role before displaying any operational data.

## Deployment
- Render service type: Static Site
- Repository: `Donfortune30/nexamarket-web`
- Branch: `main`
- Root directory: `admin-console`
- Build command: `test -f index.html && test -f app.js && test -f styles.css`
- Publish directory: `.`

## API connection
The console uses `https://nexamarket-api.onrender.com/api/v1` by default. Set `window.NEXAMARKET_API_BASE` before loading `app.js` if the API origin changes.

The API must allow the console's exact HTTPS origin in its `WEB_ORIGIN` comma-separated CORS allowlist. Administrator login is role-gated by the API; non-admin users are rejected. The short-lived bearer token is stored in sessionStorage and cleared on sign-out or an expired session.

## Current operational modules
- Overview: vendor application counts and order count.
- Vendor governance: review, approve/reject, suspend/reinstate, and status history.
- Order oversight: read-only order and payment status visibility, with full-refund review initiation for successfully paid orders.
- Payment operations: manual bank-transfer/COD verification and an audited full-refund queue. Refund completion requires an externally issued refund reference; the console does not initiate money movement.

No payment, payout, refund, or shipping action is simulated by this console.
