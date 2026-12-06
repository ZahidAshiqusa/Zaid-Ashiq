import crypto from 'node:crypto';
import type { NextRequest } from 'next/server';
import {
  addReminderLog,
  getAllCategories,
  getAllInstallments,
  getAllProducts,
  getSiteSettings,
  hasCronRun,
  recordCronRun,
  validateAdminSession,
} from './db';
import { sendInstallmentReminderViaRailway, syncCatalogToRailway } from './railwayClient';

export const SESSION_COOKIE_NAME = 'almumtaz_admin_sid';

export function isSafeHttpUrl(url: string): boolean {
  if (!url) return true;
  try {
    const parsed = new URL(url);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

export function isSafeImageUrl(url: string): boolean {
  if (!url) return false;
  if (url.startsWith('/') && !url.includes('..')) {
    return /^\/(?:almumtaz-assets\/images|src\/assets\/images|assets|images)\/[a-zA-Z0-9._/-]+$/.test(
      url,
    );
  }
  return isSafeHttpUrl(url);
}

export function normalizeAssetImageUrl(url: string): string {
  const clean = String(url || '').trim();
  if (clean.startsWith('/src/assets/images/')) {
    return clean.replace('/src/assets/images/', '/almumtaz-assets/images/');
  }
  return clean;
}

export function getBaseUrl(req: NextRequest): string {
  const configured = String(process.env.STORE_BASE_URL || '')
    .trim()
    .replace(/\/+$/, '');
  if (configured) return configured;
  const proto = req.headers.get('x-forwarded-proto') || 'https';
  const host = req.headers.get('x-forwarded-host') || req.headers.get('host') || 'localhost:3000';
  return `${proto}://${host}`;
}

export function parseCookieHeader(header: string): Record<string, string> {
  const map: Record<string, string> = {};
  for (const part of String(header || '').split(';')) {
    const idx = part.indexOf('=');
    if (idx <= 0) continue;
    const key = part.slice(0, idx).trim();
    const val = part.slice(idx + 1).trim();
    if (key) {
      try {
        map[key] = decodeURIComponent(val);
      } catch {
        map[key] = val;
      }
    }
  }
  return map;
}

export function extractAdminToken(req: NextRequest): string {
  const authHeader = String(req.headers.get('authorization') || '');
  if (/^Bearer\s+/i.test(authHeader)) {
    return authHeader.replace(/^Bearer\s+/i, '').trim();
  }
  const cookieToken = req.cookies.get(SESSION_COOKIE_NAME)?.value;
  if (cookieToken) return cookieToken;
  const cookies = parseCookieHeader(String(req.headers.get('cookie') || ''));
  return cookies[SESSION_COOKIE_NAME] || '';
}

export function buildSessionCookieHeader(token: string): string {
  const maxAge = 7 * 24 * 60 * 60;
  return `${SESSION_COOKIE_NAME}=${encodeURIComponent(token)}; Max-Age=${maxAge}; Path=/; HttpOnly; Secure; SameSite=None; Partitioned`;
}

export function buildClearSessionCookieHeader(): string {
  return `${SESSION_COOKIE_NAME}=; Max-Age=0; Path=/; HttpOnly; Secure; SameSite=None; Partitioned`;
}

export function isValidCsrfRequest(req: NextRequest): boolean {
  if (['GET', 'HEAD', 'OPTIONS'].includes(req.method)) return true;
  const hasBearer = /^Bearer\s+/i.test(String(req.headers.get('authorization') || ''));
  if (hasBearer) return true;

  const xrw = String(req.headers.get('x-requested-with') || '');
  const origin = String(req.headers.get('origin') || '');
  const expectedHost = String(req.headers.get('x-forwarded-host') || req.headers.get('host') || '');

  if (xrw === 'XMLHttpRequest' || xrw === 'AlMumtazAdmin') return true;
  if (origin) {
    try {
      const originHost = new URL(origin).host;
      if (originHost === expectedHost) return true;
    } catch {
      return false;
    }
  }
  return false;
}

export async function authenticateAdminRequest(req: NextRequest): Promise<string | null> {
  const token = extractAdminToken(req);
  if (!token) return null;
  return validateAdminSession(token);
}

export function generateFourDigitOtp(): string {
  return String(crypto.randomInt(1000, 10000));
}

export async function triggerCatalogSyncInBackground(): Promise<void> {
  try {
    const [products, categories, settings] = await Promise.all([
      getAllProducts(),
      getAllCategories(),
      getSiteSettings(),
    ]);
    await syncCatalogToRailway(products, categories, settings);
  } catch {
    // Non-blocking sync
  }
}

export function verifyCronSecret(req: NextRequest): { ok: boolean; status: number; error?: string } {
  const configuredSecret = String(process.env.CRON_SECRET || '').trim();
  if (!configuredSecret) {
    return {
      ok: false,
      status: 503,
      error: 'CRON_SECRET environment variable is not configured on the server.',
    };
  }
  const authHeader = String(req.headers.get('authorization') || '').trim();
  const bearerToken = /^Bearer\s+/i.test(authHeader) ? authHeader.replace(/^Bearer\s+/i, '').trim() : '';
  const headerToken = String(req.headers.get('x-cron-secret') || '').trim();
  const provided = bearerToken || headerToken;
  if (!provided) {
    return { ok: false, status: 401, error: 'Missing CRON_SECRET authorization header.' };
  }
  const expectedDigest = crypto.createHash('sha256').update(configuredSecret).digest();
  const providedDigest = crypto.createHash('sha256').update(provided).digest();
  if (!crypto.timingSafeEqual(expectedDigest, providedDigest)) {
    return { ok: false, status: 401, error: 'Invalid CRON_SECRET.' };
  }
  return { ok: true, status: 200 };
}

export function getPakistanDateParts(now = new Date()): {
  yearMonth: string;
  day: number;
  hour: number;
  isoDate: string;
} {
  const pktMs = now.getTime() + 5 * 60 * 60 * 1000;
  const pkt = new Date(pktMs);
  const year = pkt.getUTCFullYear();
  const month = String(pkt.getUTCMonth() + 1).padStart(2, '0');
  const day = pkt.getUTCDate();
  const hour = pkt.getUTCHours();
  return {
    yearMonth: `${year}-${month}`,
    day,
    hour,
    isoDate: `${year}-${month}-${String(day).padStart(2, '0')}`,
  };
}

export async function runInstallmentReminderCron(
  baseUrl: string,
  forceRun = false,
): Promise<{
  skipped: boolean;
  runKey: string;
  checkedPlans: number;
  remindersSent: number;
  remindersFailed: number;
  reason?: string;
}> {
  const { yearMonth, isoDate } = getPakistanDateParts();
  const runKey = `reminders-${yearMonth}`;

  if (!forceRun && (await hasCronRun(runKey))) {
    return {
      skipped: true,
      runKey,
      checkedPlans: 0,
      remindersSent: 0,
      remindersFailed: 0,
      reason: `Monthly reminders for ${yearMonth} already ran.`,
    };
  }

  const allPlans = await getAllInstallments();
  const activePlans = allPlans.filter((p) => p.approvalStatus === 'APPROVED_ACTIVE');
  let remindersSent = 0;
  let remindersFailed = 0;

  for (const plan of activePlans) {
    const dueItem = plan.schedule.find(
      (item) => item.status !== 'PAID' && (item.dueDate.startsWith(yearMonth) || item.dueDate <= isoDate),
    );
    if (!dueItem) continue;

    const trackingUrl = `${baseUrl}/almumtaz/track-order?q=${encodeURIComponent(plan.installmentId)}`;
    const dispatch = await sendInstallmentReminderViaRailway({
      customerName: plan.applicantName,
      customerPhone: plan.customerPhone,
      productName: plan.productName,
      installmentId: plan.installmentId,
      monthNumber: dueItem.monthNumber,
      tenureMonths: plan.tenureMonths,
      amount: dueItem.amount,
      dueDate: dueItem.dueDate,
      trackingUrl,
    });

    await addReminderLog({
      id: `REM-${Date.now()}-${crypto.randomInt(100, 999)}`,
      installmentId: plan.installmentId,
      customerName: plan.applicantName,
      customerPhone: plan.customerPhone,
      productName: plan.productName,
      monthNumber: dueItem.monthNumber,
      tenureMonths: plan.tenureMonths,
      dueDate: dueItem.dueDate,
      amount: dueItem.amount,
      triggerType: forceRun ? 'MANUAL' : 'AUTO_1ST',
      deliveryStatus: dispatch.status,
      sentAt: new Date().toISOString(),
    });

    if (dispatch.delivered) {
      remindersSent += 1;
    } else {
      remindersFailed += 1;
    }
  }

  await recordCronRun(runKey);

  return {
    skipped: false,
    runKey,
    checkedPlans: activePlans.length,
    remindersSent,
    remindersFailed,
  };
}
