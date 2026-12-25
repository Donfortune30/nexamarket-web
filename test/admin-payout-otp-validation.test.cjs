const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

test('Admin payout OTP accepts 4 to 10 numeric digits', () => {
  const source = fs.readFileSync(path.join(__dirname, '..', 'admin-console', 'app.js'), 'utf8');
  assert.ok(source.includes('!/^[0-9]{4,10}$/.test(otp.trim())'));
  assert.ok(!source.includes('!/^\\\\d{4,10}$/.test(otp.trim())'));
});
