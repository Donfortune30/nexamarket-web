const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const read = file => fs.readFileSync(path.join(__dirname, '..', file), 'utf8');
const adminHtml = read('admin-console/index.html');
const adminApp = read('admin-console/app.js');
const customerSupport = read('src/app/support/page.tsx');

test('support inbox and support contact settings are separate Support workspaces', () => {
  assert.match(adminHtml, /data-page="support">[\s\S]*?Support inbox/);
  assert.match(adminHtml, /data-page="support-contacts">[\s\S]*?Support email &amp; phone/);
  assert.match(adminHtml, /id="page-support"/);
  assert.match(adminHtml, /id="page-support-contacts"/);
  assert.match(adminHtml, /id="support-contact-form"/);
  assert.doesNotMatch(adminHtml, /id="store-support-email"/);
  assert.doesNotMatch(adminHtml, /id="store-support-phone"/);
  assert.match(adminApp, /if\(page==='support'\)[\s\S]*?loadSupport\(\)/);
  assert.match(adminApp, /if\(page==='support-contacts'\) loadSupportContactSettings\(\)/);
  assert.match(adminApp, /supportEmail:email\|\|null/);
  assert.match(adminApp, /supportPhone:phone\|\|null/);
});

test('customer support page displays configured public email and phone contacts', () => {
  assert.match(customerSupport, /fetch\('\/api\/store-settings'/);
  assert.match(customerSupport, /supportContacts\.supportEmail/);
  assert.match(customerSupport, /supportContacts\.supportPhone/);
  assert.match(customerSupport, /mailto:/);
  assert.match(customerSupport, /tel:/);
});

test('Support is a collapsible navigation group with two independent pages', () => {
  assert.match(adminHtml, /id="support-nav-toggle"[^>]*>[\s\S]*?Support/);
  assert.match(adminHtml, /id="support-nav-menu"[^>]*hidden/);
  assert.match(adminHtml, /data-page="support">[\s\S]*?Support inbox/);
  assert.match(adminHtml, /data-page="support-contacts">[\s\S]*?Support email &amp; phone/);
  assert.doesNotMatch(adminHtml, /class="workspace-label">SUPPORT<\/div>/);
  assert.match(adminApp, /navGroups\.forEach\(group=>group\.toggle\.addEventListener/);
  assert.match(adminApp, /support:\['support','support-contacts'\]/);
  assert.match(adminApp, /closeAllNavGroups\\(\\)/);
});
test('administrator profile and security actions live in the account-name dropdown', () => {
  assert.doesNotMatch(adminHtml, /data-page="profile"[^>]*>[^<]*Admin Settings/);
  assert.match(adminHtml, /id="admin-account-menu"[\s\S]*?Admin profile settings/);
  assert.match(adminHtml, /Edit \/ update profile/);
  assert.match(adminHtml, /Reset \/ change admin password/);
  assert.match(adminHtml, /Admin settings &amp; security/);
  assert.match(adminHtml, /id="admin-password-form"/);
  assert.match(adminHtml, /data-page="admin-profile"/);
  assert.match(adminHtml, /data-page="admin-edit-profile"/);
  assert.match(adminHtml, /data-page="admin-password"/);
  assert.match(adminHtml, /data-page="admin-security"/);
  assert.match(adminHtml, /data-page="admin-appearance"/);
});
