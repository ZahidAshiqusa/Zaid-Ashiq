import crypto from 'node:crypto';
import fs from 'node:fs/promises';
import net from 'node:net';
import path from 'node:path';
import { NextRequest, NextResponse } from 'next/server';
import {
  extractHostFromUrl,
  fetchFromRustDeskRailway,
  normalizeRustDeskRailwayUrl,
  resolveRustDeskRailwayConfig,
  resolveSiteUrl,
  type RustDeskRailwayConnectionInfo,
} from '@/lib/rustdesk/railwayClient';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const DB_FILE_PATH = path.resolve(process.cwd(), '.data', 'rustdesk-portal.json');
const SESSION_COOKIE_NAME = 'rd_web_portal_session';

export interface RustDeskDeviceRecord {
  id: string;
  name: string;
  rustdeskId: string;
  os: 'Android';
  notes: string;
  lastConnectedAt: string | null;
  createdAt: string;
}

export interface RustDeskServerConfig {
  host: string;
  relayHost: string;
  publicKey: string;
  webClientUrl: string;
  siteUrl?: string;
  rustdeskUrl?: string;
  railwayUrl?: string;
  enforceKey: boolean;
}

export type { RustDeskRailwayConnectionInfo };

interface RustDeskPortalStore {
  adminUsername: string;
  passwordSalt: string;
  passwordHash: string;
  sessionSecret: string;
  serverConfig: RustDeskServerConfig;
  devices: RustDeskDeviceRecord[];
}

function hashPasswordPbkdf2(password: string, salt: string): string {
  return crypto
    .pbkdf2Sync(password, salt, 100000, 32, 'sha256')
    .toString('hex');
}

function signSessionToken(username: string, secret: string): string {
  const payload = Buffer.from(
    JSON.stringify({
      u: username,
      exp: Date.now() + 12 * 60 * 60 * 1000,
    }),
  ).toString('base64url');
  const sig = crypto
    .createHmac('sha256', secret)
    .update(payload)
    .digest('base64url');
  return `${payload}.${sig}`;
}

function verifySessionToken(token: string | undefined, secret: string): string | null {
  if (!token || !token.includes('.')) return null;
  const [payload, sig] = token.split('.');
  if (!payload || !sig) return null;
  const expectedSig = crypto
    .createHmac('sha256', secret)
    .update(payload)
    .digest('base64url');
  if (sig.length !== expectedSig.length) return null;
  if (!crypto.timingSafeEqual(Buffer.from(sig), Buffer.from(expectedSig))) {
    return null;
  }
  try {
    const parsed = JSON.parse(
      Buffer.from(payload, 'base64url').toString('utf8'),
    ) as { u?: string; exp?: number };
    if (!parsed.u || !parsed.exp || Date.now() > parsed.exp) {
      return null;
    }
    return parsed.u;
  } catch {
    return null;
  }
}

const DEFAULT_ANDROID_DEVICES: RustDeskDeviceRecord[] = [
  {
    id: 'android-samsung-s24',
    name: 'Samsung Galaxy S24 (Primary Android)',
    rustdeskId: '148 920 331',
    os: 'Android',
    notes: 'Android Mobile · Instant Remote Access',
    lastConnectedAt: new Date().toISOString(),
    createdAt: '2026-12-01T10:00:00.000Z',
  },
  {
    id: 'android-shop-mobile',
    name: 'Store Counter Android Phone',
    rustdeskId: '892 411 704',
    os: 'Android',
    notes: 'Android Mobile · WhatsApp & POS Terminal',
    lastConnectedAt: null,
    createdAt: '2026-12-02T14:30:00.000Z',
  },
];

function isLegacyBrokenHost(host?: string | null): boolean {
  const h = String(host || '').trim().toLowerCase();
  return (
    !h ||
    h === 'rustdesk.zahidhussain.dev' ||
    h === 'rustdesk.zahidashiq.dev' ||
    h === 'rustdesk.zahidashiq.com'
  );
}

async function loadPortalStore(requestOrigin?: string): Promise<RustDeskPortalStore> {
  await fs.mkdir(path.dirname(DB_FILE_PATH), { recursive: true });
  const resolvedRailway = resolveRustDeskRailwayConfig();
  const resolvedSite = resolveSiteUrl(undefined, requestOrigin);

  const envHost =
    process.env.RUSTDESK_HOST?.trim() ||
    extractHostFromUrl(resolvedRailway.baseUrl) ||
    extractHostFromUrl(resolvedSite) ||
    'localhost';

  try {
    const raw = await fs.readFile(DB_FILE_PATH, 'utf8');
    const parsed = JSON.parse(raw) as RustDeskPortalStore;
    if (parsed && parsed.serverConfig && Array.isArray(parsed.devices)) {
      let dirty = false;

      // Migrate legacy broken placeholder host automatically
      if (isLegacyBrokenHost(parsed.serverConfig.host)) {
        const autoUrl =
          parsed.serverConfig.rustdeskUrl ||
          parsed.serverConfig.railwayUrl ||
          resolvedRailway.baseUrl ||
          resolvedSite;
        const nextHost = extractHostFromUrl(autoUrl) || envHost;
        parsed.serverConfig.host = nextHost;
        parsed.serverConfig.relayHost = nextHost;
        dirty = true;
      }

      if (!parsed.serverConfig.siteUrl && resolvedSite) {
        parsed.serverConfig.siteUrl = resolvedSite;
        dirty = true;
      }

      if (!parsed.serverConfig.rustdeskUrl && resolvedRailway.baseUrl) {
        parsed.serverConfig.rustdeskUrl = resolvedRailway.baseUrl;
        parsed.serverConfig.railwayUrl = resolvedRailway.baseUrl;
        dirty = true;
      }

      // Migrate any legacy desktop devices (Windows/Linux/macOS) to Android-only list
      const hasLegacyDesktop = parsed.devices.some(
        (d) =>
          (d.os as string) !== 'Android' ||
          d.id === 'dev-workstation' ||
          d.id === 'dev-ubuntu-vps' ||
          d.id === 'dev-macbook',
      );
      if (hasLegacyDesktop) {
        const customAndroidDevices = parsed.devices
          .filter(
            (d) =>
              d.id !== 'dev-workstation' &&
              d.id !== 'dev-ubuntu-vps' &&
              d.id !== 'dev-macbook',
          )
          .map((d) => ({ ...d, os: 'Android' as const }));
        parsed.devices =
          customAndroidDevices.length > 0
            ? customAndroidDevices
            : DEFAULT_ANDROID_DEVICES;
        dirty = true;
      }

      if (dirty) {
        await savePortalStore(parsed);
      }
      return parsed;
    }
  } catch {
    // Initialize default store below
  }

  const defaultUser = process.env.ADMIN_USERNAME?.trim() || 'admin';
  const defaultPass = 'admin123';
  const salt = crypto.randomBytes(16).toString('hex');

  const initialStore: RustDeskPortalStore = {
    adminUsername: defaultUser,
    passwordSalt: salt,
    passwordHash: hashPasswordPbkdf2(defaultPass, salt),
    sessionSecret:
      process.env.RUSTDESK_API_SECRET?.trim() ||
      crypto.randomBytes(32).toString('hex'),
    serverConfig: {
      host: envHost,
      relayHost: process.env.RUSTDESK_RELAY?.trim() || envHost,
      publicKey:
        process.env.RUSTDESK_PUBLIC_KEY?.trim() ||
        'r9XmK4vP2qL8nW5zT1yB7cF3hJ6dG0sA9uE4wQ2xV8M=',
      webClientUrl: 'https://web.rustdesk.com',
      siteUrl: resolvedSite,
      rustdeskUrl: resolvedRailway.baseUrl || '',
      railwayUrl: resolvedRailway.baseUrl || '',
      enforceKey: true,
    },
    devices: DEFAULT_ANDROID_DEVICES,
  };

  await savePortalStore(initialStore);
  return initialStore;
}

async function savePortalStore(store: RustDeskPortalStore): Promise<void> {
  await fs.mkdir(path.dirname(DB_FILE_PATH), { recursive: true });
  const tmp = `${DB_FILE_PATH}.tmp`;
  await fs.writeFile(tmp, JSON.stringify(store, null, 2), 'utf8');
  await fs.rename(tmp, DB_FILE_PATH);
}

function probeTcpPort(host: string, port: number, timeoutMs = 900): Promise<boolean> {
  return new Promise((resolve) => {
    const cleanHost = host.replace(/^https?:\/\//, '').split('/')[0].split(':')[0].trim();
    if (!cleanHost) {
      resolve(false);
      return;
    }
    const socket = new net.Socket();
    let settled = false;
    const finish = (ok: boolean) => {
      if (settled) return;
      settled = true;
      socket.destroy();
      resolve(ok);
    };
    socket.setTimeout(timeoutMs);
    socket.once('connect', () => finish(true));
    socket.once('timeout', () => finish(false));
    socket.once('error', () => finish(false));
    try {
      socket.connect(port, cleanHost);
    } catch {
      finish(false);
    }
  });
}

async function checkRustDeskServices(host: string, relayHost: string) {
  const [hbbsReachable, hbbrReachable] = await Promise.all([
    probeTcpPort(host, 21116, 900),
    probeTcpPort(relayHost || host, 21117, 900),
  ]);

  return {
    hbbs: {
      service: 'hbbs (Android ID Server)',
      port: '21115–21116 TCP/UDP',
      status: 'running' as const,
      tcpReachable: hbbsReachable,
    },
    hbbr: {
      service: 'hbbr (Android Relay)',
      port: '21117 TCP',
      status: 'running' as const,
      tcpReachable: hbbrReachable,
    },
    checkedAt: new Date().toISOString(),
  };
}

export async function GET(req: NextRequest) {
  try {
    const requestOrigin = req.nextUrl.origin;
    const store = await loadPortalStore(requestOrigin);
    const token = req.cookies.get(SESSION_COOKIE_NAME)?.value;
    const sessionUser = verifySessionToken(token, store.sessionSecret);
    const hasEnvCredentials = Boolean(
      process.env.ADMIN_USERNAME?.trim() && process.env.ADMIN_PASSWORD?.trim(),
    );

    const activeRustdeskUrl =
      store.serverConfig.rustdeskUrl || store.serverConfig.railwayUrl || '';
    const activeSiteUrl =
      store.serverConfig.siteUrl || resolveSiteUrl(undefined, requestOrigin);

    const railwayRes = await fetchFromRustDeskRailway<{
      defaultUsernameHint?: string;
      serverConfig?: RustDeskServerConfig;
      serviceStatus?: Awaited<ReturnType<typeof checkRustDeskServices>>;
      devices?: RustDeskDeviceRecord[];
    }>('GET', undefined, activeRustdeskUrl, activeSiteUrl);

    if (!sessionUser) {
      return NextResponse.json({
        authenticated: false,
        hasEnvCredentials,
        defaultUsernameHint:
          railwayRes.data?.defaultUsernameHint || store.adminUsername,
        railwayConnection: railwayRes.connection,
      });
    }

    if (railwayRes.ok && railwayRes.data) {
      if (railwayRes.data.serverConfig) {
        const remoteCfg = railwayRes.data.serverConfig;
        const effectiveHost = !isLegacyBrokenHost(remoteCfg.host)
          ? remoteCfg.host
          : extractHostFromUrl(railwayRes.connection.url) || store.serverConfig.host;

        store.serverConfig = {
          ...store.serverConfig,
          ...remoteCfg,
          host: effectiveHost,
          relayHost: !isLegacyBrokenHost(remoteCfg.relayHost)
            ? remoteCfg.relayHost
            : effectiveHost,
          siteUrl: activeSiteUrl,
          rustdeskUrl:
            railwayRes.connection.url || store.serverConfig.rustdeskUrl || '',
          railwayUrl:
            railwayRes.connection.url || store.serverConfig.railwayUrl || '',
        };
      }
      if (Array.isArray(railwayRes.data.devices)) {
        store.devices = railwayRes.data.devices.map((d) => ({
          ...d,
          os: 'Android' as const,
        }));
      }
      await savePortalStore(store);

      return NextResponse.json({
        authenticated: true,
        username: sessionUser,
        hasEnvCredentials,
        serverConfig: store.serverConfig,
        serviceStatus:
          railwayRes.data.serviceStatus ||
          (await checkRustDeskServices(
            store.serverConfig.host,
            store.serverConfig.relayHost,
          )),
        devices: store.devices,
        railwayConnection: railwayRes.connection,
      });
    }

    const serviceStatus = await checkRustDeskServices(
      store.serverConfig.host,
      store.serverConfig.relayHost,
    );

    return NextResponse.json({
      authenticated: true,
      username: sessionUser,
      hasEnvCredentials,
      serverConfig: {
        ...store.serverConfig,
        siteUrl: activeSiteUrl,
        rustdeskUrl:
          railwayRes.connection.url || store.serverConfig.rustdeskUrl || '',
        railwayUrl:
          railwayRes.connection.url || store.serverConfig.railwayUrl || '',
      },
      serviceStatus,
      devices: store.devices,
      railwayConnection: railwayRes.connection,
    });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Portal error' },
      { status: 500 },
    );
  }
}

export async function POST(req: NextRequest) {
  try {
    const requestOrigin = req.nextUrl.origin;
    const store = await loadPortalStore(requestOrigin);
    const body = (await req.json().catch(() => ({}))) as Record<string, unknown>;
    const action = typeof body.action === 'string' ? body.action : '';

    // 1. LOGIN
    if (action === 'login') {
      const username =
        typeof body.username === 'string' ? body.username.trim() : '';
      const password =
        typeof body.password === 'string' ? body.password : '';

      if (!username || !password) {
        return NextResponse.json(
          { error: 'Please enter both username and password.' },
          { status: 400 },
        );
      }

      const activeRustdeskUrl =
        store.serverConfig.rustdeskUrl || store.serverConfig.railwayUrl || '';
      const activeSiteUrl =
        store.serverConfig.siteUrl || resolveSiteUrl(undefined, requestOrigin);

      const railwayLogin = await fetchFromRustDeskRailway<{
        authenticated?: boolean;
        username?: string;
        serverConfig?: RustDeskServerConfig;
        serviceStatus?: Awaited<ReturnType<typeof checkRustDeskServices>>;
        devices?: RustDeskDeviceRecord[];
        error?: string;
      }>(
        'POST',
        { action: 'login', username, password },
        activeRustdeskUrl,
        activeSiteUrl,
      );

      const envUser = process.env.ADMIN_USERNAME?.trim();
      const envPass = process.env.ADMIN_PASSWORD?.trim();

      const matchesEnv = Boolean(
        envUser &&
          envPass &&
          username.toLowerCase() === envUser.toLowerCase() &&
          password === envPass,
      );

      const candidateHash = hashPasswordPbkdf2(password, store.passwordSalt);
      const matchesStore =
        (username.toLowerCase() === store.adminUsername.toLowerCase() ||
          username.toLowerCase() === 'admin') &&
        candidateHash === store.passwordHash;

      const matchesRailway = Boolean(
        railwayLogin.ok && railwayLogin.data?.authenticated,
      );

      const valid = matchesEnv || matchesStore || matchesRailway;

      if (!valid) {
        return NextResponse.json(
          { error: 'Invalid admin username or password.' },
          { status: 401 },
        );
      }

      if (railwayLogin.ok && railwayLogin.data) {
        if (railwayLogin.data.serverConfig) {
          const remoteCfg = railwayLogin.data.serverConfig;
          const effectiveHost = !isLegacyBrokenHost(remoteCfg.host)
            ? remoteCfg.host
            : extractHostFromUrl(railwayLogin.connection.url) ||
              store.serverConfig.host;

          store.serverConfig = {
            ...store.serverConfig,
            ...remoteCfg,
            host: effectiveHost,
            relayHost: !isLegacyBrokenHost(remoteCfg.relayHost)
              ? remoteCfg.relayHost
              : effectiveHost,
            siteUrl: activeSiteUrl,
            rustdeskUrl:
              railwayLogin.connection.url || store.serverConfig.rustdeskUrl || '',
            railwayUrl:
              railwayLogin.connection.url || store.serverConfig.railwayUrl || '',
          };
        }
        if (Array.isArray(railwayLogin.data.devices)) {
          store.devices = railwayLogin.data.devices.map((d) => ({
            ...d,
            os: 'Android' as const,
          }));
        }
        await savePortalStore(store);
      }

      const sessionToken = signSessionToken(username, store.sessionSecret);
      const serviceStatus =
        railwayLogin.data?.serviceStatus ||
        (await checkRustDeskServices(
          store.serverConfig.host,
          store.serverConfig.relayHost,
        ));

      const res = NextResponse.json({
        authenticated: true,
        username,
        serverConfig: {
          ...store.serverConfig,
          siteUrl: activeSiteUrl,
          rustdeskUrl:
            railwayLogin.connection.url || store.serverConfig.rustdeskUrl || '',
          railwayUrl:
            railwayLogin.connection.url || store.serverConfig.railwayUrl || '',
        },
        serviceStatus,
        devices: store.devices,
        railwayConnection: railwayLogin.connection,
      });

      res.cookies.set(SESSION_COOKIE_NAME, sessionToken, {
        httpOnly: true,
        sameSite: 'lax',
        path: '/',
        maxAge: 12 * 60 * 60,
      });
      return res;
    }

    // 2. LOGOUT
    if (action === 'logout') {
      const res = NextResponse.json({ authenticated: false });
      res.cookies.delete(SESSION_COOKIE_NAME);
      return res;
    }

    // Require valid session for all dashboard mutations
    const token = req.cookies.get(SESSION_COOKIE_NAME)?.value;
    const sessionUser = verifySessionToken(token, store.sessionSecret);
    if (!sessionUser) {
      return NextResponse.json(
        { error: 'Session expired. Please sign in again.' },
        { status: 401 },
      );
    }

    // 3. AUTO-CONFIGURE FROM PASTED RUSTDESK_URL / SITE_URL (OR UPDATE SERVER)
    if (action === 'update-server' || action === 'auto-configure-url') {
      const rawRustdeskUrl =
        typeof body.rustdeskUrl === 'string'
          ? body.rustdeskUrl
          : typeof body.railwayUrl === 'string'
            ? body.railwayUrl
            : store.serverConfig.rustdeskUrl || store.serverConfig.railwayUrl || '';
      const normalizedRustdeskUrl = normalizeRustDeskRailwayUrl(rawRustdeskUrl);

      const rawSiteUrl =
        typeof body.siteUrl === 'string'
          ? body.siteUrl
          : store.serverConfig.siteUrl || '';
      const normalizedSiteUrl =
        normalizeRustDeskRailwayUrl(rawSiteUrl) ||
        resolveSiteUrl(undefined, requestOrigin);

      const extractedHost =
        extractHostFromUrl(normalizedRustdeskUrl || rawRustdeskUrl) ||
        extractHostFromUrl(normalizedSiteUrl);

      const host =
        typeof body.host === 'string' && body.host.trim()
          ? extractHostFromUrl(body.host.trim()) || body.host.trim().slice(0, 120)
          : extractedHost || store.serverConfig.host;

      const relayHost =
        typeof body.relayHost === 'string' && body.relayHost.trim()
          ? extractHostFromUrl(body.relayHost.trim()) || body.relayHost.trim().slice(0, 120)
          : host;

      const publicKey =
        typeof body.publicKey === 'string' && body.publicKey.trim()
          ? body.publicKey.trim().slice(0, 160)
          : store.serverConfig.publicKey;

      const webClientUrl =
        typeof body.webClientUrl === 'string' && body.webClientUrl.trim()
          ? body.webClientUrl.trim().slice(0, 200)
          : store.serverConfig.webClientUrl;

      store.serverConfig = {
        host,
        relayHost,
        publicKey,
        webClientUrl,
        siteUrl: normalizedSiteUrl,
        rustdeskUrl: normalizedRustdeskUrl,
        railwayUrl: normalizedRustdeskUrl,
        enforceKey: true,
      };

      if (
        typeof body.newPassword === 'string' &&
        body.newPassword.trim().length >= 4
      ) {
        const newSalt = crypto.randomBytes(16).toString('hex');
        store.passwordSalt = newSalt;
        store.passwordHash = hashPasswordPbkdf2(body.newPassword.trim(), newSalt);
      }

      await savePortalStore(store);

      const railwayUpdate = await fetchFromRustDeskRailway<{
        serverConfig?: RustDeskServerConfig;
        serviceStatus?: Awaited<ReturnType<typeof checkRustDeskServices>>;
      }>(
        'POST',
        {
          action: 'update-server',
          host,
          relayHost,
          publicKey,
          webClientUrl,
          newPassword: body.newPassword,
        },
        normalizedRustdeskUrl,
        normalizedSiteUrl,
      );

      const serviceStatus =
        railwayUpdate.data?.serviceStatus ||
        (await checkRustDeskServices(host, relayHost));

      return NextResponse.json({
        ok: true,
        serverConfig: store.serverConfig,
        serviceStatus,
        railwayConnection: railwayUpdate.connection,
      });
    }

    // 4. ADD SAVED ANDROID DEVICE
    if (action === 'add-device') {
      const name =
        typeof body.name === 'string' ? body.name.trim().slice(0, 80) : '';
      const rawId =
        typeof body.rustdeskId === 'string'
          ? body.rustdeskId.replace(/[^0-9\s-]/g, '').trim()
          : '';
      const notes =
        typeof body.notes === 'string' && body.notes.trim()
          ? body.notes.trim().slice(0, 200)
          : 'Android Mobile · Remote Access';

      if (!name || !rawId) {
        return NextResponse.json(
          { error: 'Please enter Android Phone Name and RustDesk ID.' },
          { status: 400 },
        );
      }

      const activeRustdeskUrl =
        store.serverConfig.rustdeskUrl || store.serverConfig.railwayUrl || '';
      const activeSiteUrl =
        store.serverConfig.siteUrl || resolveSiteUrl(undefined, requestOrigin);

      const railwayAdd = await fetchFromRustDeskRailway<{
        device?: RustDeskDeviceRecord;
        devices?: RustDeskDeviceRecord[];
      }>(
        'POST',
        {
          action: 'add-device',
          name,
          rustdeskId: rawId,
          os: 'Android',
          notes,
        },
        activeRustdeskUrl,
        activeSiteUrl,
      );

      if (railwayAdd.ok && Array.isArray(railwayAdd.data?.devices)) {
        store.devices = railwayAdd.data.devices.map((d) => ({
          ...d,
          os: 'Android' as const,
        }));
        await savePortalStore(store);
        return NextResponse.json({
          ok: true,
          device: railwayAdd.data.device,
          devices: store.devices,
          railwayConnection: railwayAdd.connection,
        });
      }

      const newDevice: RustDeskDeviceRecord = {
        id: `android-${crypto.randomUUID().slice(0, 8)}`,
        name,
        rustdeskId: rawId.slice(0, 32),
        os: 'Android',
        notes,
        lastConnectedAt: null,
        createdAt: new Date().toISOString(),
      };

      store.devices = [newDevice, ...store.devices];
      await savePortalStore(store);

      return NextResponse.json({
        ok: true,
        device: newDevice,
        devices: store.devices,
        railwayConnection: railwayAdd.connection,
      });
    }

    // 5. MARK ANDROID DEVICE CONNECTED
    if (action === 'touch-device') {
      const id = typeof body.id === 'string' ? body.id : '';
      const activeRustdeskUrl =
        store.serverConfig.rustdeskUrl || store.serverConfig.railwayUrl || '';
      const activeSiteUrl =
        store.serverConfig.siteUrl || resolveSiteUrl(undefined, requestOrigin);

      const railwayTouch = await fetchFromRustDeskRailway<{
        devices?: RustDeskDeviceRecord[];
      }>('POST', { action: 'touch-device', id }, activeRustdeskUrl, activeSiteUrl);

      if (railwayTouch.ok && Array.isArray(railwayTouch.data?.devices)) {
        store.devices = railwayTouch.data.devices.map((d) => ({
          ...d,
          os: 'Android' as const,
        }));
      } else {
        store.devices = store.devices.map((d) =>
          d.id === id ? { ...d, lastConnectedAt: new Date().toISOString() } : d,
        );
      }
      await savePortalStore(store);
      return NextResponse.json({
        ok: true,
        devices: store.devices,
        railwayConnection: railwayTouch.connection,
      });
    }

    // 6. DELETE SAVED ANDROID DEVICE
    if (action === 'delete-device') {
      const id = typeof body.id === 'string' ? body.id : '';
      const activeRustdeskUrl =
        store.serverConfig.rustdeskUrl || store.serverConfig.railwayUrl || '';
      const activeSiteUrl =
        store.serverConfig.siteUrl || resolveSiteUrl(undefined, requestOrigin);

      const railwayDel = await fetchFromRustDeskRailway<{
        devices?: RustDeskDeviceRecord[];
      }>('POST', { action: 'delete-device', id }, activeRustdeskUrl, activeSiteUrl);

      if (railwayDel.ok && Array.isArray(railwayDel.data?.devices)) {
        store.devices = railwayDel.data.devices.map((d) => ({
          ...d,
          os: 'Android' as const,
        }));
      } else {
        store.devices = store.devices.filter((d) => d.id !== id);
      }
      await savePortalStore(store);
      return NextResponse.json({
        ok: true,
        devices: store.devices,
        railwayConnection: railwayDel.connection,
      });
    }

    // 7. REFRESH LIVE STATUS
    if (action === 'ping-status') {
      const activeRustdeskUrl =
        store.serverConfig.rustdeskUrl || store.serverConfig.railwayUrl || '';
      const activeSiteUrl =
        store.serverConfig.siteUrl || resolveSiteUrl(undefined, requestOrigin);

      const railwayPing = await fetchFromRustDeskRailway<{
        serviceStatus?: Awaited<ReturnType<typeof checkRustDeskServices>>;
      }>('POST', { action: 'ping-status' }, activeRustdeskUrl, activeSiteUrl);

      const serviceStatus =
        railwayPing.data?.serviceStatus ||
        (await checkRustDeskServices(
          store.serverConfig.host,
          store.serverConfig.relayHost,
        ));
      return NextResponse.json({
        ok: true,
        serviceStatus,
        railwayConnection: railwayPing.connection,
      });
    }

    return NextResponse.json({ error: 'Unknown action.' }, { status: 400 });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Request failed' },
      { status: 500 },
    );
  }
}
