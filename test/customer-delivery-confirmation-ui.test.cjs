const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');

const page = fs.readFileSync('src/app/orders/[id]/page.tsx', 'utf8');
const component = fs.readFileSync('src/app/orders/[id]/delivery-confirmation.tsx', 'utf8');
const route = fs.readFileSync('src/app/api/orders/[id]/vendor-orders/[vendorOrderId]/confirm-delivery/route.ts', 'utf8');

test('customer delivery confirmation is shown on each seller shipment and reflects audit history', () => {
  assert.match(page, /<DeliveryConfirmation orderId=\{order\.id\}/);
  assert.match(page, /Customer confirmed receipt of this shipment/);
  assert.match(component, /Confirm delivery/);
  assert.match(component, /Delivery confirmed/);
});

test('delivery confirmation uses a same-origin authenticated server proxy', () => {
  assert.match(component, /fetch\(\`\/api\/orders\//);
  assert.match(route, /nexa_session/);
  assert.match(route, /Authorization: \`Bearer \$\{token\}\`/);
  assert.match(route, /method: 'POST'/);
});
