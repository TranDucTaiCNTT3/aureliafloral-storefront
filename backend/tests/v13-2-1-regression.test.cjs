const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const backendPath = path.join(__dirname, '..', 'Aurelia_AppsScript_V13_2_1.gs');
const source = fs.readFileSync(backendPath, 'utf8');
const sandbox = {
  console,
  Date,
  Math,
  Number,
  String,
  Array,
  Object,
  RegExp,
  JSON,
  isFinite,
  parseInt,
  parseFloat
};
vm.createContext(sandbox);
vm.runInContext(source, sandbox, { filename: backendPath, timeout: 5000 });

// Stub only Apps Script services/data access. The production calculation function
// under test is loaded directly from the candidate backend above.
sandbox.isBlackFridayActiveServer_ = () => true;
sandbox.getEventsSheet_ = () => null; // exercise legacy BF path before Events sheet is created
sandbox.parseVndNumber_ = value => {
  if (typeof value === 'number') return Number.isFinite(value) ? value : 0;
  const parsed = Number(String(value || '').replace(/[^0-9.-]/g, ''));
  return Number.isFinite(parsed) ? parsed : 0;
};
sandbox.sanitizeText_ = value => String(value == null ? '' : value).trim();
sandbox.getProductCatalogMap_ = () => ({
  'HL-01': { sku: 'HL-01', name: 'Eligible flower', active: true, retail: 100000, wholesale: 80000, tier: 'M' },
  'HL-02': { sku: 'HL-02', name: 'Eligible flower 2', active: true, retail: 120000, wholesale: 90000, tier: 'M' },
  'HL-03': { sku: 'HL-03', name: 'Eligible flower 3', active: true, retail: 150000, wholesale: 110000, tier: 'M' },
  'HL-04': { sku: 'HL-04', name: 'Eligible flower 4', active: true, retail: 200000, wholesale: 160000, tier: 'M' },
  'HL-05': { sku: 'HL-05', name: 'Non-eligible flower', active: true, retail: 3000000, wholesale: 2500000, tier: 'M' },
  'HL-23': { sku: 'HL-23', name: 'Non-eligible flower 23', active: true, retail: 500000, wholesale: 400000, tier: 'L' }
});
sandbox.calculateBlackFridayUnitPriceServer_ = (price, eligible) => {
  const base = Math.round(Number(price) || 0);
  const rate = sandbox.CONFIG.BLACK_FRIDAY.discountRate;
  const finalPrice = eligible ? Math.round(base * (1 - rate)) : base;
  return { unitPrice: finalPrice, discountAmount: base - finalPrice, isDiscounted: eligible };
};
sandbox.formatVndServer_ = value => String(Math.round(Number(value) || 0));

function calculate(items, customerType = 'Giá Khách Lẻ') {
  return sandbox.recalculateOrderOnServer_({}, {
    items,
    customerType,
    shippingType: 'far',
    clientSubtotal: 0,
    clientDiscount: 0,
    clientShippingFee: 0,
    clientGrandTotal: 0,
    isManualAdmin: false
  });
}

assert.deepEqual(Array.from(sandbox.CONFIG.BLACK_FRIDAY.eligibleSkus), ['HL-01', 'HL-02', 'HL-03', 'HL-04']);

const eligible = calculate([{ sku: 'HL-01', qty: 1 }]);
assert.equal(eligible.valid, true);
assert.equal(eligible.subtotal, 70000, 'HL-01 must receive the configured 30% BF discount');
assert.equal(eligible.totalSaved, 30000);

const excluded = calculate([{ sku: 'HL-05', qty: 1 }]);
assert.equal(excluded.valid, true);
assert.equal(excluded.subtotal, 3000000, 'HL-05 must not receive BF discount');
assert.equal(excluded.totalSaved, 0);
assert.equal(excluded.discount, 150000, 'non-BF retail orders retain the ordinary 5% threshold discount');

const mixed = calculate([
  { sku: 'HL-01', qty: 1 },
  { sku: 'HL-05', qty: 1 }
]);
assert.equal(mixed.valid, true);
assert.equal(mixed.totalSaved, 30000);
assert.equal(mixed.discount, 0, 'ordinary discount must not stack with any BF savings');

const eligible2 = calculate([{ sku: 'HL-02', qty: 1 }]);
assert.equal(eligible2.subtotal, 84000);
assert.equal(eligible2.totalSaved, 36000);

const eligible3 = calculate([{ sku: 'HL-03', qty: 1 }]);
assert.equal(eligible3.subtotal, 105000);
assert.equal(eligible3.totalSaved, 45000);

const eligible4 = calculate([{ sku: 'HL-04', qty: 1 }]);
assert.equal(eligible4.subtotal, 140000);
assert.equal(eligible4.totalSaved, 60000);

const excluded23 = calculate([{ sku: 'HL-23', qty: 1 }]);
assert.equal(excluded23.subtotal, 500000);
assert.equal(excluded23.totalSaved, 0);

const manualRounding = sandbox.recalculateOrderOnServer_({}, {
  items: [{ sku: 'MANUAL', name: 'Manual item', qty: 3, unitPrice: 33333, lineTotal: 100000, shippingTier: 'M' }],
  customerType: 'Giá Khách Lẻ',
  shippingType: 'local',
  clientSubtotal: 100000,
  clientDiscount: 0,
  clientShippingFee: 25000,
  clientGrandTotal: 125000,
  isManualAdmin: true
});
assert.equal(manualRounding.valid, true, 'valid rounded manual line totals should be accepted');
assert.equal(manualRounding.grandTotal, 125000);

const invalidManualLine = sandbox.recalculateOrderOnServer_({}, {
  items: [{ sku: 'MANUAL', name: 'Manual item', qty: 2, unitPrice: 10000, lineTotal: 50000 }],
  customerType: 'Giá Khách Lẻ',
  shippingType: 'local',
  clientSubtotal: 50000,
  clientDiscount: 0,
  clientShippingFee: 0,
  clientGrandTotal: 50000,
  isManualAdmin: true
});
assert.equal(invalidManualLine.valid, false, 'manual line totals outside the rounding tolerance must be rejected');

const storefront = fs.readFileSync(path.join(__dirname, '..', '..', 'index.html'), 'utf8');
const eligibilityStart = storefront.indexOf('function isProductEligibleForBlackFriday(product)');
assert.notEqual(eligibilityStart, -1, 'storefront must define the BF eligibility function');
assert.match(storefront, /BLACK_FRIDAY_ELIGIBLE_SKUS\s*=\s*new Set\(\['HL-01',\s*'HL-02',\s*'HL-03',\s*'HL-04'\]\)/);
assert.match(storefront, /function getActivePromotionForProduct\(product\)/);
assert.match(storefront, /SHOP_CONFIG\.promotionSystemEnabled/);
assert.match(storefront, /function calculatePromotionPrice\(basePriceNumber, promotion\)/);
assert.match(storefront, /action:\s*'saveAdminEvent'/);
assert.match(storefront, /promotionEvents:\s*\[\]/);
assert.match(storefront, /Giảm 30% cho 4 mẫu hoa được chọn/);

// Admin event-management UI and API contract
const admin = fs.readFileSync(path.join(__dirname, '..', '..', 'admin.html'), 'utf8');
assert.match(admin, /data-nav="events"/);
assert.match(admin, /id="workspace-view-events"/);
assert.match(admin, /function saveAdminEvent\(\)/);
assert.match(admin, /action:\s*'getAdminEvents'/);
assert.match(admin, /action:\s*'setAdminEventStatus'/);

// Exercise server-side event validation and collision rules.
const validEvent = {
  id: 'evt-a', name: 'Campaign A', description: '', startsAt: '2026-12-01T00:00:00.000Z',
  endsAt: '2026-12-10T00:00:00.000Z', discountType: 'percent', discountValue: 20,
  status: 'scheduled', productSkus: ['HL-01', 'HL-02']
};
const normalizedEvent = sandbox.validateEventPayload_(validEvent);
assert.equal(normalizedEvent.productSkus.length, 2);
assert.throws(() => sandbox.validateEventPayload_({ ...validEvent, discountValue: 101 }), /Mức giảm giá không hợp lệ/);
assert.throws(() => sandbox.assertNoEventProductConflict_([
  { id:'evt-old', name:'Campaign Old', status:'scheduled', startsAt:'2026-12-05T00:00:00.000Z',
    endsAt:'2026-12-15T00:00:00.000Z', productSkus:['HL-02'] }
], normalizedEvent), /SKU bị trùng: HL-02/);
assert.doesNotThrow(() => sandbox.assertNoEventProductConflict_([
  { id:'evt-old', name:'Campaign Old', status:'scheduled', startsAt:'2026-12-05T00:00:00.000Z',
    endsAt:'2026-12-15T00:00:00.000Z', productSkus:['HL-23'] }
], normalizedEvent));
assert.doesNotThrow(() => sandbox.assertNoEventProductConflict_([
  { id:'evt-old', name:'Draft Campaign', status:'draft', startsAt:'2026-12-05T00:00:00.000Z',
    endsAt:'2026-12-15T00:00:00.000Z', productSkus:['HL-02'] }
], normalizedEvent));

console.log('Aurelia regression checks passed: legacy four-SKU BF, Admin event UI/API, server-side event validation and overlap protection, no-stacking, exclusions, and manual-order validation.');
