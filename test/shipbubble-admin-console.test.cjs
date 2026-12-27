const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const root = path.join(__dirname, '..');
const html = fs.readFileSync(path.join(root, 'admin-console/index.html'), 'utf8');
const js = fs.readFileSync(path.join(root, 'admin-console/app.js'), 'utf8');

test('Admin Console exposes Shipbubble connection, address validation, quotes, booking and tracking', () => {
  for (const id of ['shipbubble-connection-status','shipbubble-address-form','shipbubble-quote-form','shipbubble-booking-form','shipbubble-tracking-form']) {
    assert.match(html, new RegExp(id));
  }
  assert.match(js, /shipping\/admin\/carriers\/shipbubble\/addresses\/validate/);
  assert.match(js, /shipping\/admin\/carriers\/shipbubble\/quotes/);
  assert.match(js, /shipping\/admin\/carriers\/shipbubble\/shipments/);
});

test('Shipbubble API credentials remain in the protected server environment manager', () => {
  assert.match(html, /SHIPBUBBLE_API_KEY/);
  assert.match(js, /SHIPBUBBLE_WEBHOOK_SECRET/);
  assert.match(js, /srv-dcii1nuk1f9s73b3hb10\/env-vars\/SHIPBUBBLE_WEBHOOK_SECRET/);
  assert.doesNotMatch(html, /<input[^>]+SHIPBUBBLE_API_KEY/i);
});

test('Shipbubble webhook URL is generated securely and can be copied once', () => {
  assert.match(js, /crypto\.getRandomValues\(bytes\)/);
  assert.match(js, /webhooks\/shipbubble\/'\+secret/);
  assert.match(html, /copy-shipbubble-webhook-url/);
  assert.match(js, /navigator\.clipboard\.writeText/);
});

test('Sendbox controls remain present alongside Shipbubble', () => {
  assert.match(html, /sendbox-quote-form/);
  assert.match(html, /shipbubble-quote-form/);
  assert.match(js, /loadSendboxCarrierSettings/);
  assert.match(js, /loadShipbubbleCarrierSettings/);
});
