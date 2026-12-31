const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const read = file => fs.readFileSync(path.join(__dirname, '..', file), 'utf8');
const order = read('src/app/orders/[id]/page.tsx');
const initializeRoute = read('src/app/api/payments/orders/[orderId]/initialize/route.ts');
const checkout = read('src/app/checkout/page.tsx');

test('NexaMarket order page offers branded card, bank transfer and USSD selection', () => {
  assert.match(order, /Pay securely with NexaMarket/);
  assert.match(order, /Debit \/ credit card/);
  assert.match(order, /Bank transfer/);
  assert.match(order, /USSD/);
  assert.match(order, /Continue with selected method/);
});

test('non-card payment instructions survive order refresh and customers can check status', () => {
  assert.match(order, /providerChannel\?: string \| null/);
  assert.match(order, /providerData\?: PaystackInstructions/);
  assert.match(order, /I have paid — check status/);
  assert.match(order, /\/api\/payments\/verify\//);
  assert.match(order, /accountNumber/);
  assert.match(order, /ussdCode/);
});

test('checkout API forwards the selected method to the authenticated backend', () => {
  assert.match(initializeRoute, /request\.json\(\)/);
  assert.match(initializeRoute, /body: JSON\.stringify\(body\)/);
  assert.match(checkout, /Choose card, bank transfer or USSD/);
});

test('NexaMarket does not collect or persist raw cardholder data', () => {
  assert.match(order, /Secure card entry is provided by Paystack/);
  assert.match(order, /never receives or stores your card number or CVV/);
  assert.doesNotMatch(order, /name="cardNumber"|name="cvv"/);
});

test('Pay with Bank is a NexaMarket-owned flow with dynamically loaded supported banks', () => {
  assert.match(order, /Pay with Bank/);
  assert.match(order, /\/api\/payments\/pay-with-bank\/banks/);
  assert.match(order, /payWithBankBanks\.map/);
  assert.match(order, /bankAccountNumber/);
  assert.match(order, /selectedBankCode/);
});

test('bank OTP is submitted only to the authenticated backend and is not persisted in order state', () => {
  assert.match(order, /\/pay-with-bank\/action/);
  assert.match(order, /submitPayWithBankAction/);
  assert.match(order, /send_otp/);
  assert.match(order, /send_phone/);
  assert.match(order, /send_birthday/);
  assert.match(order, /send_address/);
  assert.match(order, /open_url/);
  assert.match(order, /setBankAccountNumber\(''\)/);
  assert.match(order, /setKudaToken\(''\)/);
});

test('Pay with Bank status is checked automatically while an order is pending', () => {
  assert.match(order, /providerChannel === 'pay_with_bank' && data\.payment\.status === 'PENDING'/);
  assert.match(order, /\/api\/payments\/verify\//);
  assert.match(order, /}, 15000\)/);
  assert.match(order, /paymentStatus === 'SUCCESS'/);
  assert.match(order, /paymentStatus === 'FAILED'/);
});

test('Pay with Bank follow-up failures are shown as failures, not pending', () => {
  assert.match(order, /result\.status === 'failed' \|\| result\.status === 'timeout'/);
  assert.match(order, /Your bank could not authorize this payment/);
});


test('order detail exposes payment attempt history and only offers retry for a terminal failed latest attempt', () => {
  assert.match(order, /type PaymentAttempt/);
  assert.match(order, /attempts\?: PaymentAttempt\[\]/);
  assert.match(order, /Payment attempt history/);
  assert.match(order, /Check this attempt/);
  assert.match(order, /canRetryPayment/);
  assert.match(order, /latestAttempt\?\.status === 'FAILED'/);
  assert.match(order, /Try payment again/);
  assert.doesNotMatch(order, /Contact marketplace support before another attempt so the existing payment reference can be reconciled safely/);
});


test('checkout explains international card availability and issuer currency conversion', () => {
  assert.match(checkout, /Customers outside Nigeria can pay by international Visa, Mastercard or Verve/);
  assert.match(checkout, /when NexaMarket’s Paystack account has international payments enabled/);
  assert.match(checkout, /your bank converts the NGN charge/);
  assert.match(checkout, /secure Paystack surface/);
});
