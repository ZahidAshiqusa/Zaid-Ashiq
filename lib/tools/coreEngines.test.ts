import test from 'node:test';
import assert from 'node:assert/strict';
import {
  analyzePasswordStrength,
  calculateIpv4Subnet,
  computeLineDiff,
  convertCases,
  convertColorFormats,
  convertIntegerBase,
  evaluateMathExpression,
  fromRomanNumeral,
  jsonToYaml,
  markdownToHtml,
  toRomanNumeral,
  validateIban,
  yamlToJson,
} from './coreEngines';

test('evaluateMathExpression calculates expressions safely without eval', () => {
  assert.equal(evaluateMathExpression('2 + 3 * 4'), 14);
  assert.equal(evaluateMathExpression('(10 + 5) / 3 + 2^3'), 13);
  assert.equal(evaluateMathExpression('sqrt(144) + abs(-8)'), 20);
  assert.throws(() => evaluateMathExpression('10 / 0'));
});

test('integer base and Roman numeral conversions succeed cleanly', () => {
  assert.equal(convertIntegerBase('255', 10, 16), 'FF');
  assert.equal(convertIntegerBase('101010', 2, 10), '42');
  assert.equal(toRomanNumeral(2026), 'MMXXVI');
  assert.equal(fromRomanNumeral('MMXXVI'), 2026);
});

test('calculateIpv4Subnet computes accurate network, broadcast, and host range', () => {
  const sub = calculateIpv4Subnet('192.168.10.45/24');
  assert.equal(sub.network, '192.168.10.0');
  assert.equal(sub.broadcast, '192.168.10.255');
  assert.equal(sub.subnetMask, '255.255.255.0');
  assert.equal(sub.firstHost, '192.168.10.1');
  assert.equal(sub.lastHost, '192.168.10.254');
  assert.equal(sub.usableHosts, 254);
});

test('validateIban executes real ISO-7064 Mod-97 verification', () => {
  const validPk = validateIban('PK36SCBL0000001123456702');
  assert.equal(validPk.valid, true);
  assert.equal(validPk.countryCode, 'PK');

  const invalid = validateIban('PK00SCBL0000001123456702');
  assert.equal(invalid.valid, false);
});

test('JSON, YAML, Markdown, Color, Case, Password, and Diff engines produce expected output', () => {
  const yamlOut = jsonToYaml('{"project":"Zaid Gaming HUD","port":3000}');
  assert.match(yamlOut, /project: Zaid Gaming HUD/);
  assert.match(yamlToJson(yamlOut), /"port": 3000/);

  const html = markdownToHtml('# Gaming HUD');
  assert.match(html, /<h1>Gaming HUD<\/h1>/);

  const color = convertColorFormats('#22d3ee');
  assert.equal(color.rgb, 'rgb(34, 211, 238)');

  const cases = convertCases('zaid_ashiq_portfolio');
  assert.equal(cases.camelCase, 'zaidAshiqPortfolio');
  assert.equal(cases.PascalCase, 'ZaidAshiqPortfolio');

  const strength = analyzePasswordStrength('Zaid#2026!GamingHUD');
  assert.ok(strength.score >= 3);

  const diff = computeLineDiff('<a>1</a>\n<b>2</b>', '<a>1</a>\n<b>3</b>');
  assert.equal(diff.filter((d) => d.type === 'added').length, 1);
});
