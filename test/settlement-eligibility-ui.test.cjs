const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const root = path.resolve(__dirname, '..');
const read = file => fs.readFileSync(path.join(root, file), 'utf8');

test('seller payout workspace shows only its authenticated settlement eligibility breakdown', () => {
  const page = read('src/app/vendor/payouts/vendor-payouts-workspace.tsx');
  const route = read('src/app/api/vendor/payouts/eligibility/route.ts');
  assert.match(page, /api\/vendor\/payouts\/eligibility/);
  assert.match(page, /Eligible delivery breakdown/);
  assert.match(page, /eligibility\.shipments\.map/);
  assert.match(route, /vendors\/payouts\/eligibility/);
  assert.match(route, /nexa_session/);
});

test('Admin payout workspace shows aggregate read-only seller eligibility', () => {
  const html = read('admin-console/index.html');
  const script = read('admin-console/app.js');
  assert.match(html, /settlement-eligibility-overview/);
  assert.match(script, /vendors\/admin\/payouts\/eligibility/);
  assert.match(script, /Eligible seller balances/);
  assert.match(script, /Read-only settlement control/i);
});
