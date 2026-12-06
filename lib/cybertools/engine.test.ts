import test from 'node:test';
import assert from 'node:assert/strict';
import {
  CYBER_OPERATIONS,
  calculateShannonEntropy,
  resolveCyberOpBySlug,
  runCyberOperation,
  runCyberRecipe,
} from './engine';

test('Base64, Base32, Hex, Binary, and Morse round-trip cleanly', async () => {
  const sample = 'Zaid Ashiq 2026';

  const b64 = await runCyberOperation('to-base64', sample);
  assert.equal(await runCyberOperation('from-base64', b64), sample);

  const b32 = await runCyberOperation('to-base32', sample);
  assert.equal(await runCyberOperation('from-base32', b32), sample);

  const hex = await runCyberOperation('to-hex', sample, { delimiter: ' ' });
  assert.equal(await runCyberOperation('from-hex', hex), sample);

  const bin = await runCyberOperation('to-binary', 'Zaid');
  assert.equal(await runCyberOperation('from-binary', bin), 'Zaid');

  const morse = await runCyberOperation('to-morse', 'SOS 2026');
  assert.equal(await runCyberOperation('from-morse', morse), 'SOS 2026');
});

test('Ciphers (ROT13, Caesar, Atbash, Vigenere, XOR & Brute Force) work accurately', async () => {
  assert.equal(await runCyberOperation('rot13', 'CyberTools'), 'PloreGbbyf');
  assert.equal(await runCyberOperation('rot13', 'PloreGbbyf'), 'CyberTools');

  const shifted = await runCyberOperation('caesar-cipher', 'Hello World', { shift: '5' });
  assert.equal(
    await runCyberOperation('caesar-cipher', shifted, { shift: '-5' }),
    'Hello World',
  );

  assert.equal(await runCyberOperation('atbash', 'ABCxyz'), 'ZYXcba');

  const vig = await runCyberOperation('vigenere-encode', 'Lahore Studio', { key: 'ZAID' });
  assert.equal(
    await runCyberOperation('vigenere-decode', vig, { key: 'ZAID' }),
    'Lahore Studio',
  );

  const xorHex = await runCyberOperation('xor', 'Zaid Cyber', {
    key: '0x2A',
    outputFormat: 'hex',
  });
  const brute = await runCyberOperation('xor-brute-force', xorHex);
  assert.match(brute, /Key 0x2a.*Zaid Cyber/);
});

test('Web Crypto SHA-256, HMAC-SHA256, AES-256-GCM, and Gzip round-trip cleanly', async () => {
  const sha = await runCyberOperation('sha256', 'hello');
  assert.equal(
    sha,
    '2cf24dba5fb0a30e26e83b2ac5b9e29e1b161e5c1fa7425e73043362938b9824',
  );

  const hmac = await runCyberOperation('hmac-sha256', 'payload', { secret: 'secret' });
  assert.equal(hmac.length, 64);

  const enc = await runCyberOperation('aes-encrypt', 'Top Secret Note', {
    passphrase: 'my-passphrase',
  });
  const dec = await runCyberOperation('aes-decrypt', enc, {
    passphrase: 'my-passphrase',
  });
  assert.equal(dec, 'Top Secret Note');

  const gz = await runCyberOperation('gzip-compress', 'Repeat repeat repeat repeat');
  assert.equal(
    await runCyberOperation('gzip-decompress', gz),
    'Repeat repeat repeat repeat',
  );
});

test('Forensics, Defang/Fang, Magic detection, and Recipe chaining work', async () => {
  const defanged = await runCyberOperation('defang-url', 'https://example.com/a');
  assert.equal(defanged, 'hxxps://example[.]com/a');
  assert.equal(await runCyberOperation('fang-url', defanged), 'https://example.com/a');

  const ips = await runCyberOperation(
    'extract-ips',
    'Allow 192.168.1.5 and 8.8.8.8 reject 300.1.2.3',
  );
  assert.equal(ips, '192.168.1.5\n8.8.8.8');

  const magic = await runCyberOperation('magic-detect', 'WmFpZCBBc2hpcQ==');
  assert.match(magic, /Base64 -> UTF-8/);
  assert.match(magic, /Zaid Ashiq/);

  const ent = calculateShannonEntropy('aaaaaaaaaa');
  assert.equal(ent.entropy, 0);

  const chained = await runCyberRecipe('Zaid', [
    { opId: 'to-base64', params: {} },
    { opId: 'to-hex', params: { delimiter: '' } },
    { opId: 'from-hex', params: {} },
    { opId: 'from-base64', params: {} },
  ]);
  assert.equal(chained.output, 'Zaid');
  assert.equal(chained.stepResults.length, 4);

  assert.equal(resolveCyberOpBySlug('base64')?.id, 'to-base64');
  assert.ok(CYBER_OPERATIONS.length >= 40);
});
