const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const root = path.resolve(__dirname, '..');
const read = file => fs.readFileSync(path.join(root, file), 'utf8');

test('customer order details allow a refund request only after successful payment', () => {
  const page = read('src/app/orders/[id]/page.tsx');
  assert.match(page, /order\.payment\?\.status === 'SUCCESS' && order\.status !== 'REFUNDED'/);
  assert.match(page, /Submit refund request/);
  assert.ok(page.includes('useState<RefundRequest | null>(null)'));
  assert.ok(page.includes('refundRequest ? <div role="status"'));
  assert.ok(page.includes('refundRequest.status'));
  assert.match(page, /refundRequest\.status/);
  assert.match(page, /refundReason\.trim\(\)\.length < 5/);
  assert.match(page, /refundRequest\.resolutionNote/);
  assert.match(page, /refund-request/);
});

test('customer refund proxy uses the authenticated same-origin session and forwards safe methods', () => {
  const route = read('src/app/api/payments/orders/[orderId]/refund-request/route.ts');
  assert.match(route, /cookies\(\)/);
  assert.match(route, /nexa_session/);
  assert.match(route, /Authorization:/);
  assert.match(route, /api\/v1\/payments\/orders/);
  assert.match(route, /export async function GET/);
  assert.match(route, /export async function POST/);
  assert.match(route, /cache: 'no-store'/);
});
