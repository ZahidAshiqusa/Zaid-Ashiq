import { Resvg } from '@resvg/resvg-js';

export interface ReceiptRenderData {
  receiptNumber: string;
  paidAt: string;
  customerName: string;
  customerPhone: string;
  cnic: string;
  productName: string;
  installmentId: string;
  monthNumber: number;
  tenureMonths: number;
  amountPaidToday: number;
  totalPlanAmount: number;
  totalPaidSoFar: number;
  remainingBalance: number;
  nextDueDate: string | null;
  headOfficeAddress: string;
  helplineDisplay: string;
  trackingUrl: string;
}

function escapeXml(value: string): string {
  return String(value || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function formatPkr(amount: number): string {
  return `PKR ${Math.round(Number(amount || 0)).toLocaleString('en-US')}`;
}

function formatDateTimePKT(iso: string): string {
  try {
    return new Date(iso).toLocaleString('en-PK', {
      timeZone: 'Asia/Karachi',
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      hour12: true,
    });
  } catch {
    return iso;
  }
}

export function buildOfficialReceiptSvg(data: ReceiptRenderData): string {
  const paidDateStr = formatDateTimePKT(data.paidAt);
  const nextDueText = data.nextDueDate
    ? formatDateTimePKT(`${data.nextDueDate}T05:00:00.000Z`).split(',')[0]
    : 'PLAN COMPLETED — ZERO BALANCE';

  const productTitle =
    data.productName.length > 52 ? `${data.productName.slice(0, 49)}...` : data.productName;

  return `<?xml version="1.0" encoding="UTF-8"?>
<svg width="1200" height="1600" viewBox="0 0 1200 1600" fill="none" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <linearGradient id="headerBg" x1="0" y1="0" x2="1200" y2="300" gradientUnits="userSpaceOnUse">
      <stop offset="0%" stop-color="#0F172A"/>
      <stop offset="65%" stop-color="#1E293B"/>
      <stop offset="100%" stop-color="#991B1B"/>
    </linearGradient>
    <linearGradient id="paidStamp" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#16A34A"/>
      <stop offset="100%" stop-color="#15803D"/>
    </linearGradient>
    <linearGradient id="summaryCard" x1="0" y1="0" x2="1080" y2="360" gradientUnits="userSpaceOnUse">
      <stop offset="0%" stop-color="#0F172A"/>
      <stop offset="100%" stop-color="#1E293B"/>
    </linearGradient>
  </defs>

  <!-- Canvas -->
  <rect width="1200" height="1600" fill="#F8FAFC"/>
  <rect x="36" y="36" width="1128" height="1528" rx="28" fill="#FFFFFF" stroke="#E2E8F0" stroke-width="2"/>

  <!-- Official Header Banner -->
  <path d="M36 64 C36 48.536 48.536 36 64 36 H1136 C1151.46 36 1164 48.536 1164 64 V308 H36 V64 Z" fill="url(#headerBg)"/>
  <rect x="36" y="302" width="1128" height="8" fill="#D32F2F"/>

  <!-- Brand Emblem -->
  <rect x="84" y="84" width="76" height="76" rx="18" fill="#D32F2F"/>
  <text x="122" y="137" text-anchor="middle" fill="#FFFFFF" font-family="DejaVu Sans, Arial, sans-serif" font-size="38" font-weight="700">AM</text>

  <text x="184" y="118" fill="#FFFFFF" font-family="DejaVu Sans, Arial, sans-serif" font-size="36" font-weight="700">AL MUMTAZ GROUP OF ELECTRONICS</text>
  <text x="184" y="154" fill="#CBD5E1" font-family="DejaVu Sans, Arial, sans-serif" font-size="20">OFFICIAL INSTALLMENT PAYMENT RECEIPT  |  ALMUMTAZ.COM.PK</text>
  <text x="84" y="216" fill="#E2E8F0" font-family="DejaVu Sans, Arial, sans-serif" font-size="18">Head Office: ${escapeXml(data.headOfficeAddress)}</text>
  <text x="84" y="248" fill="#FCA5A5" font-family="DejaVu Sans, Arial, sans-serif" font-size="19" font-weight="700">24/7 Helpline &amp; WhatsApp: ${escapeXml(data.helplineDisplay)}   |   50+ Showrooms Across Pakistan</text>

  <!-- PAID & VERIFIED Stamp Badge -->
  <rect x="820" y="346" width="296" height="78" rx="14" fill="url(#paidStamp)"/>
  <circle cx="862" cy="385" r="18" fill="#FFFFFF" fill-opacity="0.22"/>
  <path d="M854 385 L860 391 L872 378" stroke="#FFFFFF" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>
  <text x="894" y="393" fill="#FFFFFF" font-family="DejaVu Sans, Arial, sans-serif" font-size="24" font-weight="700">PAID &amp; VERIFIED</text>

  <!-- Receipt Reference Header -->
  <text x="84" y="374" fill="#64748B" font-family="DejaVu Sans, Arial, sans-serif" font-size="17" font-weight="700">OFFICIAL RECEIPT NUMBER</text>
  <text x="84" y="416" fill="#0F172A" font-family="DejaVu Sans Mono, Courier New, monospace" font-size="32" font-weight="700">${escapeXml(data.receiptNumber)}</text>
  <text x="84" y="452" fill="#475569" font-family="DejaVu Sans, Arial, sans-serif" font-size="18">Payment Timestamp (PKT): ${escapeXml(paidDateStr)}</text>

  <line x1="84" y1="482" x2="1116" y2="482" stroke="#E2E8F0" stroke-width="2"/>

  <!-- Customer & Plan Details Grid -->
  <text x="84" y="528" fill="#D32F2F" font-family="DejaVu Sans, Arial, sans-serif" font-size="18" font-weight="700">CUSTOMER &amp; INSTALLMENT ACCOUNT DETAILS</text>

  <!-- Left Column -->
  <text x="84" y="574" fill="#64748B" font-family="DejaVu Sans, Arial, sans-serif" font-size="16">CUSTOMER NAME</text>
  <text x="84" y="606" fill="#0F172A" font-family="DejaVu Sans, Arial, sans-serif" font-size="24" font-weight="700">${escapeXml(data.customerName)}</text>

  <text x="84" y="662" fill="#64748B" font-family="DejaVu Sans, Arial, sans-serif" font-size="16">MOBILE / WHATSAPP NUMBER</text>
  <text x="84" y="694" fill="#0F172A" font-family="DejaVu Sans Mono, Courier New, monospace" font-size="23" font-weight="700">+${escapeXml(data.customerPhone)}</text>

  <text x="84" y="750" fill="#64748B" font-family="DejaVu Sans, Arial, sans-serif" font-size="16">CNIC NUMBER</text>
  <text x="84" y="782" fill="#0F172A" font-family="DejaVu Sans Mono, Courier New, monospace" font-size="23" font-weight="700">${escapeXml(data.cnic)}</text>

  <!-- Right Column -->
  <text x="630" y="574" fill="#64748B" font-family="DejaVu Sans, Arial, sans-serif" font-size="16">INSTALLMENT PLAN ID</text>
  <text x="630" y="606" fill="#2563EB" font-family="DejaVu Sans Mono, Courier New, monospace" font-size="24" font-weight="700">${escapeXml(data.installmentId)}</text>

  <text x="630" y="662" fill="#64748B" font-family="DejaVu Sans, Arial, sans-serif" font-size="16">INSTALLMENT PAID</text>
  <text x="630" y="694" fill="#16A34A" font-family="DejaVu Sans, Arial, sans-serif" font-size="24" font-weight="700">Installment #${data.monthNumber} of ${data.tenureMonths}</text>

  <text x="630" y="750" fill="#64748B" font-family="DejaVu Sans, Arial, sans-serif" font-size="16">PAYMENT STATUS</text>
  <text x="630" y="782" fill="#16A34A" font-family="DejaVu Sans, Arial, sans-serif" font-size="23" font-weight="700">Settled &amp; Recorded</text>

  <!-- Appliance Banner -->
  <rect x="84" y="824" width="1032" height="96" rx="16" fill="#F1F5F9" stroke="#CBD5E1" stroke-width="1.5"/>
  <text x="114" y="860" fill="#64748B" font-family="DejaVu Sans, Arial, sans-serif" font-size="15" font-weight="700">APPLIANCE / PRODUCT DESCRIPTION</text>
  <text x="114" y="896" fill="#0F172A" font-family="DejaVu Sans, Arial, sans-serif" font-size="24" font-weight="700">${escapeXml(productTitle)}</text>

  <!-- Highlighted Financial Summary Box -->
  <rect x="84" y="952" width="1032" height="390" rx="22" fill="url(#summaryCard)"/>

  <text x="124" y="1008" fill="#94A3B8" font-family="DejaVu Sans, Arial, sans-serif" font-size="18" font-weight="700">AMOUNT PAID TODAY</text>
  <text x="124" y="1068" fill="#4ADE80" font-family="DejaVu Sans Mono, Courier New, monospace" font-size="52" font-weight="700">${escapeXml(formatPkr(data.amountPaidToday))}</text>

  <line x1="124" y1="1102" x2="1076" y2="1102" stroke="#334155" stroke-width="1.5"/>

  <text x="124" y="1148" fill="#CBD5E1" font-family="DejaVu Sans, Arial, sans-serif" font-size="20">Total Installment Plan Value</text>
  <text x="1076" y="1148" text-anchor="end" fill="#FFFFFF" font-family="DejaVu Sans Mono, Courier New, monospace" font-size="24" font-weight="700">${escapeXml(formatPkr(data.totalPlanAmount))}</text>

  <text x="124" y="1198" fill="#CBD5E1" font-family="DejaVu Sans, Arial, sans-serif" font-size="20">Total Paid to Date (incl. Down Payment)</text>
  <text x="1076" y="1198" text-anchor="end" fill="#86EFAC" font-family="DejaVu Sans Mono, Courier New, monospace" font-size="24" font-weight="700">${escapeXml(formatPkr(data.totalPaidSoFar))}</text>

  <text x="124" y="1248" fill="#CBD5E1" font-family="DejaVu Sans, Arial, sans-serif" font-size="20">Remaining Balance</text>
  <text x="1076" y="1248" text-anchor="end" fill="#FDE047" font-family="DejaVu Sans Mono, Courier New, monospace" font-size="26" font-weight="700">${escapeXml(formatPkr(data.remainingBalance))}</text>

  <rect x="124" y="1274" width="952" height="48" rx="10" fill="#1E3A8A"/>
  <text x="148" y="1305" fill="#BFDBFE" font-family="DejaVu Sans, Arial, sans-serif" font-size="18" font-weight="700">NEXT INSTALLMENT DUE DATE:</text>
  <text x="1052" y="1305" text-anchor="end" fill="#FFFFFF" font-family="DejaVu Sans, Arial, sans-serif" font-size="20" font-weight="700">${escapeXml(nextDueText)}</text>

  <!-- Official Verification Footer -->
  <text x="84" y="1398" fill="#0F172A" font-family="DejaVu Sans, Arial, sans-serif" font-size="19" font-weight="700">Digitally Verified Official Receipt — No Physical Signature Required</text>
  <text x="84" y="1432" fill="#475569" font-family="DejaVu Sans, Arial, sans-serif" font-size="17">Verify your complete payment ledger and download payment receipts anytime at:</text>
  <text x="84" y="1464" fill="#2563EB" font-family="DejaVu Sans Mono, Courier New, monospace" font-size="19" font-weight="700">${escapeXml(data.trackingUrl)}</text>

  <line x1="84" y1="1496" x2="1116" y2="1496" stroke="#E2E8F0" stroke-width="1.5"/>
  <text x="600" y="1532" text-anchor="middle" fill="#64748B" font-family="DejaVu Sans, Arial, sans-serif" font-size="16">© 2026 Al Mumtaz Group of Electronics | Official Automated WhatsApp &amp; Ledger System</text>
</svg>`;
}

export function renderOfficialReceiptPng(data: ReceiptRenderData): Buffer {
  const svg = buildOfficialReceiptSvg(data);
  const resvg = new Resvg(svg, {
    fitTo: {
      mode: 'width',
      value: 1200,
    },
    font: {
      loadSystemFonts: true,
    },
  });
  const rendered = resvg.render();
  return Buffer.from(rendered.asPng());
}
