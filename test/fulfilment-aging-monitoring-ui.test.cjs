const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const read = file => fs.readFileSync(path.resolve(__dirname, '..', file), 'utf8');

test('seller fulfilment queue shows time spent in the current status', () => {
  const manager = read('src/app/vendor/orders/vendor-orders-manager.tsx');
  assert.match(manager, /statusAgeHours/);
  assert.match(manager, /currentStatusSince/);
  assert.match(manager, /in this stage/);
  assert.match(manager, /Fulfilment queue/);
});

test('Admin Console includes a read-only fulfilment monitoring queue with stage filters', () => {
  const html = read('admin-console/index.html');
  const js = read('admin-console/app.js');
  assert.match(html, /data-page="fulfilment"/);
  assert.match(html, /id="page-fulfilment"/);
  assert.match(html, /id="fulfilment-status"/);
  assert.match(js, /\/orders\/admin\/fulfilment-monitoring/);
  assert.match(js, /statusAgeHours/);
  assert.match(js, /currentStatusSince/);
  assert.match(html, /does not independently establish a breach/);
});

test('Admin fulfilment monitoring shows carrier tracking details and flags passed delivery estimates', () => {
  const js = read('admin-console/app.js');
  assert.match(js, /item\.carrierName/);
  assert.match(js, /item\.trackingNumber/);
  assert.match(js, /item\.trackingUrl/);
  assert.match(js, /item\.estimatedDeliveryAt/);
  assert.match(js, /item\.shippedAt/);
  assert.match(js, /item\.deliveredAt/);
  assert.match(js, /Estimated delivery date passed/);
  assert.match(js, /rel="noopener noreferrer"/);
});
