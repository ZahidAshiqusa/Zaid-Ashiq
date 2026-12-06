import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildSocialLinks,
  DEVELOPER_CONTACT,
  DEVELOPER_NAME,
  getDefaultProfile,
} from './envProfile';
import { getSupabaseCredentials, isSupabaseConfigured } from './supabaseServer';

test('getDefaultProfile returns Zahid Hussain CV defaults with /api/cv download and +923299931199 contact', () => {
  const profile = getDefaultProfile();

  assert.equal(profile.fullName, DEVELOPER_NAME);
  assert.equal(profile.fullName, 'Zahid Hussain');
  assert.equal(profile.fatherName, 'Muhammad Ashiq');
  assert.equal(
    profile.address,
    'Mauza Sheli Gharbi, Tehsil Chishtian, District Bahawalnagar',
  );
  assert.equal(profile.email, 'Zahidashiqusa@gmail.com');
  assert.equal(profile.cvPath, '/api/cv');
  assert.equal(profile.phone, DEVELOPER_CONTACT);
  assert.equal(profile.phone, '+923299931199');
  assert.equal(profile.whatsappNormalized, '923299931199');
});

test('buildSocialLinks generates clean handles and target URLs', () => {
  const links = buildSocialLinks({
    github: '@octocat',
    linkedin: 'octo-in',
    instagram: 'octo.ig',
    x: 'octo_x',
    youtube: 'octotube',
  });

  assert.equal(links.length, 5);
  assert.equal(links[0].url, 'https://github.com/octocat');
  assert.equal(links[2].username, '@octo.ig');
  assert.equal(links[4].url, 'https://youtube.com/@octotube');
});

test('getSupabaseCredentials validates SUPABASE_URL and keys strictly', () => {
  assert.equal(isSupabaseConfigured({}), false);
  assert.equal(
    isSupabaseConfigured({
      SUPABASE_URL: 'javascript:alert(1)',
      SUPABASE_SERVICE_ROLE_KEY: 'secret-key',
    }),
    false,
  );

  const valid = getSupabaseCredentials({
    SUPABASE_URL: 'https://demo-project.supabase.co/',
    SUPABASE_SERVICE_ROLE_KEY: 'service-role-secret',
  });
  assert.deepEqual(valid, {
    url: 'https://demo-project.supabase.co',
    key: 'service-role-secret',
  });
});

test('getZahidCvPdfBytes returns the exact 112,646-byte %PDF-1.4 document', async () => {
  const { getZahidCvPdfBytes } = await import('./zahidCvPdfBase64');
  const bytes = getZahidCvPdfBytes();
  assert.equal(bytes.byteLength, 112646);
  const header = Buffer.from(bytes.slice(0, 8)).toString('ascii');
  assert.equal(header.startsWith('%PDF-1.4'), true);
});

