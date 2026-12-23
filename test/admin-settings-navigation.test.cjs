const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const html = fs.readFileSync(path.join(__dirname, '..', 'admin-console/index.html'), 'utf8');
const app = fs.readFileSync(path.join(__dirname, '..', 'admin-console/app.js'), 'utf8');

test('each administrator account dropdown item opens its own dedicated workspace', () => {
  const menuStart = html.indexOf('id="admin-account-menu"');
  const menuEnd = html.indexOf('id="account-menu-signout"', menuStart);
  const menu = html.slice(menuStart, menuEnd);
  for (const page of ['admin-profile', 'admin-edit-profile', 'admin-password', 'admin-security', 'admin-appearance']) {
    assert.match(menu, new RegExp('data-page="' + page + '"'));
    assert.match(html, new RegExp('id="page-' + page + '"'));
  }
  assert.match(html, /id="admin-profile-summary-name"/);
  assert.match(html, /id="admin-profile-summary-email"/);
  assert.match(html, /id="admin-profile-form"/);
  assert.match(html, /id="admin-password-form"/);
  assert.match(html, /id="admin-mfa-status"/);
  assert.match(html, /id="admin-theme"/);
  assert.match(html, /id="admin-density"/);
  assert.doesNotMatch(menu, /data-profile-target/);
  assert.match(app, /if\(\['admin-profile','admin-edit-profile','admin-password','admin-security','admin-appearance'\]\.includes\(page\)\) loadAdminProfile\(\)/);
  assert.match(app, /api\('\/auth\/admin-mfa\/status'\)/);
});

test('password reset workspace contains only the password change form', () => {
  const page = html.slice(html.indexOf('id="page-admin-password"'), html.indexOf('id="page-admin-security"'));
  assert.match(page, /id="admin-password-form"/);
  assert.match(page, /id="admin-current-password"/);
  assert.match(page, /id="admin-new-password"/);
  assert.match(page, /id="admin-confirm-password"/);
  assert.doesNotMatch(page, /admin-profile-form|admin-mfa-status|admin-theme/);
});

test('profile editing, MFA security and appearance controls are separated', () => {
  const edit = html.slice(html.indexOf('id="page-admin-edit-profile"'), html.indexOf('id="page-admin-password"'));
  const security = html.slice(html.indexOf('id="page-admin-security"'), html.indexOf('id="page-admin-appearance"'));
  const appearance = html.slice(html.indexOf('id="page-admin-appearance"'), html.indexOf('<footer class="app-footer"'));
  assert.match(edit, /id="admin-profile-form"/);
  assert.doesNotMatch(edit, /admin-password-form|admin-mfa-status|admin-theme/);
  assert.match(security, /id="admin-mfa-status"/);
  assert.doesNotMatch(security, /admin-profile-form|admin-password-form|admin-theme/);
  assert.match(appearance, /id="admin-theme"/);
  assert.match(appearance, /id="admin-density"/);
  assert.doesNotMatch(appearance, /admin-profile-form|admin-password-form|admin-mfa-status/);
});
