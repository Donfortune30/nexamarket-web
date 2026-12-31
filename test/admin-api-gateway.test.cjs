const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');

const html = fs.readFileSync('admin-console/index.html', 'utf8');
const app = fs.readFileSync('admin-console/app.js', 'utf8');
const css = fs.readFileSync('admin-console/styles.css', 'utf8');

test('Admin Console exposes the Nexa API Gateway page in Marketplace settings', () => {
  assert.match(html, /data-page="api-gateway"/);
  assert.match(html, /id="page-api-gateway"/);
  assert.match(app, /'api-gateway'\]\.includes\(page\)/);
  assert.match(app, /if\(page==='api-gateway'\) loadApiGateway\(\)/);
});

test('API Gateway UI uses authenticated API endpoints for keys and webhook delivery', () => {
  for (const route of [
    '/admin/api-gateway/overview',
    '/admin/api-gateway/keys',
    '/admin/api-gateway/webhooks',
    '/admin/api-gateway/webhook-deliveries',
    '/admin/api-gateway/webhooks/',
    '/admin/api-gateway/keys/'
  ]) assert.ok(app.includes(route), 'Missing API route ' + route);
  assert.match(app, /data-gateway-delivery-retry/);
  assert.match(app, /data-gateway-webhook-action/);
  assert.match(app, /data-gateway-key-action/);
});

test('one-time API and webhook secrets are displayed with copy controls', () => {
  assert.match(app, /showGatewaySecret\(/);
  assert.match(app, /navigator\.clipboard\.writeText\(secret\)/);
  assert.match(html, /signing secret is displayed only once/);
});

test('API Gateway dashboard remains responsive on mobile layouts', () => {
  assert.match(css, /\.gateway-stats\{grid-template-columns:repeat\(2/);
  assert.match(css, /\.gateway-grid\{grid-template-columns:1fr\}/);
});
