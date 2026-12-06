import test from 'node:test';
import assert from 'node:assert/strict';
import {
  normalizePakistaniPhone,
  validateContactForm,
} from './contactValidation';

test('normalizePakistaniPhone converts 03XX to 923XX cleanly', () => {
  assert.equal(normalizePakistaniPhone('0300-4829104'), '923004829104');
  assert.equal(normalizePakistaniPhone('+92 321 9876543'), '923219876543');
  assert.equal(normalizePakistaniPhone('00923331112222'), '923331112222');
});

test('validateContactForm rejects empty or invalid submissions', () => {
  const result = validateContactForm({
    name: 'A',
    email: 'invalid-email',
    phone: '123',
    message: 'Short',
  });

  assert.equal(result.valid, false);
  assert.ok(result.errors.name);
  assert.ok(result.errors.email);
  assert.ok(result.errors.phone);
  assert.ok(result.errors.message);
});

test('validateContactForm accepts valid input and normalizes optional phone', () => {
  const result = validateContactForm({
    name: 'Zaid Client',
    email: 'client@example.com',
    phone: '0300 5551234',
    message: 'Would love to collaborate on an interactive 3D web platform.',
  });

  assert.equal(result.valid, true);
  assert.deepEqual(result.errors, {});
  assert.equal(result.normalizedPhone, '923005551234');
});
