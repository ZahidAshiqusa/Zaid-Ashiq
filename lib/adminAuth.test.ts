import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import type { SupabaseClient } from '@supabase/supabase-js';
import {
  claimAdminCredentials,
  getAdminAuthStatus,
  signAdminToken,
  verifyAdminLogin,
  verifyAdminToken,
} from './adminAuth';
import {
  loadPortfolioBundle,
  resetPortfolioOverrides,
  sanitizeSafeUrl,
  savePortfolioOverrides,
} from './portfolioStore';

function createMockSupabaseClient(): SupabaseClient {
  let savedRow: Record<string, unknown> | null = null;

  const mock = {
    from() {
      return {
        select() {
          return {
            eq() {
              return {
                async maybeSingle() {
                  return { data: savedRow, error: null };
                },
              };
            },
          };
        },
        async upsert(row: Record<string, unknown>) {
          savedRow = row;
          return { error: null };
        },
        delete() {
          return {
            async eq() {
              savedRow = null;
              return { error: null };
            },
          };
        },
      };
    },
  };

  return mock as unknown as SupabaseClient;
}

test('verifyAdminLogin checks ADMIN_USERNAME and ADMIN_PASSWORD from env', async () => {
  const tempDir = await fs.mkdtemp(path.join(os.tmpdir(), 'admin-auth-env-'));
  try {
    const env = {
      ADMIN_USERNAME: 'zaidadmin',
      ADMIN_PASSWORD: 'SuperSecretPassword!99',
    };

    const status = await getAdminAuthStatus(env, tempDir);
    assert.equal(status.mode, 'login');
    assert.equal(status.source, 'env');

    const bad = await verifyAdminLogin('zaidadmin', 'wrongpass', env, tempDir);
    assert.equal(bad.valid, false);

    const good = await verifyAdminLogin(
      'zaidadmin',
      'SuperSecretPassword!99',
      env,
      tempDir,
    );
    assert.equal(good.valid, true);
    assert.equal(good.username, 'zaidadmin');
  } finally {
    await fs.rm(tempDir, { recursive: true, force: true });
  }
});

test('first-run admin claim hashes credentials and locks once claimed, while env overrides fallback', async () => {
  const tempDir = await fs.mkdtemp(path.join(os.tmpdir(), 'admin-auth-claim-'));
  try {
    const emptyEnv = {};
    const initialStatus = await getAdminAuthStatus(emptyEnv, tempDir);
    assert.equal(initialStatus.mode, 'setup');

    const claimed = await claimAdminCredentials(
      'bossadmin',
      'ClaimedPass123!',
      emptyEnv,
      tempDir,
    );
    assert.equal(claimed.ok, true);

    const secondClaim = await claimAdminCredentials(
      'other',
      'OtherPass123!',
      emptyEnv,
      tempDir,
    );
    assert.equal(secondClaim.ok, false);

    const loginGood = await verifyAdminLogin(
      'bossadmin',
      'ClaimedPass123!',
      emptyEnv,
      tempDir,
    );
    assert.equal(loginGood.valid, true);

    const envOverride = {
      ADMIN_USERNAME: 'envadmin',
      ADMIN_PASSWORD: 'EnvPassword!2026',
    };
    const oldRejected = await verifyAdminLogin(
      'bossadmin',
      'ClaimedPass123!',
      envOverride,
      tempDir,
    );
    assert.equal(oldRejected.valid, false);

    const envAccepted = await verifyAdminLogin(
      'envadmin',
      'EnvPassword!2026',
      envOverride,
      tempDir,
    );
    assert.equal(envAccepted.valid, true);
  } finally {
    await fs.rm(tempDir, { recursive: true, force: true });
  }
});

test('signAdminToken and verifyAdminToken enforce HMAC integrity', () => {
  const { token } = signAdminToken('zaidadmin', 3600);
  const verified = verifyAdminToken(`Bearer ${token}`);
  assert.ok(verified);
  assert.equal(verified?.sub, 'zaidadmin');

  assert.equal(verifyAdminToken(`Bearer ${token}tampered`), null);
  assert.equal(verifyAdminToken(null), null);
});

test('portfolioStore stores, loads, and resets portfolio data on Supabase client', async () => {
  const mockSupabase = createMockSupabaseClient();

  assert.equal(
    sanitizeSafeUrl('javascript:alert(1)', 'https://safe.example', false),
    'https://safe.example',
  );

  const saved = await savePortfolioOverrides(
    {
      profile: {
        fullName: 'Zaid Ashiq Cloud',
        fatherName: 'Muhammad Ashiq',
        address: 'DHA Phase 5, Lahore',
        phone: '0321 9876543',
        socialUsernames: {
          github: '@zaid_supabase',
          linkedin: 'zaid-in',
          instagram: 'zaid.ig',
          x: 'zaid_x',
          youtube: 'zaidyt',
        },
      },
      content: {
        about: {
          shortBio: 'Stored on Supabase.',
        },
      },
    },
    {},
    os.tmpdir(),
    mockSupabase,
  );

  assert.equal(saved.storage, 'supabase');
  assert.equal(saved.profile.fullName, 'Zaid Ashiq Cloud');
  assert.equal(saved.profile.whatsappNormalized, '923219876543');

  const loaded = await loadPortfolioBundle({}, os.tmpdir(), mockSupabase);
  assert.equal(loaded.storage, 'supabase');
  assert.equal(loaded.hasOverrides, true);
  assert.equal(loaded.profile.address, 'DHA Phase 5, Lahore');
  assert.equal(loaded.profile.socialUsernames.github, 'zaid_supabase');

  const reset = await resetPortfolioOverrides({}, os.tmpdir(), mockSupabase);
  assert.equal(reset.storage, 'supabase');
  assert.equal(reset.hasOverrides, false);
  assert.equal(reset.profile.fullName, 'Zahid Hussain');
});
