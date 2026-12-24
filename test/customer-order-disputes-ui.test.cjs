const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');

const component = fs.readFileSync('src/app/orders/[id]/order-issue-report.tsx', 'utf8');
const proxy = fs.readFileSync('src/app/api/orders/[id]/cases/route.ts', 'utf8');
const detail = fs.readFileSync('src/app/orders/[id]/page.tsx', 'utf8');

test('customer order issue UI uses the same-origin authenticated proxy', () => {
  assert.match(component, /fetch\(\`\/api\/orders\//);
  assert.match(proxy, /nexa_session/);
  assert.match(proxy, /api\/v1\/orders\//);
  assert.match(proxy, /method: 'POST'/);
});

test('customer order issue UI supports delivery and item disputes with status display', () => {
  assert.match(component, /CUSTOMER_DISPUTE/);
  assert.match(component, /DELIVERY_EXCEPTION/);
  assert.match(component, /IN_REVIEW/);
  assert.match(component, /Marketplace resolution/);
  assert.match(detail, /OrderIssueReport/);
});
