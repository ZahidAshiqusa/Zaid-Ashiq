import test from 'node:test';
import assert from 'node:assert/strict';
import type { Product } from '../types';
import {
  buildApplianceBundle,
  calculateAcRecommendation,
  calculateHouseholdCapacities,
  calculateTvRecommendation,
  evaluateProductFit,
  resolveVariantPrice,
} from './applianceAdvisor';

const makeProduct = (overrides: Partial<Product>): Product => ({
  id: 'p1',
  sku: 'SKU-1',
  title: 'Test Appliance',
  slug: 'test-appliance',
  category: 'Air Conditioners',
  subcategory: 'DC Inverter',
  brand: 'Haier',
  regularPrice: 150000,
  salePrice: 135000,
  discountPercent: 10,
  callForPrice: false,
  stockStatus: 'In Stock',
  variants: [],
  specifications: {},
  images: [],
  videoUrl: '',
  rating: 4.8,
  badges: [],
  installmentEligible: true,
  ...overrides,
});

test('AC advisor maps compact shaded room to 1.0 Ton and sunny large lounge to 2.0 Ton', () => {
  const small = calculateAcRecommendation({ roomSqFt: 120, topFloorOrSun: false, occupants: 2 });
  assert.equal(small.recommendedTons, '1.0 Ton');

  const medium = calculateAcRecommendation({ roomSqFt: 190, topFloorOrSun: true, occupants: 2 });
  assert.equal(medium.recommendedTons, '1.5 Ton');

  const large = calculateAcRecommendation({ roomSqFt: 310, topFloorOrSun: true, occupants: 5 });
  assert.equal(large.recommendedTons, '2.0 Ton');
  assert.ok(large.requiredBtu > 19500);
});

test('TV viewing distance advisor recommends larger screens for deeper rooms and QLED for bright rooms', () => {
  const bedroom = calculateTvRecommendation({ distanceFeet: 6, brightRoom: false });
  assert.equal(bedroom.idealMinInches, 32);
  assert.ok(bedroom.idealMaxInches <= 43);

  const brightHall = calculateTvRecommendation({ distanceFeet: 11, brightRoom: true });
  assert.equal(brightHall.recommendedPanel, '4K QLED');
  assert.ok(brightHall.idealMaxInches >= 65);
});

test('Household capacity advisor scales fridge, washer, and geyser sizes cleanly', () => {
  const couple = calculateHouseholdCapacities({ familyMembers: 2, heavyUsage: false });
  assert.ok(couple.washerKgRange.includes('7 KG'));

  const largeFamily = calculateHouseholdCapacities({ familyMembers: 8, heavyUsage: true });
  assert.ok(largeFamily.fridgeLitersRange.includes('480L+'));
});

test('Variant price parser extracts PKR variant override when selected', () => {
  const tv = makeProduct({
    category: 'LED TVs & Audio',
    salePrice: 54900,
    variants: [{ label: 'Size', options: ['32" (PKR 54,900)', '55" (PKR 164,900)'] }],
  });
  assert.equal(resolveVariantPrice(tv, { Size: '55" (PKR 164,900)' }), 164900);
  assert.equal(resolveVariantPrice(tv, {}), 54900);
});

test('Product fit checker detects exact tonnage matches', () => {
  const ac = makeProduct({ title: 'Haier 1.5 Ton T3 Inverter AC' });
  const ideal = evaluateProductFit(ac, '1.5 Ton');
  assert.equal(ideal.status, 'ideal');

  const compactWarn = evaluateProductFit(ac, '2.0 Ton');
  assert.equal(compactWarn.status, 'compact');
});

test('Bundle builder pairs complementary categories with accurate 5% package savings', () => {
  const ac = makeProduct({ id: 'ac-1', category: 'Air Conditioners', salePrice: 140000 });
  const purifier = makeProduct({
    id: 'pur-1',
    category: 'Air Purifiers',
    salePrice: 40000,
    title: 'Xiaomi Air Purifier',
  });
  const iron = makeProduct({
    id: 'sm-1',
    category: 'Small Appliances',
    salePrice: 10000,
    title: 'Anex Dry Iron',
  });

  const bundle = buildApplianceBundle(ac, [ac, purifier, iron]);
  assert.ok(bundle);
  assert.equal(bundle.items.length, 3);
  assert.equal(bundle.individualTotal, 190000);
  assert.equal(bundle.bundleDiscountAmount, 9500);
  assert.equal(bundle.bundleTotal, 180500);
});
