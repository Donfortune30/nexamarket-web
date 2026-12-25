const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const read = file => fs.readFileSync(path.resolve(__dirname, '..', file), 'utf8');

test('customer order details expose return and exchange requests only for delivered shipments', () => {
  const page = read('src/app/orders/[id]/page.tsx');
  const panel = read('src/app/orders/[id]/return-request-panel.tsx');
  assert.match(page, /ReturnRequestPanel/);
  assert.match(page, /group\.status === 'DELIVERED'/);
  assert.match(panel, /vendorOrderId/);
  assert.match(panel, /Submit .* request/);
  assert.match(panel, /I have dispatched the item/);
  assert.match(panel, /does not initiate a refund or payment/);
});

test('customer and seller workspaces expose scoped return history and actions', () => {
  const customer = read('src/app/account/returns/return-history.tsx');
  const seller = read('src/app/vendor/returns/vendor-returns-workspace.tsx');
  assert.match(customer, /\/api\/orders\/returns/);
  assert.match(customer, /Audit history/);
  assert.match(seller, /\/api\/vendor\/returns/);
  assert.match(seller, /Approve request/);
  assert.match(seller, /Reject request/);
  assert.match(seller, /Confirm item received/);
});

test('Admin console provides a dedicated return queue with audited status progression', () => {
  const html = read('admin-console/index.html');
  const js = read('admin-console/app.js');
  assert.match(html, /data-page="returns"/);
  assert.match(html, /id="page-returns"/);
  assert.match(html, /id="return-request-list"/);
  assert.match(js, /\/orders\/admin\/returns/);
  assert.match(js, /data-return-update/);
  assert.match(js, /EXCHANGE_COMPLETED/);
  assert.match(html, /does not create refund requests/);
});

test('return API proxies keep requests authenticated and use the server API', () => {
  for (const file of [
    'src/app/api/orders/returns/route.ts',
    'src/app/api/orders/[id]/vendor-orders/[vendorOrderId]/returns/route.ts',
    'src/app/api/orders/returns/[returnId]/dispatch/route.ts',
    'src/app/api/vendor/returns/route.ts',
    'src/app/api/vendor/returns/[id]/route.ts',
  ]) {
    const source = read(file);
    assert.match(source, /nexa_session/);
    assert.match(source, /Authorization/);
    assert.match(source, /getApiBaseUrl/);
  }
});
