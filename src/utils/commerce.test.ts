import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildShipmentMilestones,
  calculateShippingEstimate,
  formatMoney,
  getCatalogCategories,
  getShopLocationInfo,
  isPaymentMethodAllowed,
  searchShopsByLocation,
  validateCheckoutInput,
  validateProductInput,
  validateShopInput,
} from './commerce';
import { SEED_PRODUCTS, SEED_SHOPS } from '../data/seedCatalog';

test('formatMoney converts PKR to USD, GBP, and AED cleanly', () => {
  assert.equal(formatMoney(10000, 'PKR'), 'PKR 10,000');
  assert.equal(formatMoney(10000, 'USD'), '$36.00');
  assert.equal(formatMoney(10000, 'GBP'), '£28.00');
  assert.equal(formatMoney(10000, 'AED'), 'AED 132.00');
});

test('calculateShippingEstimate applies free domestic shipping at PKR 15,000+', () => {
  const paid = calculateShippingEstimate({
    subtotalPkr: 8500,
    totalWeightKg: 1.2,
    zoneId: 'pk-lhr-punjab',
    carrier: 'TCS Express',
  });
  assert.equal(paid.destinationType, 'domestic');
  assert.equal(paid.freeDomesticApplied, false);
  assert.equal(paid.customsPkr, 0);
  assert.ok(paid.shippingPkr > 0);
  assert.equal(paid.totalPkr, 8500 + paid.shippingPkr);

  const free = calculateShippingEstimate({
    subtotalPkr: 16500,
    totalWeightKg: 2.0,
    zoneId: 'pk-lhr-punjab',
    carrier: 'TCS Express',
  });
  assert.equal(free.freeDomesticApplied, true);
  assert.equal(free.shippingPkr, 0);
  assert.equal(free.totalPkr, 16500);
});

test('calculateShippingEstimate includes customs fee for overseas Pakistan deliveries', () => {
  const uk = calculateShippingEstimate({
    subtotalPkr: 24000,
    totalWeightKg: 1.5,
    zoneId: 'intl-uk',
    carrier: 'DHL Express Worldwide',
  });
  assert.equal(uk.destinationType, 'overseas');
  assert.equal(uk.freeDomesticApplied, false);
  assert.equal(uk.customsPkr, 1200);
  assert.equal(uk.totalPkr, 24000 + uk.shippingPkr + 1200);
});

test('isPaymentMethodAllowed restricts COD to domestic Pakistan', () => {
  assert.equal(isPaymentMethodAllowed('cod', 'domestic'), true);
  assert.equal(isPaymentMethodAllowed('cod', 'overseas'), false);
  assert.equal(isPaymentMethodAllowed('visa_mastercard', 'overseas'), true);
  assert.equal(isPaymentMethodAllowed('payfast_overseas', 'overseas'), true);
});

test('buildShipmentMilestones marks completed stages accurately', () => {
  const milestones = buildShipmentMilestones({
    destinationType: 'overseas',
    destinationCountry: 'United Kingdom',
    destinationCity: 'London',
    carrier: 'DHL Express Worldwide',
    currentStage: 4,
    baseTimeIso: '2026-11-24T08:00:00.000Z',
  });
  assert.equal(milestones.length, 6);
  assert.equal(milestones.filter((m) => m.completed).length, 4);
  assert.equal(milestones[3].completed, true);
  assert.equal(milestones[4].completed, false);
  assert.equal(milestones[4].timestamp, null);
});

test('validation helpers support free-text specialties/categories and enforce 2-60 char bounds', () => {
  const badShop = validateShopInput({
    name: 'A',
    bazaarLocation: '',
    tehsil: '',
    category: 'X',
    ownerName: '',
    leadTimeDays: 0,
    description: 'short',
    registrationFeePkr: 500,
    registrationPaymentMethod: 'cod',
    registrationAccountRef: '12',
  });
  assert.ok(badShop.name);
  assert.ok(badShop.bazaarLocation);
  assert.ok(badShop.category);
  assert.ok(badShop.leadTimeDays);
  assert.ok(badShop.registrationFeePkr);
  assert.ok(badShop.registrationPaymentMethod);
  assert.ok(badShop.registrationAccountRef);

  const tooLongShop = validateShopInput({
    name: 'Drosh Craft House',
    bazaarLocation: 'Main Drosh Bazar',
    tehsil: 'Lower Chitral',
    category: 'A'.repeat(61),
    ownerName: 'Abdul Wali',
    leadTimeDays: 2,
    description: 'Authentic handwoven woollen goods from Drosh valley.',
    registrationFeePkr: 1000,
    registrationPaymentMethod: 'easypaisa',
    registrationAccountRef: '03436488951',
  });
  assert.ok(tooLongShop.category);

  const goodShop = validateShopInput({
    name: 'Drosh Craft House',
    bazaarLocation: 'Main Drosh Bazar',
    tehsil: 'Lower Chitral',
    category: 'Mountain Electronics & Solar',
    ownerName: 'Abdul Wali',
    leadTimeDays: 2,
    description: 'Authentic handwoven woollen goods and mountain solar gear from Drosh valley.',
    registrationFeePkr: 1000,
    registrationPaymentMethod: 'jazzcash',
    registrationAccountRef: '03001234567',
  });
  assert.equal(Object.keys(goodShop).length, 0);

  const badProduct = validateProductInput({
    shopId: '',
    title: 'X',
    category: '',
    pricePkr: 10,
    weightKg: 0,
    stock: 0,
    description: 'tiny',
  });
  assert.ok(badProduct.shopId);
  assert.ok(badProduct.category);
  assert.ok(badProduct.pricePkr);

  const goodCustomProduct = validateProductInput({
    shopId: 'shop-hindukush-patti',
    title: 'Handcrafted Leather Chappal',
    category: 'Footwear & Leather',
    pricePkr: 4800,
    weightKg: 0.9,
    stock: 12,
    description: 'Stitched Chitrali leather sandals crafted in Shahi Bazar.',
  });
  assert.equal(Object.keys(goodCustomProduct).length, 0);

  const badCheckout = validateCheckoutInput({
    customerName: 'A',
    customerPhone: '123',
    destinationCity: '',
    shippingAddress: 'abc',
    destinationType: 'overseas',
    paymentMethod: 'cod',
    paymentAccountRef: '12',
  });
  assert.ok(badCheckout.paymentMethod);
  assert.ok(badCheckout.shippingAddress);
});

test('getCatalogCategories merges preset and custom free-written product categories without duplicates', () => {
  const merged = getCatalogCategories([
    ...SEED_PRODUCTS,
    { category: 'Footwear & Leather', active: true },
    { category: 'footwear & leather', active: true },
    { category: 'Hidden Category', active: false },
  ]);
  assert.equal(merged[0], 'All');
  assert.ok(merged.includes('Patti & Pakol'));
  assert.ok(merged.includes('Footwear & Leather'));
  assert.equal(
    merged.filter((c) => c.toLowerCase() === 'footwear & leather').length,
    1
  );
  assert.equal(merged.includes('Hidden Category'), false);
});

test('searchShopsByLocation filters shops by Chitral bazaar, valley, or name', () => {
  const shahiMatches = searchShopsByLocation(SEED_SHOPS, 'Shahi Bazar');
  assert.equal(shahiMatches.length, 1);
  assert.equal(shahiMatches[0].id, 'shop-hindukush-patti');

  const booniMatches = searchShopsByLocation(SEED_SHOPS, 'booni');
  assert.equal(booniMatches.length, 1);
  assert.equal(booniMatches[0].tehsil, 'Upper Chitral');

  const tehsilOnly = searchShopsByLocation(SEED_SHOPS, '', 'Lower Chitral');
  assert.equal(tehsilOnly.length, 2);

  const loc = getShopLocationInfo(SEED_SHOPS[0]);
  assert.ok(loc.fullAddress.includes('Shahi Bazar'));
  assert.ok(loc.coordinatesLabel.includes('35.8518'));
  assert.ok(loc.openStreetMapUrl.startsWith('https://www.openstreetmap.org/search?query='));
});

