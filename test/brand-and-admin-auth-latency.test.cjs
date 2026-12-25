const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const storefront = fs.readFileSync(path.join(__dirname, '..', 'src/app/page.tsx'), 'utf8');
const admin = fs.readFileSync(path.join(__dirname, '..', 'admin-console/app.js'), 'utf8');

test('storefront brand removes accidental escaped newline prefixes', () => {
  assert.match(storefront, /storeSettings\.storeName \|\| 'NexaMarket'\)\.replace\(\/\^\(\?:\\\\\[nr\]\|\\s\)\+\/i/);
  assert.match(storefront, /aria-label=\{\$\{storeName\} home\}>\{storeName\}<\/Link>/);
});

test('MFA session activation reuses verified admin identity without another profile request', () => {
  const activation = admin.match(/async function activateAdminSession\(session\) \{[\s\S]*?\n  \}/)?.[0] || '';
  assert.match(activation, /session\?\.user/);
  assert.match(activation, /user\?\.role !== 'ADMIN'/);
  assert.match(activation, /openApp\(user\)/);
  assert.doesNotMatch(activation, /api\(['"]\/auth\/me/);
});
