const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const html = fs.readFileSync(path.join(__dirname, '..', 'admin-console/index.html'), 'utf8');
const app = fs.readFileSync(path.join(__dirname, '..', 'admin-console/app.js'), 'utf8');

test('payments workspace exposes stale Paystack payment verification', () => {
  assert.match(html, /id="stale-paystack-list"/);
  assert.match(html, /id="refresh-stale-paystack"/);
  assert.match(app, /api\('\/payments\/admin\/stale-paystack'\)/);
  assert.match(app, /api\('\/payments\/admin\/stale-paystack\/'\+encodeURIComponent\(id\)\+'\/verify'/);
  assert.match(app, /if\(page==='payments'\) \{loadInternationalCardReadiness\(\);loadAlternativeGatewayReadiness\(\);loadManualPayments\(\);loadStalePaystackPayments\(\);/);
  assert.match(app, /Paystack confirms success, NexaMarket will reconcile the payment, order and seller ledger/);
});


test('payments workspace explains international card support and merchant approval requirements', () => {
  assert.match(html, /id="international-card-readiness-content"/);
  assert.match(html, /Foreign card acceptance/);
  assert.match(app, /api\('\/payments\/admin\/international-card-readiness'\)/);
  assert.match(app, /NexaMarket cannot verify the merchant approval flag/);
  assert.match(app, /loadInternationalCardReadiness\(\)/);
});

test('payments workspace distinguishes international card acceptance from USD settlement', () => {
  assert.match(app, /Merchant currency and settlement/);
  assert.match(app, /USD settlement status/);
  assert.match(app, /Do not treat this as enabled until the Paystack Dashboard confirms it/);
});
