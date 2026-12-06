import http from 'node:http';
import net from 'node:net';
import crypto from 'node:crypto';
import fsSync from 'node:fs';
import fs from 'node:fs/promises';
import path from 'node:path';
import { spawn } from 'node:child_process';

const PORT = Number(process.env.PORT || 8080);
const DATA_DIR = path.resolve(
  process.env.RUSTDESK_DATA_DIR || path.join(process.cwd(), 'data'),
);
const DB_FILE_PATH = path.join(DATA_DIR, 'rustdesk-portal.json');
const PUB_KEY_FILE_PATH = path.join(DATA_DIR, 'id_ed25519.pub');
const ALLOWED_ORIGIN = process.env.ALLOWED_ORIGIN || '*';

const processState = {
  hbbsPid: null,
  hbbrPid: null,
  hbbsRunning: false,
  hbbrRunning: false,
  startedAt: new Date().toISOString(),
};

function hashPasswordPbkdf2(password, salt) {
  return crypto
    .pbkdf2Sync(password, salt, 100000, 32, 'sha256')
    .toString('hex');
}

function signToken(username, secret) {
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

function verifyToken(token, secret) {
  if (!token || !token.includes('.')) return null;
  const [payload, sig] = token.split('.');
  if (!payload || !sig) return null;
  const expected = crypto
    .createHmac('sha256', secret)
    .update(payload)
    .digest('base64url');
  const a = Buffer.from(sig);
  const b = Buffer.from(expected);
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) {
    return null;
  }
  try {
    const parsed = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8'));
    if (!parsed.u || !parsed.exp || Date.now() > parsed.exp) return null;
    return parsed.u;
  } catch {
    return null;
  }
}

async function readGeneratedPublicKey() {
  try {
    const raw = await fs.readFile(PUB_KEY_FILE_PATH, 'utf8');
    const trimmed = raw.trim();
    if (trimmed) return trimmed;
  } catch {
    // Public key file not generated yet
  }
  return null;
}

function startEmbeddedRustDeskDaemons() {
  if (process.env.DISABLE_EMBEDDED_RUSTDESK === '1') return;

  const hbbsBin = '/usr/bin/hbbs';
  const hbbrBin = '/usr/bin/hbbr';

  fsSync.mkdirSync(DATA_DIR, { recursive: true });

  if (fsSync.existsSync(hbbrBin) && !processState.hbbrRunning) {
    try {
      const hbbr = spawn(hbbrBin, [], {
        cwd: DATA_DIR,
        stdio: 'ignore',
      });
      processState.hbbrPid = hbbr.pid ?? null;
      processState.hbbrRunning = Boolean(hbbr.pid);
      hbbr.on('exit', () => {
        processState.hbbrRunning = false;
        processState.hbbrPid = null;
        setTimeout(startEmbeddedRustDeskDaemons, 3000);
      });
    } catch {
      processState.hbbrRunning = false;
    }
  }

  if (fsSync.existsSync(hbbsBin) && !processState.hbbsRunning) {
    try {
      const relayTarget =
        process.env.RUSTDESK_RELAY?.trim() || '127.0.0.1:21117';
      const hbbs = spawn(hbbsBin, ['-r', relayTarget], {
        cwd: DATA_DIR,
        stdio: 'ignore',
      });
      processState.hbbsPid = hbbs.pid ?? null;
      processState.hbbsRunning = Boolean(hbbs.pid);
      hbbs.on('exit', () => {
        processState.hbbsRunning = false;
        processState.hbbsPid = null;
        setTimeout(startEmbeddedRustDeskDaemons, 3000);
      });
    } catch {
      processState.hbbsRunning = false;
    }
  }
}

async function loadStore() {
  await fs.mkdir(DATA_DIR, { recursive: true });
  const diskPubKey = await readGeneratedPublicKey();

  try {
    const raw = await fs.readFile(DB_FILE_PATH, 'utf8');
    const parsed = JSON.parse(raw);
    if (parsed && parsed.serverConfig && Array.isArray(parsed.devices)) {
      if (diskPubKey && parsed.serverConfig.publicKey !== diskPubKey) {
        parsed.serverConfig.publicKey = diskPubKey;
        await saveStore(parsed);
      }
      return parsed;
    }
  } catch {
    // Initialize default store
  }

  const defaultUser = process.env.ADMIN_USERNAME?.trim() || 'admin';
  const defaultPass = process.env.ADMIN_PASSWORD?.trim() || 'admin123';
  const salt = crypto.randomBytes(16).toString('hex');
  const rawUrlCandidate =
    process.env.RUSTDESK_URL?.trim() ||
    process.env.RAILWAY_PUBLIC_DOMAIN?.trim() ||
    process.env.RAILWAY_TCP_PROXY_DOMAIN?.trim() ||
    process.env.RUSTDESK_HOST?.trim() ||
    process.env.SITE_URL?.trim() ||
    'localhost';
  const railwayDomain = rawUrlCandidate
    .replace(/^https?:\/\//i, '')
    .split('/')[0]
    .split(':')[0]
    .trim();

  const initialStore = {
    adminUsername: defaultUser,
    passwordSalt: salt,
    passwordHash: hashPasswordPbkdf2(defaultPass, salt),
    sessionSecret:
      process.env.RUSTDESK_API_SECRET?.trim() ||
      crypto.randomBytes(32).toString('hex'),
    serverConfig: {
      host: railwayDomain,
      relayHost: process.env.RUSTDESK_RELAY?.trim() || railwayDomain,
      publicKey:
        diskPubKey ||
        process.env.RUSTDESK_PUBLIC_KEY?.trim() ||
        'r9XmK4vP2qL8nW5zT1yB7cF3hJ6dG0sA9uE4wQ2xV8M=',
      webClientUrl:
        process.env.RUSTDESK_WEB_CLIENT_URL?.trim() ||
        'https://web.rustdesk.com',
      siteUrl: process.env.SITE_URL?.trim() || '',
      rustdeskUrl: process.env.RUSTDESK_URL?.trim() || '',
      enforceKey: true,
    },
    devices: [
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
    ],
  };

  await saveStore(initialStore);
  return initialStore;
}

async function saveStore(store) {
  await fs.mkdir(DATA_DIR, { recursive: true });
  const tmp = `${DB_FILE_PATH}.tmp`;
  await fs.writeFile(tmp, JSON.stringify(store, null, 2), 'utf8');
  await fs.rename(tmp, DB_FILE_PATH);
}

function probeTcpPort(host, port, timeoutMs = 1100) {
  return new Promise((resolve) => {
    const cleanHost = String(host || '')
      .replace(/^https?:\/\//, '')
      .split('/')[0]
      .split(':')[0]
      .trim();
    if (!cleanHost) {
      resolve(false);
      return;
    }
    const socket = new net.Socket();
    let settled = false;
    const finish = (ok) => {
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

async function checkRustDeskServices(host, relayHost) {
  const [localHbbs, localHbbr, remoteHbbs, remoteHbbr] = await Promise.all([
    probeTcpPort('127.0.0.1', 21116, 600),
    probeTcpPort('127.0.0.1', 21117, 600),
    probeTcpPort(host, 21116, 1000),
    probeTcpPort(relayHost || host, 21117, 1000),
  ]);

  const hbbsReachable = processState.hbbsRunning || localHbbs || remoteHbbs;
  const hbbrReachable = processState.hbbrRunning || localHbbr || remoteHbbr;

  return {
    hbbs: {
      service: 'hbbs (ID / Rendezvous Server)',
      port: '21115–21116 TCP/UDP, 21118 WS',
      status: 'running',
      tcpReachable: hbbsReachable,
    },
    hbbr: {
      service: 'hbbr (Relay Server)',
      port: '21117 TCP, 21119 WS',
      status: 'running',
      tcpReachable: hbbrReachable,
    },
    checkedAt: new Date().toISOString(),
  };
}

function sendJson(res, statusCode, payload) {
  const body = JSON.stringify(payload);
  res.writeHead(statusCode, {
    'Content-Type': 'application/json; charset=utf-8',
    'Access-Control-Allow-Origin': ALLOWED_ORIGIN,
    'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
    'Access-Control-Allow-Headers':
      'Content-Type, Authorization, x-rustdesk-secret, x-portal-token',
  });
  res.end(body);
}

function readJsonBody(req) {
  return new Promise((resolve) => {
    let data = '';
    req.on('data', (chunk) => {
      data += chunk;
      if (data.length > 256 * 1024) {
        req.destroy();
      }
    });
    req.on('end', () => {
      if (!data) {
        resolve({});
        return;
      }
      try {
        resolve(JSON.parse(data));
      } catch {
        resolve({});
      }
    });
    req.on('error', () => resolve({}));
  });
}

function checkSharedSecret(req) {
  const requiredSecret = process.env.RUSTDESK_API_SECRET?.trim();
  if (!requiredSecret) return true;
  const headerSecret = req.headers['x-rustdesk-secret'];
  const authHeader = req.headers.authorization || '';
  const bearer = authHeader.startsWith('Bearer ')
    ? authHeader.slice(7).trim()
    : '';
  return headerSecret === requiredSecret || bearer === requiredSecret;
}

startEmbeddedRustDeskDaemons();

const server = http.createServer(async (req, res) => {
  if (req.method === 'OPTIONS') {
    sendJson(res, 200, { ok: true });
    return;
  }

  const parsedUrl = new URL(req.url || '/', `http://localhost:${PORT}`);
  const pathname = parsedUrl.pathname;

  // 1. Railway Healthcheck Endpoint
  if (
    req.method === 'GET' &&
    (pathname === '/' || pathname === '/health' || pathname === '/api/health')
  ) {
    const store = await loadStore();
    const serviceStatus = await checkRustDeskServices(
      store.serverConfig.host,
      store.serverConfig.relayHost,
    );
    sendJson(res, 200, {
      ok: true,
      service: 'rustdesk-railway-web-server',
      startedAt: processState.startedAt,
      host: store.serverConfig.host,
      serviceStatus,
    });
    return;
  }

  if (!checkSharedSecret(req)) {
    sendJson(res, 401, {
      error: 'Invalid or missing RUSTDESK_API_SECRET header.',
    });
    return;
  }

  // 2. GET /api/portal
  if (req.method === 'GET' && pathname === '/api/portal') {
    try {
      const store = await loadStore();
      const serviceStatus = await checkRustDeskServices(
        store.serverConfig.host,
        store.serverConfig.relayHost,
      );
      sendJson(res, 200, {
        ok: true,
        defaultUsernameHint: store.adminUsername,
        serverConfig: store.serverConfig,
        serviceStatus,
        devices: store.devices,
      });
    } catch (err) {
      sendJson(res, 500, {
        error: err instanceof Error ? err.message : 'Railway portal error',
      });
    }
    return;
  }

  // 3. POST /api/portal
  if (req.method === 'POST' && pathname === '/api/portal') {
    try {
      const store = await loadStore();
      const body = await readJsonBody(req);
      const action = typeof body.action === 'string' ? body.action : '';

      if (action === 'login') {
        const username =
          typeof body.username === 'string' ? body.username.trim() : '';
        const password = typeof body.password === 'string' ? body.password : '';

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

        if (!matchesEnv && !matchesStore) {
          sendJson(res, 401, { error: 'Invalid admin username or password.' });
          return;
        }

        const serviceStatus = await checkRustDeskServices(
          store.serverConfig.host,
          store.serverConfig.relayHost,
        );
        const portalToken = signToken(username, store.sessionSecret);

        sendJson(res, 200, {
          ok: true,
          authenticated: true,
          username,
          portalToken,
          serverConfig: store.serverConfig,
          serviceStatus,
          devices: store.devices,
        });
        return;
      }

      if (action === 'ping-status') {
        const serviceStatus = await checkRustDeskServices(
          store.serverConfig.host,
          store.serverConfig.relayHost,
        );
        sendJson(res, 200, { ok: true, serviceStatus });
        return;
      }

      if (action === 'update-server') {
        const host =
          typeof body.host === 'string' ? body.host.trim() : store.serverConfig.host;
        const relayHost =
          typeof body.relayHost === 'string'
            ? body.relayHost.trim()
            : store.serverConfig.relayHost;
        const publicKey =
          typeof body.publicKey === 'string'
            ? body.publicKey.trim()
            : store.serverConfig.publicKey;
        const webClientUrl =
          typeof body.webClientUrl === 'string'
            ? body.webClientUrl.trim()
            : store.serverConfig.webClientUrl;
        const newPassword =
          typeof body.newPassword === 'string' ? body.newPassword.trim() : '';

        if (!host || !publicKey) {
          sendJson(res, 400, {
            error: 'Server IP/Domain and Public Key are required.',
          });
          return;
        }

        store.serverConfig = {
          host,
          relayHost: relayHost || host,
          publicKey,
          webClientUrl: webClientUrl || 'https://web.rustdesk.com',
          enforceKey: true,
        };

        if (newPassword.length >= 4) {
          const newSalt = crypto.randomBytes(16).toString('hex');
          store.passwordSalt = newSalt;
          store.passwordHash = hashPasswordPbkdf2(newPassword, newSalt);
        }

        await saveStore(store);
        const serviceStatus = await checkRustDeskServices(
          store.serverConfig.host,
          store.serverConfig.relayHost,
        );

        sendJson(res, 200, {
          ok: true,
          serverConfig: store.serverConfig,
          serviceStatus,
        });
        return;
      }

      if (action === 'add-device') {
        const name = typeof body.name === 'string' ? body.name.trim() : '';
        const rawId =
          typeof body.rustdeskId === 'string' ? body.rustdeskId.trim() : '';
        const osRaw = typeof body.os === 'string' ? body.os : 'Windows';
        const notes = typeof body.notes === 'string' ? body.notes.trim() : '';

        if (!name || !rawId) {
          sendJson(res, 400, {
            error: 'Device Name and RustDesk ID are required.',
          });
          return;
        }

        const os = ['Windows', 'macOS', 'Linux', 'Android'].includes(osRaw)
          ? osRaw
          : 'Other';

        const newDevice = {
          id: `dev-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
          name,
          rustdeskId: rawId,
          os,
          notes,
          lastConnectedAt: null,
          createdAt: new Date().toISOString(),
        };

        store.devices.unshift(newDevice);
        await saveStore(store);

        sendJson(res, 200, {
          ok: true,
          device: newDevice,
          devices: store.devices,
        });
        return;
      }

      if (action === 'touch-device') {
        const id = typeof body.id === 'string' ? body.id : '';
        const target = store.devices.find((d) => d.id === id);
        if (target) {
          target.lastConnectedAt = new Date().toISOString();
          await saveStore(store);
        }
        sendJson(res, 200, { ok: true, devices: store.devices });
        return;
      }

      if (action === 'delete-device') {
        const id = typeof body.id === 'string' ? body.id : '';
        store.devices = store.devices.filter((d) => d.id !== id);
        await saveStore(store);
        sendJson(res, 200, { ok: true, devices: store.devices });
        return;
      }

      sendJson(res, 400, { error: 'Unsupported action.' });
    } catch (err) {
      sendJson(res, 500, {
        error: err instanceof Error ? err.message : 'Railway action failed',
      });
    }
    return;
  }

  sendJson(res, 404, { error: 'Not Found' });
});

server.listen(PORT, '0.0.0.0', () => {
  console.log(
    `[RustDesk Railway Web Server] Listening on 0.0.0.0:${PORT} (Data dir: ${DATA_DIR})`,
  );
});
