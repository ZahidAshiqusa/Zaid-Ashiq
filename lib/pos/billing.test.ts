import test from 'node:test';
import assert from 'node:assert/strict';
import {
  calculateOrderBills,
  formatPosPkr,
  getCustomerInitials,
  nextOrderStatus,
} from './billing';

test('formatPosPkr formats Pakistani Rupee prices strictly with ₨ and commas', () => {
  assert.equal(formatPosPkr(1450), '₨ 1,450');
  assert.equal(formatPosPkr(140000), '₨ 140,000');
  assert.equal(formatPosPkr(0), '₨ 0');
});

test('calculateOrderBills computes subtotal, 5.25% GST tax, and grand total', () => {
  const bills = calculateOrderBills([
    { itemId: '1', name: 'Chicken Biryani', price: 950, quantity: 2 },
    { itemId: '2', name: 'Mango Lassi', price: 350, quantity: 1 },
  ]);

  assert.equal(bills.subtotal, 2250);
  assert.equal(bills.tax, Math.round(2250 * 0.0525));
  assert.equal(bills.totalWithTax, bills.subtotal + bills.tax);
});

test('getCustomerInitials and nextOrderStatus behave deterministically', () => {
  assert.equal(getCustomerInitials('Zaid Ashiq'), 'ZA');
  assert.equal(getCustomerInitials('Bilal'), 'BI');
  assert.equal(getCustomerInitials(''), 'GU');

  assert.equal(nextOrderStatus('In Progress'), 'Ready');
  assert.equal(nextOrderStatus('Ready'), 'Completed');
  assert.equal(nextOrderStatus('Completed'), 'Completed');
});
