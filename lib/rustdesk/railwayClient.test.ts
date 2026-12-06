import assert from 'node:assert/strict';
import test from 'node:test';
import {
  extractHostFromUrl,
  normalizeRustDeskRailwayUrl,
  resolveRustDeskRailwayConfig,
  resolveSiteUrl,
} from './railwayClient';

test('normalizeRustDeskRailwayUrl trims trailing slashes, auto-prefixes bare domains/IPs, and rejects non-HTTP schemes', () => {
  assert.equal(
    normalizeRustDeskRailwayUrl('https://rustdesk-prod.up.railway.app///'),
    'https://rustdesk-prod.up.railway.app',
  );
  assert.equal(
    normalizeRustDeskRailwayUrl('rustdesk-prod.up.railway.app'),
    'https://rustdesk-prod.up.railway.app',
  );
  assert.equal(
    normalizeRustDeskRailwayUrl('143.198.10.22:8080/'),
    'http://143.198.10.22:8080',
  );
  assert.equal(normalizeRustDeskRailwayUrl('ftp://invalid.host'), '');
  assert.equal(normalizeRustDeskRailwayUrl(''), '');
});

test('extractHostFromUrl extracts clean hostname for RustDesk Android ID/Relay auto-configuration', () => {
  assert.equal(
    extractHostFromUrl('https://rustdesk-prod.up.railway.app:8080/api'),
    'rustdesk-prod.up.railway.app',
  );
  assert.equal(extractHostFromUrl('143.198.10.22:21116'), '143.198.10.22');
});

test('resolveRustDeskRailwayConfig prioritizes RUSTDESK_URL and RUSTDESKRAILWAY_URL env vars and supports settings fallback', () => {
  const prevRustDeskUrl = process.env.RUSTDESK_URL;
  const prevPrimary = process.env.RUSTDESKRAILWAY_URL;
  const prevAlt = process.env.RUSTDESK_RAILWAY_URL;
  const prevSite = process.env.SITE_URL;

  try {
    delete process.env.RUSTDESK_URL;
    delete process.env.RUSTDESKRAILWAY_URL;
    delete process.env.RUSTDESK_RAILWAY_URL;
    delete process.env.SITE_URL;

    const unconfigured = resolveRustDeskRailwayConfig();
    assert.equal(unconfigured.source, 'unconfigured');
    assert.equal(unconfigured.baseUrl, '');

    const fromSettings = resolveRustDeskRailwayConfig(
      'https://custom-rustdesk.up.railway.app/',
    );
    assert.equal(fromSettings.source, 'settings');
    assert.equal(
      fromSettings.baseUrl,
      'https://custom-rustdesk.up.railway.app',
    );

    process.env.RUSTDESK_URL = 'https://env-rustdesk-url.up.railway.app/';
    const fromRustDeskUrlEnv = resolveRustDeskRailwayConfig(
      'https://custom-rustdesk.up.railway.app/',
    );
    assert.equal(fromRustDeskUrlEnv.source, 'env');
    assert.equal(fromRustDeskUrlEnv.envVarName, 'RUSTDESK_URL');
    assert.equal(
      fromRustDeskUrlEnv.baseUrl,
      'https://env-rustdesk-url.up.railway.app',
    );

    process.env.SITE_URL = 'https://zahidhussain.app/';
    assert.equal(resolveSiteUrl(), 'https://zahidhussain.app');
  } finally {
    if (prevRustDeskUrl !== undefined) process.env.RUSTDESK_URL = prevRustDeskUrl;
    else delete process.env.RUSTDESK_URL;
    if (prevPrimary !== undefined) process.env.RUSTDESKRAILWAY_URL = prevPrimary;
    else delete process.env.RUSTDESKRAILWAY_URL;
    if (prevAlt !== undefined) process.env.RUSTDESK_RAILWAY_URL = prevAlt;
    else delete process.env.RUSTDESK_RAILWAY_URL;
    if (prevSite !== undefined) process.env.SITE_URL = prevSite;
    else delete process.env.SITE_URL;
  }
});
