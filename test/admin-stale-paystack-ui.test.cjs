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
  assert.match(app, /if\(page==='payments'\) \{loadManualPayments\(\);loadStalePaystackPayments\(\);/);
  assert.match(app, /Paystack confirms success, NexaMarket will reconcile the payment, order and seller ledger/);
});
