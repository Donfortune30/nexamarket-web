const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const storefront = fs.readFileSync(path.join(__dirname, '..', 'src/app/page.tsx'), 'utf8');
const admin = fs.readFileSync(path.join(__dirname, '..', 'admin-console/app.js'), 'utf8');

test('storefront brand label strips accidental escaped newline markers', () => {
  assert.match(storefront, /const storeName = .*\.replace\(/);
  assert.ok(storefront.includes('aria-label={`${storeName} home`}>{storeName}</Link>'));
});

test('MFA session activation reuses verified admin identity without another profile request', () => {
  const activation = admin.match(/async function activateAdminSession\(session\) \{[\s\S]*?\n  \}/)?.[0] || '';
  assert.match(activation, /session\?\.user/);
  assert.match(activation, /user\?\.role !== 'ADMIN'/);
  assert.match(activation, /openApp\(user\)/);
  assert.doesNotMatch(activation, /api\(['"]\/auth\/me/);
});

test('admin refresh clears credentials only for an explicitly rejected refresh token', () => {
  const start = admin.indexOf("if (response.status === 401 && refreshToken)");
  const end = admin.indexOf("const data = await response.json()", start);
  const refresh = admin.slice(start, end);
  const rejected = refresh.slice(refresh.indexOf("if (rotated.status === 401)"), refresh.indexOf("if (!rotated.ok"));
  const unavailable = refresh.slice(refresh.indexOf("if (!rotated.ok"), refresh.indexOf("token=session.accessToken"));
  assert.match(rejected, /signOut\(/);
  assert.doesNotMatch(unavailable, /signOut\(/);
  assert.match(unavailable, /session has been preserved/);
  assert.doesNotMatch(refresh.slice(refresh.indexOf("} catch(error)")), /signOut\(/);
});
