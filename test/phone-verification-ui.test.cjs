const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const read = file => fs.readFileSync(path.join(__dirname, '..', file), 'utf8');

test('customer account provides phone verification with request and confirmation steps', () => {
  const panel = read('src/app/account/phone-verification-panel.tsx');
  const page = read('src/app/account/page.tsx');
  assert.match(panel, /phone-verification\/request/);
  assert.match(panel, /phone-verification\/confirm/);
  assert.match(panel, /6-digit verification code/);
  assert.match(panel, /Verified/);
  assert.match(page, /PhoneVerificationPanel/);
});

test('customer profile cannot bypass OTP by directly editing the phone field', () => {
  const settings = read('src/app/account/customer-account-settings.tsx');
  assert.doesNotMatch(settings, /customer-phone/);
  assert.match(settings, /useState\(\{ firstName, lastName \}\)/);
});


test('seller account also exposes the shared phone verification flow', () => {
  const page = read('src/app/vendor/page.tsx');
  assert.match(page, /PhoneVerificationPanel/);
});
