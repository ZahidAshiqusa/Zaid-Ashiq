import assert from 'node:assert/strict';
import test from 'node:test';
import {
  getAllUnifiedTools,
  getCategoryCounts,
  getUnifiedCategories,
  groupToolsByCategory,
  searchUnifiedTools,
} from './unifiedHub';

test('unified hub exposes all tools with zero duplicate hrefs, IDs, and clean toolType labels', () => {
  const tools = getAllUnifiedTools();
  assert.ok(tools.length >= 110, `Expected at least 110 tools, got ${tools.length}`);

  const hrefSet = new Set<string>();
  const idSet = new Set<string>();
  for (const tool of tools) {
    assert.ok(tool.href.startsWith('/'), `Expected internal route for ${tool.id}`);
    assert.ok(!hrefSet.has(tool.href), `Duplicate href detected: ${tool.href}`);
    assert.ok(!idSet.has(tool.id), `Duplicate id detected: ${tool.id}`);
    assert.ok(tool.toolType.length > 0, `Expected clean toolType for ${tool.id}`);
    assert.ok(!tool.toolType.includes('/'), `toolType must never contain URL slashes: ${tool.toolType}`);
    hrefSet.add(tool.href);
    idSet.add(tool.id);
  }
});

test('every declared unified category has at least one tool and counts sum cleanly', () => {
  const tools = getAllUnifiedTools();
  const categories = getUnifiedCategories();
  const counts = getCategoryCounts(tools);

  let sum = 0;
  for (const cat of categories) {
    assert.ok(counts[cat.id] > 0, `Category ${cat.id} should not be empty`);
    sum += counts[cat.id];
  }
  assert.equal(sum, tools.length);

  const grouped = groupToolsByCategory(tools);
  assert.equal(grouped.length, categories.length);
  assert.equal(grouped[0].category.id, 'downloader');
  assert.equal(grouped[1].category.id, 'pdf-media');
  assert.equal(grouped[2].category.id, 'cyber-security');
  assert.equal(grouped[3].category.id, 'educational');
});

test('searchUnifiedTools ranks downloader, pdf generator, converter, cyber, and educational queries accurately', () => {
  const downloaderMatches = searchUnifiedTools('downloader');
  assert.ok(downloaderMatches.length >= 1);
  assert.equal(downloaderMatches[0].href, '/downloader');

  const pdfGenMatches = searchUnifiedTools('pdf generator');
  assert.ok(pdfGenMatches.length >= 1);
  assert.equal(pdfGenMatches[0].href, '/xtools/image-to-pdf');

  const converterMatches = searchUnifiedTools('', 'converter');
  assert.ok(converterMatches.length >= 10);
  assert.ok(converterMatches.every((t) => t.toolType === 'Converter'));

  const cyberMatches = searchUnifiedTools('cyber');
  assert.ok(cyberMatches.length >= 20);
  assert.equal(cyberMatches[0].toolType, 'Cyber');

  const eduMatches = searchUnifiedTools('educational');
  assert.ok(eduMatches.length >= 10);
  assert.equal(eduMatches[0].toolType, 'Educational');

  const webServerMatches = searchUnifiedTools('web server');
  assert.ok(webServerMatches.length >= 1);
  assert.equal(webServerMatches[0].href, '/iTTools/web-server');
  assert.equal(webServerMatches[0].name, 'Web Server');

  const rustdeskMatches = searchUnifiedTools('rustdesk');
  assert.ok(rustdeskMatches.length >= 1);
  assert.equal(rustdeskMatches[0].href, '/iTTools/web-server');

  const miss = searchUnifiedTools('zzzz-nonexistent-utility-999');
  assert.equal(miss.length, 0);
});
