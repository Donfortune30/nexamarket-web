const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');

const page = fs.readFileSync('src/app/orders/page.tsx', 'utf8');

test('customer order list shows per-seller delivery progress without opening each order', () => {
  assert.match(page, /type Order = .*vendorOrders\?: Array<\{ id: string; status: string;/);
  assert.match(page, /function FulfilmentSummary/);
  assert.match(page, /Seller fulfilment summary/);
  assert.match(page, /\{delivered\} of \{groups\.length\} seller shipment\(s\) delivered/);
  assert.match(page, /group\.vendor\.name/);
  assert.match(page, /On the way/);
  assert.match(page, /<FulfilmentSummary groups=\{order\.vendorOrders\}/);
});
