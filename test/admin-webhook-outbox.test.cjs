const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');

const read = file => fs.readFileSync(file, 'utf8');

test('Nexa API Gateway displays outbox health and event dispatch history', () => {
  const html = read('admin-console/index.html');
  const app = read('admin-console/app.js');
  const css = read('admin-console/styles.css');
  assert.match(html, /id="gateway-outbox-stats"/);
  assert.match(html, /id="gateway-outbox-list"/);
  assert.match(app, /\/admin\/api-gateway\/webhook-outbox\/overview/);
  assert.match(app, /\/admin\/api-gateway\/webhook-outbox'/);
  assert.match(app, /renderGatewayOutbox\(\)/);
  assert.match(app, /data-gateway-outbox-retry/);
  assert.match(css, /\.gateway-outbox-stats/);
});

test('failed outbox dispatches can be retried from the Admin Console', () => {
  const app = read('admin-console/app.js');
  assert.match(app, /async function retryGatewayOutbox/);
  assert.match(app, /webhook-outbox\/'.*\/retry/);
  assert.match(app, /refresh-gateway-outbox/);
});
