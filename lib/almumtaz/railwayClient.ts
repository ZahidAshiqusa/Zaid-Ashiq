import axios from 'axios';
import type { Category, InstallmentRecord, OrderRecord, Product, SiteSettings } from './types';

function getRailwayConfig() {
  const rawUrl = String(process.env.RAILWAY_WHATSAPP_URL || process.env.RAILWAY_URL || '').trim().replace(/\/+$/, '');
  const apiSecret = String(process.env.WHATSAPP_API_SECRET || '').trim();
  let baseUrl = '';
  if (rawUrl) {
    try {
      const parsed = new URL(rawUrl);
      if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
        baseUrl = rawUrl;
      }
    } catch {
      baseUrl = '';
    }
  }
  return { baseUrl, apiSecret, configured: Boolean(baseUrl) };
}

function buildHeaders(apiSecret: string) {
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
  };
  if (apiSecret) {
    headers['x-api-secret'] = apiSecret;
    headers['Authorization'] = `Bearer ${apiSecret}`;
  }
  return headers;
}

export interface RailwayStatusResult {
  configured: boolean;
  connected: boolean;
  state: 'connected' | 'connecting' | 'disconnected' | 'unconfigured';
  linkedNumber: string | null;
  connectedSessions: string[];
  message: string;
}

export async function getRailwayStatus(): Promise<RailwayStatusResult> {
  const { baseUrl, apiSecret, configured } = getRailwayConfig();
  if (!configured) {
    return {
      configured: false,
      connected: false,
      state: 'unconfigured',
      linkedNumber: null,
      connectedSessions: [],
      message: 'RAILWAY_WHATSAPP_URL environment variable is not configured yet.',
    };
  }

  try {
    const res = await axios.get(`${baseUrl}/api/status`, {
      headers: buildHeaders(apiSecret),
      timeout: 7000,
    });
    const data = res.data || {};
    const sessions: string[] = Array.isArray(data.connectedSessions) ? data.connectedSessions : [];
    const connected = Boolean(data.connected || sessions.length > 0);
    return {
      configured: true,
      connected,
      state: connected ? 'connected' : data.state === 'connecting' ? 'connecting' : 'disconnected',
      linkedNumber: data.linkedNumber || sessions[0] || null,
      connectedSessions: sessions,
      message: connected
        ? `Connected (${data.linkedNumber || sessions[0] || 'Active Session'})`
        : 'Relay reachable — awaiting 8-digit WhatsApp pairing.',
    };
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : 'Unable to reach Railway relay';
    return {
      configured: true,
      connected: false,
      state: 'disconnected',
      linkedNumber: null,
      connectedSessions: [],
      message: `Relay unreachable: ${msg}`,
    };
  }
}

export async function requestRailwayPairingCode(phoneNumber: string): Promise<{
  success: boolean;
  code?: string;
  alreadyConnected?: boolean;
  message: string;
}> {
  const { baseUrl, apiSecret, configured } = getRailwayConfig();
  if (!configured) {
    return {
      success: false,
      message: 'Configure RAILWAY_WHATSAPP_URL and WHATSAPP_API_SECRET in environment variables first.',
    };
  }

  const res = await axios.post(
    `${baseUrl}/api/pair`,
    { phoneNumber },
    { headers: buildHeaders(apiSecret), timeout: 25000 }
  );
  const data = res.data || {};
  return {
    success: Boolean(data.success),
    code: data.code,
    alreadyConnected: Boolean(data.alreadyConnected),
    message: data.message || (data.code ? 'Pairing code generated.' : 'Request processed.'),
  };
}

export async function disconnectRailwayWhatsApp(phoneNumber?: string): Promise<{ success: boolean; message: string }> {
  const { baseUrl, apiSecret, configured } = getRailwayConfig();
  if (!configured) {
    return { success: false, message: 'RAILWAY_WHATSAPP_URL not configured.' };
  }
  const endpoint = phoneNumber
    ? `${baseUrl}/api/whatsapp/session/${encodeURIComponent(phoneNumber)}`
    : `${baseUrl}/api/whatsapp/sessions/clear`;
  if (phoneNumber) {
    await axios.delete(endpoint, { headers: buildHeaders(apiSecret), timeout: 10000 });
  } else {
    await axios.post(endpoint, {}, { headers: buildHeaders(apiSecret), timeout: 10000 });
  }
  return { success: true, message: 'WhatsApp session disconnected.' };
}

export async function syncCatalogToRailway(
  products: Product[],
  categories: Category[],
  settings: SiteSettings
): Promise<{ synced: boolean; message: string }> {
  const { baseUrl, apiSecret, configured } = getRailwayConfig();
  if (!configured) {
    return { synced: false, message: 'Skipped sync (RAILWAY_WHATSAPP_URL not configured).' };
  }
  try {
    await axios.post(
      `${baseUrl}/api/sync-catalog`,
      {
        storeName: settings.brandName,
        helpline: settings.helplineDisplay,
        minDownPaymentPercent: settings.minDownPaymentPercent,
        categories: categories.map((c) => ({ id: c.id, name: c.name, brands: c.brands })),
        products: products.map((p) => ({
          id: p.id,
          sku: p.sku,
          title: p.title,
          category: p.category,
          brand: p.brand,
          regularPrice: p.regularPrice,
          salePrice: p.salePrice,
          stockStatus: p.stockStatus,
          callForPrice: p.callForPrice,
          installmentEligible: p.installmentEligible,
        })),
      },
      { headers: buildHeaders(apiSecret), timeout: 10000 }
    );
    return { synced: true, message: `Synced ${products.length} products to Railway WhatsApp bot.` };
  } catch (err: unknown) {
    return { synced: false, message: err instanceof Error ? err.message : 'Sync failed' };
  }
}

export async function sendOtpViaRailway(payload: {
  phone: string;
  customerName: string;
  otpCode: string;
  referenceId: string;
  type: 'ORDER' | 'INSTALLMENT';
}): Promise<{ delivered: boolean; message: string }> {
  const { baseUrl, apiSecret, configured } = getRailwayConfig();
  if (!configured) {
    return { delivered: false, message: 'Relay not configured.' };
  }
  try {
    await axios.post(`${baseUrl}/api/send-otp`, payload, {
      headers: buildHeaders(apiSecret),
      timeout: 10000,
    });
    return { delivered: true, message: 'OTP dispatched via Railway WhatsApp relay.' };
  } catch (err: unknown) {
    return { delivered: false, message: err instanceof Error ? err.message : 'OTP relay failed' };
  }
}

export async function sendOrderConfirmedViaRailway(
  order: OrderRecord,
  trackingUrl: string
): Promise<{ delivered: boolean; message: string }> {
  const { baseUrl, apiSecret, configured } = getRailwayConfig();
  if (!configured) {
    return { delivered: false, message: 'Relay not configured.' };
  }
  try {
    await axios.post(
      `${baseUrl}/api/order-confirmed`,
      { order, trackingUrl },
      { headers: buildHeaders(apiSecret), timeout: 10000 }
    );
    return { delivered: true, message: 'Order confirmation sent via WhatsApp.' };
  } catch (err: unknown) {
    return { delivered: false, message: err instanceof Error ? err.message : 'Relay failed' };
  }
}

export async function sendInstallmentApprovedViaRailway(
  plan: InstallmentRecord,
  trackingUrl: string
): Promise<{ delivered: boolean; message: string }> {
  const { baseUrl, apiSecret, configured } = getRailwayConfig();
  if (!configured) {
    return { delivered: false, message: 'Relay not configured.' };
  }
  try {
    await axios.post(
      `${baseUrl}/api/send-installment-reminder`,
      {
        mode: 'APPROVED',
        customerName: plan.applicantName,
        customerPhone: plan.customerPhone,
        productName: plan.productName,
        installmentId: plan.installmentId,
        monthNumber: 1,
        tenureMonths: plan.tenureMonths,
        amount: plan.monthlyEMI,
        dueDate: plan.nextDueDate || '1st of Next Month',
        trackingUrl,
      },
      { headers: buildHeaders(apiSecret), timeout: 10000 }
    );
    return { delivered: true, message: 'Approval notification dispatched via WhatsApp.' };
  } catch (err: unknown) {
    return { delivered: false, message: err instanceof Error ? err.message : 'Relay failed' };
  }
}

export async function sendInstallmentReminderViaRailway(payload: {
  customerName: string;
  customerPhone: string;
  productName: string;
  installmentId: string;
  monthNumber: number;
  tenureMonths: number;
  amount: number;
  dueDate: string;
  trackingUrl: string;
}): Promise<{ delivered: boolean; status: string }> {
  const { baseUrl, apiSecret, configured } = getRailwayConfig();
  if (!configured) {
    return { delivered: false, status: 'QUEUED_NO_RELAY' };
  }
  try {
    await axios.post(`${baseUrl}/api/send-installment-reminder`, payload, {
      headers: buildHeaders(apiSecret),
      timeout: 12000,
    });
    return { delivered: true, status: 'SENT_VIA_WHATSAPP' };
  } catch {
    return { delivered: false, status: 'RELAY_FAILED' };
  }
}

export async function sendHdReceiptViaRailway(payload: {
  customerName: string;
  customerPhone: string;
  productName: string;
  installmentId: string;
  receiptNumber: string;
  monthNumber: number;
  tenureMonths: number;
  amountPaidToday: number;
  totalPlanAmount: number;
  totalPaidSoFar: number;
  remainingBalance: number;
  nextDueDate: string | null;
  receiptPngBase64: string;
  trackingUrl: string;
}): Promise<{ delivered: boolean; message: string }> {
  const { baseUrl, apiSecret, configured } = getRailwayConfig();
  if (!configured) {
    return { delivered: false, message: 'Receipt saved in portal (RAILWAY_WHATSAPP_URL not configured).' };
  }
  try {
    await axios.post(`${baseUrl}/api/send-hd-receipt`, payload, {
      headers: buildHeaders(apiSecret),
      timeout: 20000,
    });
    return { delivered: true, message: 'Full HD 1200x1600 PNG receipt sent to customer WhatsApp.' };
  } catch (err: unknown) {
    return {
      delivered: false,
      message: `Receipt saved in portal; WhatsApp relay returned: ${err instanceof Error ? err.message : 'Error'}`,
    };
  }
}
