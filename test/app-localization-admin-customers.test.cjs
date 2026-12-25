const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const root = path.resolve(__dirname, '..');
const read = file => fs.readFileSync(path.join(root, file), 'utf8');

test('storefront has no manual language or currency selector', () => {
  const layout = read('src/app/layout.tsx');
  const preferences = read('src/app/components/marketplace-preferences.tsx');
  assert.doesNotMatch(layout, /MarketplacePreferencesBar/);
  assert.match(preferences, /restcountries\.com\/v3\.1\/alpha/);
  assert.match(preferences, /data\.rates/);
  assert.match(preferences, /export function MarketplacePreferencesBar\(\) \{ return null; \}/);
});

test('phone storefront typography is slightly larger and easier to read', () => {
  const styles = read('src/app/humanized.css');
  assert.match(styles, /@media\(max-width:820px\)/);
  assert.match(styles, /body\{font-size:16px\}/);
  assert.match(styles, /input,select,textarea,button,.button\{font-size:15px\}/);
});

test('admin dashboard displays the registered customer total', () => {
  const html = read('admin-console/index.html');
  const js = read('admin-console/app.js');
  assert.match(html, /id="metric-customers"/);
  assert.match(html, /Registered customers/);
  assert.match(js, /users\/admin\/customers\/summary/);
  assert.match(js, /metric-customers/);
});

test('admin customer account supports profile editing and secure password reset email', () => {
  const js = read('admin-console/app.js');
  assert.match(js, /data-customer-edit-form/);
  assert.match(js, /data-customer-reset/);
  assert.match(js, /auth\/admin\/customers\/.*password-reset/);
  assert.match(js, /Send password reset email/);
});


test('admin customer profile editor cannot bypass phone OTP verification', () => {
  const js = read('admin-console/app.js');
  assert.doesNotMatch(js, /<input name="phone" type="tel"/);
  assert.doesNotMatch(js, /phone:form\.querySelector\('\[name="phone"\]'\)/);
});

test('admin dashboard reports registered sellers separately and filters customer versus seller accounts', () => {
  const html = read('admin-console/index.html');
  const js = read('admin-console/app.js');
  assert.match(html, /id="metric-customers"/);
  assert.match(html, /id="metric-sellers"/);
  assert.match(html, /id="customer-role"/);
  assert.match(html, /Registered sellers/);
  assert.match(js, /customerSummary\.sellersTotal/);
  assert.match(js, /params\.set\('role',\$\('customer-role'\)\.value\)/);
  assert.match(js, /Account suspended and audit history recorded/);
});
