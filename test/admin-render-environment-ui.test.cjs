const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');

const html = fs.readFileSync('admin-console/index.html', 'utf8');
const app = fs.readFileSync('admin-console/app.js', 'utf8');
const css = fs.readFileSync('admin-console/styles.css', 'utf8');

test('Admin Console exposes a dedicated environment variables page in Marketplace settings', () => {
  assert.match(html, /data-page="environment-variables"/);
  assert.match(html, /id="page-environment-variables"/);
  assert.match(html, /id="render-api-key"/);
  assert.match(html, /id="render-env-key"/);
  assert.match(html, /id="render-env-value"/);
});

test('environment manager uses authenticated API endpoints and never renders secret values', () => {
  assert.match(app, /\/admin\/integrations\/render\/connection/);
  assert.match(app, /\/admin\/integrations\/render\/services/);
  assert.match(app, /Value hidden for security/);
  assert.match(html, /id="render-env-value" type="password"/);
  assert.match(app, /render-env-deploy/);
});

test('environment variables page is mobile responsive', () => {
  assert.match(css, /\.render-env-form/);
  assert.match(css, /@media\(max-width:560px\)/);
});
