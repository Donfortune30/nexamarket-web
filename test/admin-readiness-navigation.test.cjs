const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

// Readiness shortcuts must only navigate to configuration workspaces; they never apply settings.
const app = fs.readFileSync(path.join(__dirname, '..', 'admin-console/app.js'), 'utf8');

test('launch readiness checks link to the relevant admin workspace', () => {
  assert.match(app, /'approved-vendors':'vendors'/);
  assert.match(app, /'active-products':'products'/);
  assert.match(app, /'delivery-coverage':'shipping-rates'/);
  assert.match(app, /'bank-transfer':'store-settings'/);
  assert.match(app, /'commission-policy':'store-settings'/);
  assert.match(app, /'settlement-ledger':'payments'/);
  assert.match(app, /Paystack mode:/);
  assert.match(app, /Sandbox credentials:/);
  assert.match(app, /Paystack transfers disabled in test mode/);
  assert.match(app, /paystackLiveEnabled=readiness\.payments\?\.paystackLiveConfigured===true/);
  assert.match(app, /'support-contact':'support-contacts'/);
  assert.match(app, /launch-readiness-checks'\)\.addEventListener\('click'/);
  assert.match(app, /navigate\(button\.dataset\.readinessPage\)/);
});
