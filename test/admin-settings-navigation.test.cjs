const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const html = fs.readFileSync(path.join(__dirname, '..', 'admin-console/index.html'), 'utf8');
const app = fs.readFileSync(path.join(__dirname, '..', 'admin-console/app.js'), 'utf8');

test('admin settings and security are directly accessible from the sidebar', () => {
  assert.match(html, /data-page="profile"><span class="nav-icon">♙<\/span> Admin Settings &amp; Security/);
  assert.match(html, /id="page-profile"/);
  assert.match(html, /id="admin-mfa-status"/);
  assert.match(html, /id="admin-password-form"/);
  assert.match(app, /if\(page==='profile'\) loadAdminProfile\(\)/);
  assert.match(app, /api\('\/auth\/admin-mfa\/status'\)/);
});
