const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const read = file => fs.readFileSync(path.resolve(__dirname, '..', file), 'utf8');

test('checkout loads authenticated reward terms and previews a capped points discount', () => {
  const page = read('src/app/checkout/page.tsx');
  assert.match(page, /fetch\('\/api\/rewards\/me'/);
  assert.match(page, /pointsPerNaira/);
  assert.match(page, /maximumRedemptionPercent/);
  assert.match(page, /Use your loyalty points/);
  assert.match(page, /Use maximum/);
  assert.match(page, /Loyalty points discount/);
  assert.match(page, /minimumRedemptionPoints/);
});

test('checkout includes selected points in the idempotency fingerprint and order request', () => {
  const page = read('src/app/checkout/page.tsx');
  assert.match(page, /redeemPoints:appliedPreviewPoints/);
  assert.match(page, /redeemPoints:appliedPreviewPoints/);
  assert.match(page, /\/api\/orders/);
});

test('Admin Console can configure and activate redemption after checkout safeguards ship', () => {
  const html = read('admin-console/index.html');
  const js = read('admin-console/app.js');
  assert.match(html, /id="rewards-redemption-enabled" type="checkbox"/);
  assert.match(js, /redemptionEnabled:\$\('rewards-redemption-enabled'\)\.checked/);
  assert.match(js, /payload\.redemptionEnabled/);
  assert.match(js, /pointsPerNaira<1/);
});

test('order details disclose the points deduction and applied reward discount', () => {
  const page = read('src/app/orders/[id]/page.tsx');
  assert.match(page, /rewardDiscount/);
  assert.match(page, /pointsRedeemed/);
  assert.match(page, /Loyalty points discount/);
});
