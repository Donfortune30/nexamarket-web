const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const read = file => fs.readFileSync(path.resolve(__dirname, '..', file), 'utf8');

test('customer checkout validates a coupon and submits only the server-approved code', () => {
  const page=read('src/app/checkout/page.tsx');
  assert.match(page,/fetch\('\/api\/coupons\/validate'/);
  assert.match(page,/Apply a discount code/);
  assert.match(page,/couponPreview\?\{couponCode:couponPreview\.code\}/);
  assert.match(page,/Coupon \(/);
  assert.match(page,/Coupon discounts cannot be combined with loyalty point redemption/);
  assert.match(page,/couponCode:couponPreview\?\.code/);
});

test('Admin Console exposes coupon creation, editing, activation and usage history', () => {
  const html=read('admin-console/index.html');
  const js=read('admin-console/app.js');
  assert.match(html,/data-page="coupons"/);
  assert.match(html,/id="page-coupons"/);
  assert.match(html,/id="coupon-form"/);
  assert.match(js,/async function loadCoupons/);
  assert.match(js,/data-coupon-edit/);
  assert.match(js,/data-coupon-toggle/);
  assert.match(js,/data-coupon-redemptions/);
  assert.match(js,/\/coupons\/admin/);
});

test('order detail and receipt disclose coupon savings separately from loyalty redemption', () => {
  const detail=read('src/app/orders/[id]/page.tsx');
  const receipt=read('src/app/orders/[id]/receipt/page.tsx');
  assert.match(detail,/couponDiscount/);
  assert.match(detail,/Coupon discount/);
  assert.match(receipt,/couponDiscount/);
  assert.match(receipt,/Coupon discount/);
});
