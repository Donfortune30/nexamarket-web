const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const html = fs.readFileSync(path.join(__dirname, '..', 'admin-console/index.html'), 'utf8');
const app = fs.readFileSync(path.join(__dirname, '..', 'admin-console/app.js'), 'utf8');

test('Stripe and PayPal are clearly gated in Admin until merchant eligibility and adapters are ready', () => {
  assert.match(html, /data-page="payment-gateways"/);
  assert.match(html, /id="page-payment-gateways"/);
  assert.match(html, /id="alternative-gateway-readiness-content"/);
  assert.match(html, /Stripe &amp; PayPal eligibility/);
  assert.match(app, /api\('\/payments\/admin\/gateway-eligibility'\)/);
  assert.match(app, /page==='payment-gateways'\) loadAlternativeGatewayReadiness\(\)/);
  assert.match(app, /Paystack remains the active route for eligible international cards/);
  assert.match(app, /Stripe and PayPal are not offered to customers/);
});
