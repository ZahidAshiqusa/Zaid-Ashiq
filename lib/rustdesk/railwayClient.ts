export interface RustDeskRailwayConnectionInfo {
  configured: boolean;
  connected: boolean;
  url: string;
  siteUrl: string;
  rustdeskUrl: string;
  envVarName: string;
  source: 'env' | 'settings' | 'unconfigured';
  mode: 'railway-remote' | 'local-embedded';
  message: string;
}

export function normalizeRustDeskRailwayUrl(rawUrl?: string | null): string {
  const candidate = String(rawUrl || '')
    .trim()
    .replace(/\/+$/, '');
  if (!candidate) return '';

  // Support bare domains or IP addresses pasted directly by the user
  let withProtocol = candidate;
  if (!/^[a-zA-Z][a-zA-Z0-9+.-]*:\/\//.test(candidate)) {
    if (
      candidate.startsWith('localhost') ||
      /^\d{1,3}(\.\d{1,3}){3}(:\d+)?(\/.*)?$/.test(candidate)
    ) {
      withProtocol = `http://${candidate}`;
    } else if (/^[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}(:\d+)?(\/.*)?$/.test(candidate)) {
      withProtocol = `https://${candidate}`;
    } else {
      return '';
    }
  }

  try {
    const parsed = new URL(withProtocol);
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
      return `${parsed.origin}${parsed.pathname}`.replace(/\/+$/, '');
    }
    return '';
  } catch {
    return '';
  }
}

export function extractHostFromUrl(rawUrl?: string | null): string {
  const normalized = normalizeRustDeskRailwayUrl(rawUrl);
  if (!normalized) {
    return String(rawUrl || '')
      .trim()
      .replace(/^https?:\/\//i, '')
      .split('/')[0]
      .split(':')[0]
      .trim();
  }
  try {
    const parsed = new URL(normalized);
    return parsed.hostname;
  } catch {
    return '';
  }
}

export function resolveSiteUrl(
  customSiteUrl?: string | null,
  requestOrigin?: string | null,
): string {
  const envSiteCandidates = [
    process.env.SITE_URL,
    process.env.NEXT_PUBLIC_SITE_URL,
    process.env.STORE_BASE_URL,
    process.env.APP_URL,
  ];
  for (const val of envSiteCandidates) {
    const normalized = normalizeRustDeskRailwayUrl(val);
    if (normalized) return normalized;
  }
  const normalizedCustom = normalizeRustDeskRailwayUrl(customSiteUrl);
  if (normalizedCustom) return normalizedCustom;

  const normalizedOrigin = normalizeRustDeskRailwayUrl(requestOrigin);
  if (normalizedOrigin) return normalizedOrigin;

  return '';
}

export function resolveRustDeskRailwayConfig(customOverrideUrl?: string | null): {
  baseUrl: string;
  apiSecret: string;
  source: 'env' | 'settings' | 'unconfigured';
  envVarName: string;
} {
  const envCandidates: Array<[string, string | undefined]> = [
    ['RUSTDESK_URL', process.env.RUSTDESK_URL],
    ['RUSTDESKRAILWAY_URL', process.env.RUSTDESKRAILWAY_URL],
    ['RUSTDESK_RAILWAY_URL', process.env.RUSTDESK_RAILWAY_URL],
    ['NEXT_PUBLIC_RUSTDESK_URL', process.env.NEXT_PUBLIC_RUSTDESK_URL],
    ['NEXT_PUBLIC_RUSTDESKRAILWAY_URL', process.env.NEXT_PUBLIC_RUSTDESKRAILWAY_URL],
    [
      'NEXT_PUBLIC_RUSTDESK_RAILWAY_URL',
      process.env.NEXT_PUBLIC_RUSTDESK_RAILWAY_URL,
    ],
  ];

  for (const [name, value] of envCandidates) {
    const normalized = normalizeRustDeskRailwayUrl(value);
    if (normalized) {
      return {
        baseUrl: normalized,
        apiSecret: String(process.env.RUSTDESK_API_SECRET || '').trim(),
        source: 'env',
        envVarName: name,
      };
    }
  }

  const normalizedCustom = normalizeRustDeskRailwayUrl(customOverrideUrl);
  if (normalizedCustom) {
    return {
      baseUrl: normalizedCustom,
      apiSecret: String(process.env.RUSTDESK_API_SECRET || '').trim(),
      source: 'settings',
      envVarName: 'RUSTDESK_URL',
    };
  }

  return {
    baseUrl: '',
    apiSecret: String(process.env.RUSTDESK_API_SECRET || '').trim(),
    source: 'unconfigured',
    envVarName: 'RUSTDESK_URL',
  };
}

function buildRailwayHeaders(apiSecret: string): Record<string, string> {
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
  };
  if (apiSecret) {
    headers['x-rustdesk-secret'] = apiSecret;
    headers['Authorization'] = `Bearer ${apiSecret}`;
  }
  return headers;
}

export async function fetchFromRustDeskRailway<T = Record<string, unknown>>(
  method: 'GET' | 'POST',
  body?: Record<string, unknown>,
  customOverrideUrl?: string | null,
  customSiteUrl?: string | null,
): Promise<{
  ok: boolean;
  status: number;
  data: T | null;
  connection: RustDeskRailwayConnectionInfo;
}> {
  const { baseUrl, apiSecret, source, envVarName } =
    resolveRustDeskRailwayConfig(customOverrideUrl);
  const resolvedSite = resolveSiteUrl(customSiteUrl);

  if (!baseUrl) {
    return {
      ok: false,
      status: 0,
      data: null,
      connection: {
        configured: false,
        connected: false,
        url: '',
        siteUrl: resolvedSite,
        rustdeskUrl: '',
        envVarName,
        source: 'unconfigured',
        mode: 'local-embedded',
        message:
          'Paste your RUSTDESK_URL above (or set RUSTDESK_URL / SITE_URL in environment variables) to auto-configure your server.',
      },
    };
  }

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 5000);

  try {
    const res = await fetch(`${baseUrl}/api/portal`, {
      method,
      headers: buildRailwayHeaders(apiSecret),
      body: method === 'POST' && body ? JSON.stringify(body) : undefined,
      cache: 'no-store',
      signal: controller.signal,
    });

    const json = (await res.json().catch(() => null)) as T | null;

    return {
      ok: res.ok,
      status: res.status,
      data: json,
      connection: {
        configured: true,
        connected: true,
        url: baseUrl,
        siteUrl: resolvedSite,
        rustdeskUrl: baseUrl,
        envVarName,
        source,
        mode: 'railway-remote',
        message: `Connected to RustDesk Web Server (${baseUrl})`,
      },
    };
  } catch (err) {
    const reason =
      err instanceof Error ? err.message : 'Server endpoint unreachable';
    return {
      ok: false,
      status: 502,
      data: null,
      connection: {
        configured: true,
        connected: false,
        url: baseUrl,
        siteUrl: resolvedSite,
        rustdeskUrl: baseUrl,
        envVarName,
        source,
        mode: 'local-embedded',
        message: `Auto-configured host from ${baseUrl} (${reason} — running local server engine)`,
      },
    };
  } finally {
    clearTimeout(timeout);
  }
}
