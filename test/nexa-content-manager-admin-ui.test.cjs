const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');

const app = fs.readFileSync('admin-console/app.js', 'utf8');
const css = fs.readFileSync('admin-console/styles.css', 'utf8');

test('Admin Plugin Manager provides safe Content Manager draft and publish controls', () => {
  assert.match(app, /nexa-content-manager/);
  assert.match(app, /data-plugin-query="nexa-content-manager"/);
  assert.match(app, /JSON\.parse\(queryValue\|\|'\{\}'\)/);
  assert.match(app, /create-page/);
  assert.match(app, /update-page/);
  assert.match(app, /publish-page/);
  assert.match(app, /archive-page/);
  assert.match(css, /plugin-content-json/);
});
