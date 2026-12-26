const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const root = path.join(__dirname, '..');
const html = fs.readFileSync(path.join(root, 'admin-console/index.html'), 'utf8');
const app = fs.readFileSync(path.join(root, 'admin-console/app.js'), 'utf8');

test('Admin Console exposes Sendbox configuration without rendering secret values', () => {
  assert.match(html, /page-carrier-settings/);
  assert.match(html, /SENDBOX_API_KEY/);
  assert.match(html, /Environment Variables/);
  assert.doesNotMatch(html, /type="password"[^>]*sendbox/i);
});

test('carrier admin page wires quote, booking and tracking actions to protected API routes', () => {
  assert.match(app, /shipping\/admin\/carriers\/sendbox\/status/);
  assert.match(app, /shipping\/admin\/carriers\/sendbox\/quotes/);
  assert.match(app, /shipping\/admin\/carriers\/sendbox\/shipments/);
  assert.match(app, /data-carrier-book/);
  assert.match(app, /data-carrier-track/);
});

test('Admin Console clearly warns when Sendbox returns a drafted shipment', () => {
  assert.match(app, /result\.requiresWalletFunding/);
  assert.match(app, /Fund the Sendbox wallet/);
  assert.match(app, /order advances only when Sendbox reports pickup or transit/);
});

test('Admin Console explains protected Sendbox webhook setup and reports readiness', () => {
  assert.match(html, /SENDBOX_WEBHOOK_SECRET/);
  assert.match(html, /SENDBOX_WEBHOOK_BASE_URL/);
  assert.match(app, /result\.webhookConfigured/);
  assert.match(app, /Webhook protected and ready/);
  assert.match(app, /Webhook secret not configured/);
});

test('Admin Console can provision a URL-safe Sendbox webhook secret through protected Render environment management', () => {
  assert.match(html, /generate-sendbox-webhook-secret/);
  assert.match(app, /crypto\.getRandomValues\(bytes\)/);
  assert.match(app, /env-vars\/SENDBOX_WEBHOOK_SECRET/);
  assert.match(app, /deploy:true/);
  assert.match(html, /secret is never displayed or saved in this browser/);
});

test('Sendbox webhook secret rotation warns that previous shipment callback URLs are replaced', () => {
  assert.match(app, /Existing shipments using the previous callback URL may stop sending automatic updates/);
});
