import {
  createHash,
  createHmac,
  randomBytes,
  scryptSync,
  timingSafeEqual,
} from 'node:crypto';
import fs from 'node:fs/promises';
import path from 'node:path';

export interface AdminTokenPayload {
  sub: string;
  iat: number;
  exp: number;
}

export interface AdminAuthStatus {
  mode: 'login' | 'setup';
  source: 'env' | 'claimed' | 'none';
}

interface StoredAdminAuth {
  username: string;
  passwordHash: string;
  claimedAt: string;
}

const DATA_DIR = path.resolve(process.cwd(), '.data');
const AUTH_FILENAME = 'admin-auth.json';
const SESSION_TTL_SECONDS = 4 * 60 * 60;

declare global {
  var __portfolioAdminSessionSecret: string | undefined;
}

export function resolveConfinedDataFile(
  filename: string,
  baseDir: string = DATA_DIR,
): string {
  const safeBase = path.resolve(baseDir);
  const candidate = path.resolve(safeBase, filename);
  if (!candidate.startsWith(safeBase + path.sep)) {
    throw new Error('Invalid storage path outside data directory.');
  }
  return candidate;
}

function getSessionSecret(): string {
  const envSecret = process.env.ADMIN_SESSION_SECRET?.trim();
  if (envSecret && envSecret.length >= 16) {
    return envSecret;
  }
  if (!globalThis.__portfolioAdminSessionSecret) {
    globalThis.__portfolioAdminSessionSecret = randomBytes(32).toString('hex');
  }
  return globalThis.__portfolioAdminSessionSecret;
}

export function constantTimeEqualText(a: string, b: string): boolean {
  const digestA = createHash('sha256').update(a, 'utf8').digest();
  const digestB = createHash('sha256').update(b, 'utf8').digest();
  return timingSafeEqual(digestA, digestB);
}

export function hashPasswordScrypt(password: string): string {
  const salt = randomBytes(16).toString('hex');
  const derived = scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${derived}`;
}

export function verifyPasswordScrypt(password: string, stored: string): boolean {
  const parts = stored.split(':');
  if (parts.length !== 2) return false;
  const [salt, hexHash] = parts;
  if (!salt || !hexHash) return false;

  try {
    const expected = Buffer.from(hexHash, 'hex');
    const actual = scryptSync(password, salt, 64);
    if (expected.length !== actual.length) return false;
    return timingSafeEqual(expected, actual);
  } catch {
    return false;
  }
}

async function readClaimedAdmin(baseDir = DATA_DIR): Promise<StoredAdminAuth | null> {
  try {
    const filePath = resolveConfinedDataFile(AUTH_FILENAME, baseDir);
    const raw = await fs.readFile(filePath, 'utf8');
    const parsed = JSON.parse(raw) as Partial<StoredAdminAuth>;
    if (
      typeof parsed.username === 'string' &&
      parsed.username.trim().length > 0 &&
      typeof parsed.passwordHash === 'string' &&
      parsed.passwordHash.includes(':')
    ) {
      return {
        username: parsed.username.trim(),
        passwordHash: parsed.passwordHash,
        claimedAt: String(parsed.claimedAt || ''),
      };
    }
    return null;
  } catch {
    return null;
  }
}

export async function getAdminAuthStatus(
  env: Record<string, string | undefined> = process.env,
  baseDir: string = DATA_DIR,
): Promise<AdminAuthStatus> {
  const envPassword = env.ADMIN_PASSWORD?.trim();
  if (envPassword && envPassword.length > 0) {
    return { mode: 'login', source: 'env' };
  }

  const claimed = await readClaimedAdmin(baseDir);
  if (claimed) {
    return { mode: 'login', source: 'claimed' };
  }

  return { mode: 'setup', source: 'none' };
}

export async function claimAdminCredentials(
  username: string,
  password: string,
  env: Record<string, string | undefined> = process.env,
  baseDir: string = DATA_DIR,
): Promise<{ ok: true; username: string } | { ok: false; error: string }> {
  const status = await getAdminAuthStatus(env, baseDir);
  if (status.mode !== 'setup') {
    return {
      ok: false,
      error: 'Admin credentials are already configured.',
    };
  }

  const trimmedUser = username.trim();
  if (trimmedUser.length < 3 || trimmedUser.length > 64) {
    return {
      ok: false,
      error: 'Admin username must be between 3 and 64 characters.',
    };
  }
  if (password.length < 8 || password.length > 128) {
    return {
      ok: false,
      error: 'Admin password must be between 8 and 128 characters.',
    };
  }

  const safeBase = path.resolve(baseDir);
  await fs.mkdir(safeBase, { recursive: true });
  const filePath = resolveConfinedDataFile(AUTH_FILENAME, safeBase);

  const record: StoredAdminAuth = {
    username: trimmedUser,
    passwordHash: hashPasswordScrypt(password),
    claimedAt: new Date().toISOString(),
  };

  try {
    await fs.writeFile(filePath, JSON.stringify(record, null, 2), {
      encoding: 'utf8',
      flag: 'wx',
    });
    return { ok: true, username: trimmedUser };
  } catch {
    return {
      ok: false,
      error: 'Admin credentials have already been claimed.',
    };
  }
}

export async function verifyAdminLogin(
  username: string,
  password: string,
  env: Record<string, string | undefined> = process.env,
  baseDir: string = DATA_DIR,
): Promise<{ valid: boolean; username?: string }> {
  const trimmedUser = username.trim();
  if (!trimmedUser || !password) {
    return { valid: false };
  }

  // Configured environment variables always take precedence over any claimed hash
  const envPassword = env.ADMIN_PASSWORD;
  if (envPassword && envPassword.trim().length > 0) {
    const envUsername = (env.ADMIN_USERNAME || 'admin').trim();
    const userMatch = constantTimeEqualText(trimmedUser, envUsername);
    const passMatch = constantTimeEqualText(password, envPassword);
    return userMatch && passMatch
      ? { valid: true, username: envUsername }
      : { valid: false };
  }

  const claimed = await readClaimedAdmin(baseDir);
  if (!claimed) {
    return { valid: false };
  }

  const userMatch = constantTimeEqualText(trimmedUser, claimed.username);
  const passMatch = verifyPasswordScrypt(password, claimed.passwordHash);
  return userMatch && passMatch
    ? { valid: true, username: claimed.username }
    : { valid: false };
}

export function signAdminToken(
  username: string,
  ttlSeconds: number = SESSION_TTL_SECONDS,
): { token: string; expiresAt: number } {
  const nowSec = Math.floor(Date.now() / 1000);
  const payload: AdminTokenPayload = {
    sub: username,
    iat: nowSec,
    exp: nowSec + ttlSeconds,
  };
  const payloadB64 = Buffer.from(JSON.stringify(payload), 'utf8').toString(
    'base64url',
  );
  const signature = createHmac('sha256', getSessionSecret())
    .update(payloadB64)
    .digest('base64url');
  return {
    token: `${payloadB64}.${signature}`,
    expiresAt: payload.exp * 1000,
  };
}

export function verifyAdminToken(
  authHeader: string | null,
): AdminTokenPayload | null {
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return null;
  }
  const token = authHeader.slice('Bearer '.length).trim();
  const dotIdx = token.indexOf('.');
  if (dotIdx <= 0) return null;

  const payloadB64 = token.slice(0, dotIdx);
  const providedSig = token.slice(dotIdx + 1);
  if (!payloadB64 || !providedSig) return null;

  const expectedSig = createHmac('sha256', getSessionSecret())
    .update(payloadB64)
    .digest('base64url');

  if (!constantTimeEqualText(providedSig, expectedSig)) {
    return null;
  }

  try {
    const parsed = JSON.parse(
      Buffer.from(payloadB64, 'base64url').toString('utf8'),
    ) as Partial<AdminTokenPayload>;
    const nowSec = Math.floor(Date.now() / 1000);
    if (
      typeof parsed.sub !== 'string' ||
      typeof parsed.exp !== 'number' ||
      typeof parsed.iat !== 'number' ||
      parsed.exp <= nowSec
    ) {
      return null;
    }
    return {
      sub: parsed.sub,
      iat: parsed.iat,
      exp: parsed.exp,
    };
  } catch {
    return null;
  }
}
