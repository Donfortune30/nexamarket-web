const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const source = fs.readFileSync(
  path.join(__dirname, '..', 'src/app/components/global-localization.tsx'),
  'utf8',
);
const requiredLanguages = ['fr', 'es', 'pt', 'de', 'ar', 'zh', 'hi', 'sw', 'ha', 'yo', 'ig'];
const requiredPhrases = [
  "Preparing checkout…",
  "Add products before continuing to checkout.",
  "Browse products",
  "Confirm where your order should be delivered.",
  "Manage saved addresses",
  "Use a saved address",
  "Enter a new address",
  "Delivery estimate",
  "Checking delivery options…",
  "Delivery is not currently available for this destination.",
  "Payment method",
  "Pay online",
  "Direct bank transfer",
  "Cash on delivery (COD)",
  "Pay when your order is delivered.",
  "Final delivery charges are revalidated by the marketplace when your order is created.",
  "Track orders and view the sellers handling each part of your purchase.",
  "Explore products",
  "View order details →",
  "Order status refreshes automatically while this page is open.",
  "Payment confirmed",
  "Cash on delivery selected",
  "Cancel order",
  "Fulfilment overview",
  "Shipment tracking",
  "Delivery fee",
  "Current order total",
  "Contact your sellers",
  "How can we help?",
  "Contact support",
  "Your support requests",
  "No support requests yet",
  "Your reply",
  "Send reply",
  "Become a seller",
  "ONE MARKETPLACE. MANY POSSIBILITIES.",
  "Good finds. Great stores. All in one place.",
  "Explore marketplace",
  "Start selling",
  "A simpler way to discover and shop from multiple sellers",
  "FIND WHAT YOU NEED",
  "Shop by category",
  "View marketplace",
  "Browse products in this category",
  "Your marketplace, your way",
  "For shoppers",
  "For businesses",
  "Explore the vendor workspace",
  "Storefront section",
  "All listings",
  "Regular listings",
  "New arrivals",
  "Special offers",
  "Business type",
  "About your store",
  "Business address",
  "Business phone number",
  "Business email",
  "Add a product",
  "Choose a category",
  "Storefront display section",
  "Regular store listing",
  "Product photos (3–6 required)",
  "Publication",
  "Publish now",
  "Save as draft",
  "Schedule publication (optional)",
  "Your inventory",
  "Loading your inventory…",
  "No products yet",
  "Stock quantity",
  "Update stock",
  "No stock adjustments recorded yet.",
  "Archive",
  "Uncategorised"
];

test('checkout, orders, support, home and seller phrases exist for every supported translation', () => {
  for (const language of requiredLanguages) {
    assert.match(source, new RegExp('\\\\b' + language + ': \\\\{'), `Missing ${language} translations`);
  }
  for (const phrase of requiredPhrases) {
    const count = source.split(JSON.stringify(phrase)).length - 1;
    assert.equal(count, requiredLanguages.length, `Expected ${phrase} in all ${requiredLanguages.length} languages`);
  }
  assert.match(source, /\\.\\.\\.\\(extendedPhrases\\[language\\] \\|\\| \\{\\}\\)/);
});
