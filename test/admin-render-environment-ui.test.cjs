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

test('Environment Variables is prominent and reachable in a scrollable settings navigation on small screens', () => {
  const settingsStart = html.indexOf('id="growth-nav-menu"');
  const settingsEnd = html.indexOf('</div>', settingsStart);
  const settingsMenu = html.slice(settingsStart, html.indexOf('</div>', html.indexOf('data-page="environment-variables"', settingsStart)));
  assert.ok(settingsMenu.indexOf('data-page="environment-variables"') < settingsMenu.indexOf('data-page="newsletter"'));
  assert.match(css, /\.side-nav\{[^}]*overflow-y:auto/);
  assert.match(css, /\.sidebar-spacer\{[^}]*min-height:10px/);
});
