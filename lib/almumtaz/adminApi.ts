import crypto from 'node:crypto';
import { NextResponse, type NextRequest } from 'next/server';
import {
  bulkUpdatePrices,
  claimFirstRunAdmin,
  createAdminSession,
  deleteBranch,
  deleteBrand,
  deleteCareerApplication,
  deleteCategory,
  deleteContactMessage,
  deleteCoupon,
  deleteProduct,
  exportFullBackup,
  generateMonthlySchedule,
  getAdminAuthMode,
  getAllBranches,
  getAllBrands,
  getAllCareerApplications,
  getAllCategories,
  getAllContactMessages,
  getAllCoupons,
  getAllInstallments,
  getAllOrders,
  getAllProducts,
  getAllReminderLogs,
  getDatabaseStatus,
  getInstallmentById,
  getLastCronRun,
  getOrderById,
  getSiteSettings,
  restoreFullBackup,
  revokeAdminSession,
  saveReceiptPng,
  saveSiteSettings,
  updateCareerApplication,
  updateContactMessage,
  updateInstallmentRecord,
  updateOrderRecord,
  upsertBranch,
  upsertBrand,
  upsertCategory,
  upsertCoupon,
  upsertProduct,
  validateAdminSession,
  verifyAdminLogin,
} from './db';
import {
  disconnectRailwayWhatsApp,
  getRailwayStatus,
  requestRailwayPairingCode,
  sendHdReceiptViaRailway,
  sendInstallmentApprovedViaRailway,
  syncCatalogToRailway,
} from './railwayClient';
import { renderOfficialReceiptPng } from './receiptGenerator';
import { normalizePakistanPhone, slugify } from './seedData';
import {
  authenticateAdminRequest,
  buildClearSessionCookieHeader,
  buildSessionCookieHeader,
  extractAdminToken,
  getBaseUrl,
  isSafeHttpUrl,
  isSafeImageUrl,
  isValidCsrfRequest,
  runInstallmentReminderCron,
  triggerCatalogSyncInBackground,
} from './serverHelpers';
import { getSupabaseConfigStatus } from './supabaseClient';
import type {
  Branch,
  Brand,
  CareerApplication,
  Category,
  ContactMessage,
  Coupon,
  InstallmentRecord,
  OrderRecord,
  Product,
  SiteSettings,
} from './types';

async function safeJson(req: NextRequest): Promise<Record<string, unknown>> {
  try {
    const parsed = await req.json();
    return parsed && typeof parsed === 'object' ? (parsed as Record<string, unknown>) : {};
  } catch {
    return {};
  }
}

export async function handleAlMumtazAdminApi(
  req: NextRequest,
  adminSegments: string[],
): Promise<NextResponse> {
  const method = req.method.toUpperCase();
  const routeKey = adminSegments.join('/');

  if (!isValidCsrfRequest(req)) {
    return NextResponse.json({ error: 'Invalid request origin.' }, { status: 403 });
  }

  // GET /api/almumtaz/admin/auth-state
  if (method === 'GET' && routeKey === 'auth-state') {
    try {
      const mode = await getAdminAuthMode();
      const token = extractAdminToken(req);
      const username = await validateAdminSession(token);
      return NextResponse.json({
        authenticated: Boolean(username),
        username,
        envConfigured: mode.envConfigured,
        needsFirstRunSetup: mode.needsFirstRunSetup,
      });
    } catch (err) {
      return NextResponse.json(
        { error: err instanceof Error ? err.message : 'Failed to inspect auth state.' },
        { status: 500 },
      );
    }
  }

  // POST /api/almumtaz/admin/bootstrap-claim
  if (method === 'POST' && routeKey === 'bootstrap-claim') {
    try {
      const body = await safeJson(req);
      const username = String(body.username || '');
      const password = String(body.password || '');
      await claimFirstRunAdmin(username, password);
      const cleanUser = username.trim();
      const token = await createAdminSession(cleanUser);
      const res = NextResponse.json({ success: true, username: cleanUser, token });
      res.headers.set('Set-Cookie', buildSessionCookieHeader(token));
      return res;
    } catch (err) {
      return NextResponse.json(
        { error: err instanceof Error ? err.message : 'Setup failed.' },
        { status: 400 },
      );
    }
  }

  // POST /api/almumtaz/admin/login
  if (method === 'POST' && routeKey === 'login') {
    try {
      const body = await safeJson(req);
      const username = String(body.username || '');
      const password = String(body.password || '');
      const valid = await verifyAdminLogin(username, password);
      if (!valid) {
        return NextResponse.json(
          { error: 'Invalid admin username or password.' },
          { status: 401 },
        );
      }
      const cleanUser = username.trim();
      const token = await createAdminSession(cleanUser);
      const res = NextResponse.json({ success: true, username: cleanUser, token });
      res.headers.set('Set-Cookie', buildSessionCookieHeader(token));
      return res;
    } catch (err) {
      return NextResponse.json(
        { error: err instanceof Error ? err.message : 'Login error.' },
        { status: 500 },
      );
    }
  }

  // POST /api/almumtaz/admin/logout
  if (method === 'POST' && routeKey === 'logout') {
    const token = extractAdminToken(req);
    await revokeAdminSession(token);
    const res = NextResponse.json({ success: true });
    res.headers.set('Set-Cookie', buildClearSessionCookieHeader());
    return res;
  }

  // Require authenticated admin session for every route below
  const adminUser = await authenticateAdminRequest(req);
  if (!adminUser) {
    return NextResponse.json({ error: 'Admin authentication required.' }, { status: 401 });
  }

  // GET /api/almumtaz/admin/overview
  if (method === 'GET' && routeKey === 'overview') {
    try {
      const [
        products,
        categories,
        brands,
        branches,
        settings,
        orders,
        installments,
        reminderLogs,
        contactMessages,
        coupons,
        careerApplications,
        whatsapp,
      ] = await Promise.all([
        getAllProducts(),
        getAllCategories(),
        getAllBrands(),
        getAllBranches(),
        getSiteSettings(),
        getAllOrders(),
        getAllInstallments(),
        getAllReminderLogs(),
        getAllContactMessages(),
        getAllCoupons(),
        getAllCareerApplications(),
        getRailwayStatus(),
      ]);

      const pendingCashOrders = orders.filter(
        (o) => !['Delivered', 'CANCELLED'].includes(o.orderStatus),
      ).length;
      const activeInstallmentPlans = installments.filter(
        (p) => p.approvalStatus === 'APPROVED_ACTIVE',
      ).length;
      const pendingOverdueInstallments = installments.reduce(
        (cnt, plan) =>
          cnt +
          plan.schedule.filter((s) => s.status === 'PENDING' || s.status === 'OVERDUE').length,
        0,
      );
      const unreadMessages = contactMessages.filter((m) => m.status === 'UNREAD').length;
      const newCareerForms = careerApplications.filter((a) => a.status === 'NEW').length;
      const nowMs = Date.now();
      const activeCoupons = coupons.filter(
        (c) => c.active && new Date(c.expiresAt).getTime() > nowMs,
      ).length;

      return NextResponse.json({
        kpis: {
          totalProducts: products.length,
          pendingCashOrders,
          activeInstallmentPlans,
          pendingOverdueInstallments,
          totalBranches: branches.length,
          unreadMessages,
          activeCoupons,
          newCareerForms,
        },
        whatsapp,
        products,
        categories,
        brands,
        branches,
        settings,
        orders,
        installments,
        reminderLogs,
        contactMessages,
        coupons,
        careerApplications,
      });
    } catch (err) {
      return NextResponse.json(
        { error: err instanceof Error ? err.message : 'Failed to load dashboard.' },
        { status: 500 },
      );
    }
  }

  // Contact Messages CRUD
  if (method === 'GET' && routeKey === 'messages') {
    const messages = await getAllContactMessages();
    return NextResponse.json({ messages });
  }

  if (method === 'PATCH' && adminSegments.length === 2 && adminSegments[0] === 'messages') {
    try {
      const body = await safeJson(req);
      const allowedStatuses = ['UNREAD', 'READ', 'REPLIED', 'RESOLVED'];
      const status =
        body.status && allowedStatuses.includes(String(body.status))
          ? (String(body.status) as ContactMessage['status'])
          : undefined;
      const adminNote =
        body.adminNote !== undefined ? String(body.adminNote).slice(0, 1000) : undefined;
      const updated = await updateContactMessage(adminSegments[1], { status, adminNote });
      if (!updated) {
        return NextResponse.json({ error: 'Message not found.' }, { status: 404 });
      }
      return NextResponse.json({ success: true, messageRecord: updated });
    } catch (err) {
      return NextResponse.json(
        { error: err instanceof Error ? err.message : 'Could not update message.' },
        { status: 500 },
      );
    }
  }

  if (method === 'DELETE' && adminSegments.length === 2 && adminSegments[0] === 'messages') {
    await deleteContactMessage(adminSegments[1]);
    return NextResponse.json({ success: true });
  }

  // Careers CRUD
  if (method === 'GET' && routeKey === 'careers') {
    const applications = await getAllCareerApplications();
    return NextResponse.json({ applications });
  }

  if (method === 'PATCH' && adminSegments.length === 2 && adminSegments[0] === 'careers') {
    try {
      const body = await safeJson(req);
      const allowedStatuses = ['NEW', 'REVIEWED', 'SHORTLISTED', 'HIRED', 'REJECTED'];
      const status =
        body.status && allowedStatuses.includes(String(body.status))
          ? (String(body.status) as CareerApplication['status'])
          : undefined;
      const adminNote =
        body.adminNote !== undefined ? String(body.adminNote).slice(0, 1000) : undefined;
      const updated = await updateCareerApplication(adminSegments[1], { status, adminNote });
      if (!updated) {
        return NextResponse.json({ error: 'Career application not found.' }, { status: 404 });
      }
      return NextResponse.json({ success: true, application: updated });
    } catch (err) {
      return NextResponse.json(
        { error: err instanceof Error ? err.message : 'Could not update career application.' },
        { status: 500 },
      );
    }
  }

  if (method === 'DELETE' && adminSegments.length === 2 && adminSegments[0] === 'careers') {
    await deleteCareerApplication(adminSegments[1]);
    return NextResponse.json({ success: true });
  }

  // Coupons CRUD
  if (method === 'GET' && routeKey === 'coupons') {
    const coupons = await getAllCoupons();
    return NextResponse.json({ coupons });
  }

  if (method === 'POST' && routeKey === 'coupons') {
    try {
      const b = await safeJson(req);
      const cleanCode = String(b.code || '')
        .trim()
        .toUpperCase()
        .replace(/[^A-Z0-9_-]/g, '')
        .slice(0, 32);
      if (cleanCode.length < 3) {
        return NextResponse.json(
          { error: 'Coupon code must be at least 3 alphanumeric characters.' },
          { status: 400 },
        );
      }
      const discountType = b.discountType === 'FIXED' ? 'FIXED' : 'PERCENT';
      const discountValue = Math.max(1, Math.round(Number(b.discountValue) || 0));
      if (discountType === 'PERCENT' && discountValue > 90) {
        return NextResponse.json(
          { error: 'Percentage discount cannot exceed 90%.' },
          { status: 400 },
        );
      }
      const expiresDate = new Date(String(b.expiresAt || ''));
      if (Number.isNaN(expiresDate.getTime())) {
        return NextResponse.json(
          { error: 'Please specify a valid expiry date and time.' },
          { status: 400 },
        );
      }

      const existing = (await getAllCoupons()).find((c) => c.id === String(b.id || ''));
      const coupon: Coupon = {
        id: existing?.id || String(b.id || `cpn-${Date.now()}`),
        code: cleanCode,
        title: String(b.title || `${cleanCode} Discount Offer`).trim().slice(0, 120),
        discountType,
        discountValue,
        minOrderAmount: Math.max(0, Math.round(Number(b.minOrderAmount) || 0)),
        maxDiscountAmount: Math.max(0, Math.round(Number(b.maxDiscountAmount) || 0)),
        usageLimit: Math.max(0, Math.round(Number(b.usageLimit) || 0)),
        usedCount: existing ? existing.usedCount : Math.max(0, Math.round(Number(b.usedCount) || 0)),
        expiresAt: expiresDate.toISOString(),
        active: b.active !== false,
        showOnStorefront: Boolean(b.showOnStorefront),
        createdAt: existing?.createdAt || new Date().toISOString(),
      };
      const saved = await upsertCoupon(coupon);
      return NextResponse.json({ success: true, coupon: saved });
    } catch (err) {
      return NextResponse.json(
        { error: err instanceof Error ? err.message : 'Failed to save coupon.' },
        { status: 400 },
      );
    }
  }

  if (method === 'DELETE' && adminSegments.length === 2 && adminSegments[0] === 'coupons') {
    await deleteCoupon(adminSegments[1]);
    return NextResponse.json({ success: true });
  }

  // Backup & Restore
  if (method === 'GET' && routeKey === 'backup') {
    const backup = await exportFullBackup();
    const res = NextResponse.json(backup);
    res.headers.set(
      'Content-Disposition',
      `attachment; filename="almumtaz-backup-${new Date().toISOString().slice(0, 10)}.json"`,
    );
    return res;
  }

  if (method === 'POST' && routeKey === 'restore') {
    try {
      const body = await safeJson(req);
      await restoreFullBackup(body);
      void triggerCatalogSyncInBackground();
      return NextResponse.json({ success: true, message: 'Database restored successfully.' });
    } catch (err) {
      return NextResponse.json(
        { error: err instanceof Error ? err.message : 'Restore failed.' },
        { status: 400 },
      );
    }
  }

  // Products CRUD & Bulk Price
  if (method === 'POST' && routeKey === 'products') {
    try {
      const body = await safeJson(req);
      const title = String(body.title || '').trim();
      if (!title) {
        return NextResponse.json({ error: 'Product title is required.' }, { status: 400 });
      }
      const salePrice = Math.max(0, Math.round(Number(body.salePrice) || 0));
      const regularPrice = Math.max(salePrice, Math.round(Number(body.regularPrice) || salePrice));
      const discountPercent =
        regularPrice > salePrice ? Math.round(((regularPrice - salePrice) / regularPrice) * 100) : 0;

      const images = Array.isArray(body.images)
        ? body.images
            .map((u: unknown) => String(u || '').trim())
            .filter((u: string) => u && isSafeImageUrl(u))
        : [];
      const videoUrl = isSafeHttpUrl(String(body.videoUrl || '').trim())
        ? String(body.videoUrl || '').trim()
        : '';

      const id = String(body.id || `prod-${Date.now()}`);
      const product: Product = {
        id,
        sku: String(body.sku || `ALM-${Date.now().toString().slice(-5)}`).trim(),
        title,
        slug: String(body.slug || slugify(`${title}-${id.slice(-4)}`)).trim(),
        category: String(body.category || 'Air Conditioners').trim(),
        subcategory: String(body.subcategory || '').trim(),
        brand: String(body.brand || 'Dawlance').trim(),
        regularPrice,
        salePrice,
        discountPercent,
        callForPrice: Boolean(body.callForPrice),
        stockStatus: body.stockStatus === 'Sold Out' ? 'Sold Out' : 'In Stock',
        variants: Array.isArray(body.variants) ? (body.variants as Product['variants']) : [],
        specifications:
          body.specifications && typeof body.specifications === 'object'
            ? (body.specifications as Record<string, string>)
            : {},
        images,
        videoUrl,
        rating: Math.min(5, Math.max(1, Number(body.rating) || 4.8)),
        badges: Array.isArray(body.badges) ? body.badges.map((b: unknown) => String(b)) : [],
        installmentEligible: body.installmentEligible !== false,
        featuredRow: body.featuredRow ? String(body.featuredRow) : undefined,
        priceRangeText: body.priceRangeText ? String(body.priceRangeText) : undefined,
      };

      await upsertProduct(product);
      void triggerCatalogSyncInBackground();
      return NextResponse.json({ success: true, product });
    } catch (err) {
      return NextResponse.json(
        { error: err instanceof Error ? err.message : 'Save product failed.' },
        { status: 400 },
      );
    }
  }

  if (method === 'DELETE' && adminSegments.length === 2 && adminSegments[0] === 'products') {
    await deleteProduct(adminSegments[1]);
    void triggerCatalogSyncInBackground();
    return NextResponse.json({ success: true });
  }

  if (method === 'POST' && routeKey === 'products/bulk-price') {
    try {
      const body = await safeJson(req);
      const { category = 'ALL', brand = 'ALL', mode = 'percent', value = 0 } = body;
      const numVal = Number(value);
      if (!Number.isFinite(numVal) || numVal === 0) {
        return NextResponse.json(
          { error: 'Enter a non-zero percentage or fixed PKR adjustment.' },
          { status: 400 },
        );
      }
      const updatedCount = await bulkUpdatePrices({
        category: String(category),
        brand: String(brand),
        mode: mode === 'fixed' ? 'fixed' : 'percent',
        value: numVal,
      });
      void triggerCatalogSyncInBackground();
      return NextResponse.json({ success: true, updatedCount });
    } catch (err) {
      return NextResponse.json(
        { error: err instanceof Error ? err.message : 'Bulk update failed.' },
        { status: 400 },
      );
    }
  }

  // Categories CRUD
  if (method === 'POST' && routeKey === 'categories') {
    const body = await safeJson(req);
    const name = String(body.name || '').trim();
    if (!name) {
      return NextResponse.json({ error: 'Category name is required.' }, { status: 400 });
    }
    const cat: Category = {
      id: String(body.id || `cat-${Date.now()}`),
      name,
      slug: String(body.slug || slugify(name)),
      icon: String(body.icon || 'Zap'),
      promoBadge: String(body.promoBadge || ''),
      subcategories: Array.isArray(body.subcategories) ? body.subcategories.map(String) : [],
      brands: Array.isArray(body.brands) ? body.brands.map(String) : [],
      displayCount: Number(body.displayCount) || 0,
      sortOrder: Number(body.sortOrder) || 99,
    };
    await upsertCategory(cat);
    void triggerCatalogSyncInBackground();
    return NextResponse.json({ success: true, category: cat });
  }

  if (method === 'DELETE' && adminSegments.length === 2 && adminSegments[0] === 'categories') {
    await deleteCategory(adminSegments[1]);
    void triggerCatalogSyncInBackground();
    return NextResponse.json({ success: true });
  }

  // Brands CRUD
  if (method === 'POST' && routeKey === 'brands') {
    const body = await safeJson(req);
    const name = String(body.name || '').trim();
    if (!name) {
      return NextResponse.json({ error: 'Brand name is required.' }, { status: 400 });
    }
    const brand: Brand = {
      id: String(body.id || `brand-${Date.now()}`),
      name,
      slug: String(body.slug || slugify(name)),
      featured: Boolean(body.featured),
    };
    await upsertBrand(brand);
    return NextResponse.json({ success: true, brand });
  }

  if (method === 'DELETE' && adminSegments.length === 2 && adminSegments[0] === 'brands') {
    await deleteBrand(adminSegments[1]);
    return NextResponse.json({ success: true });
  }

  // Site Settings
  if (method === 'PUT' && routeKey === 'settings') {
    try {
      const nextSettings = (await safeJson(req)) as unknown as SiteSettings;
      if (!nextSettings || typeof nextSettings !== 'object') {
        return NextResponse.json({ error: 'Invalid settings payload.' }, { status: 400 });
      }
      await saveSiteSettings(nextSettings);
      void triggerCatalogSyncInBackground();
      return NextResponse.json({ success: true, settings: nextSettings });
    } catch (err) {
      return NextResponse.json(
        { error: err instanceof Error ? err.message : 'Save settings failed.' },
        { status: 400 },
      );
    }
  }

  // Branches CRUD
  if (method === 'POST' && routeKey === 'branches') {
    const body = await safeJson(req);
    const branchName = String(body.branchName || '').trim();
    if (!branchName) {
      return NextResponse.json({ error: 'Branch name is required.' }, { status: 400 });
    }
    const address = String(body.address || '').trim();
    const q = encodeURIComponent(`${branchName}, ${address}`);
    const managerPhone = String(body.managerPhone || '').trim();
    const embedUrl = String(body.googleMapsEmbedUrl || '').trim();
    const directUrl = String(body.googleMapsDirectUrl || '').trim();

    const branch: Branch = {
      id: String(body.id || `branch-${Date.now()}`),
      branchName,
      city: String(body.city || 'Lahore').trim(),
      managerName: String(body.managerName || 'Branch Manager').trim(),
      managerPhone,
      whatsappNumber: normalizePakistanPhone(String(body.whatsappNumber || managerPhone)),
      address,
      timings: String(body.timings || 'Mon – Sun: 10:00 AM – 10:00 PM'),
      googleMapsEmbedUrl:
        embedUrl && isSafeHttpUrl(embedUrl)
          ? embedUrl
          : `https://maps.google.com/maps?q=${q}&t=&z=14&ie=UTF8&iwloc=&output=embed`,
      googleMapsDirectUrl:
        directUrl && isSafeHttpUrl(directUrl)
          ? directUrl
          : `https://www.google.com/maps/search/?api=1&query=${q}`,
      lat: Number(body.lat) || 31.5204,
      lng: Number(body.lng) || 74.3587,
    };
    await upsertBranch(branch);
    return NextResponse.json({ success: true, branch });
  }

  if (method === 'DELETE' && adminSegments.length === 2 && adminSegments[0] === 'branches') {
    await deleteBranch(adminSegments[1]);
    return NextResponse.json({ success: true });
  }

  // Orders Status
  if (
    method === 'PATCH' &&
    adminSegments.length === 3 &&
    adminSegments[0] === 'orders' &&
    adminSegments[2] === 'status'
  ) {
    const rec = await getOrderById(adminSegments[1]);
    if (!rec) return NextResponse.json({ error: 'Order not found.' }, { status: 404 });
    const body = await safeJson(req);
    const allowed: OrderRecord['orderStatus'][] = [
      'PENDING_OTP',
      'VERIFIED',
      'CONFIRMED',
      'DISPATCHED',
      'Delivered',
      'CANCELLED',
    ];
    const nextStatus = body.orderStatus as OrderRecord['orderStatus'];
    if (!allowed.includes(nextStatus)) {
      return NextResponse.json({ error: 'Invalid order status.' }, { status: 400 });
    }
    const updated: OrderRecord = { ...rec.order, orderStatus: nextStatus };
    await updateOrderRecord(updated);
    return NextResponse.json({ success: true, order: updated });
  }

  // Installment Approve
  if (
    method === 'POST' &&
    adminSegments.length === 3 &&
    adminSegments[0] === 'installments' &&
    adminSegments[2] === 'approve'
  ) {
    try {
      const rec = await getInstallmentById(adminSegments[1]);
      if (!rec) {
        return NextResponse.json({ error: 'Installment plan not found.' }, { status: 404 });
      }

      const schedule =
        rec.plan.schedule.length > 0
          ? rec.plan.schedule
          : generateMonthlySchedule(rec.plan.tenureMonths, rec.plan.monthlyEMI);

      const updated: InstallmentRecord = {
        ...rec.plan,
        approvalStatus: 'APPROVED_ACTIVE',
        totalPaidSoFar: rec.plan.downPaymentAmount,
        remainingBalance: Math.max(0, rec.plan.totalPlanAmount - rec.plan.downPaymentAmount),
        nextDueDate: schedule[0]?.dueDate || null,
        schedule,
      };
      await updateInstallmentRecord(updated);

      const notify = await sendInstallmentApprovedViaRailway(
        updated,
        `${getBaseUrl(req)}/almumtaz/track-order?q=${encodeURIComponent(updated.installmentId)}`,
      );

      return NextResponse.json({ success: true, plan: updated, whatsappNotification: notify });
    } catch (err) {
      return NextResponse.json(
        { error: err instanceof Error ? err.message : 'Approval failed.' },
        { status: 500 },
      );
    }
  }

  // Installment Reject
  if (
    method === 'POST' &&
    adminSegments.length === 3 &&
    adminSegments[0] === 'installments' &&
    adminSegments[2] === 'reject'
  ) {
    const rec = await getInstallmentById(adminSegments[1]);
    if (!rec) {
      return NextResponse.json({ error: 'Installment plan not found.' }, { status: 404 });
    }
    const updated: InstallmentRecord = { ...rec.plan, approvalStatus: 'REJECTED' };
    await updateInstallmentRecord(updated);
    return NextResponse.json({ success: true, plan: updated });
  }

  // Installment Pay -> 1200x1600 HD PNG Receipt
  if (
    method === 'POST' &&
    adminSegments.length === 4 &&
    adminSegments[0] === 'installments' &&
    adminSegments[2] === 'pay'
  ) {
    try {
      const rec = await getInstallmentById(adminSegments[1]);
      if (!rec) {
        return NextResponse.json({ error: 'Installment plan not found.' }, { status: 404 });
      }

      const monthNum = Number(adminSegments[3]);
      const targetIdx = rec.plan.schedule.findIndex((m) => m.monthNumber === monthNum);
      if (targetIdx === -1) {
        return NextResponse.json({ error: 'Installment month not found.' }, { status: 404 });
      }

      const targetItem = rec.plan.schedule[targetIdx];
      if (targetItem.status === 'PAID') {
        return NextResponse.json(
          { error: 'This installment is already marked as PAID.' },
          { status: 400 },
        );
      }

      const paidAt = new Date().toISOString();
      const year = new Date().getFullYear();
      const receiptNumber = `ALM-REC-${year}-${crypto.randomInt(1000, 9999)}`;
      const receiptImageUrl = `/api/almumtaz/receipts/${receiptNumber}.png`;

      const nextSchedule = rec.plan.schedule.map((item, idx) =>
        idx === targetIdx
          ? {
              ...item,
              status: 'PAID' as const,
              paidAt,
              receiptNumber,
              receiptImageUrl,
            }
          : item,
      );

      const paidInstallmentsTotal = nextSchedule
        .filter((m) => m.status === 'PAID')
        .reduce((sum, m) => sum + m.amount, 0);
      const totalPaidSoFar = rec.plan.downPaymentAmount + paidInstallmentsTotal;
      const remainingBalance = Math.max(0, rec.plan.totalPlanAmount - totalPaidSoFar);
      const nextUnpaid = nextSchedule.find((m) => m.status !== 'PAID');
      const allPaid = !nextUnpaid;

      const updatedPlan: InstallmentRecord = {
        ...rec.plan,
        schedule: nextSchedule,
        totalPaidSoFar,
        remainingBalance,
        nextDueDate: nextUnpaid ? nextUnpaid.dueDate : null,
        approvalStatus: allPaid ? 'COMPLETED' : 'APPROVED_ACTIVE',
      };

      const settings = await getSiteSettings();
      const baseUrl = getBaseUrl(req);
      const trackingUrl = `${baseUrl}/almumtaz/track-order?q=${encodeURIComponent(updatedPlan.installmentId)}`;

      const pngBuffer = renderOfficialReceiptPng({
        receiptNumber,
        paidAt,
        customerName: updatedPlan.applicantName,
        customerPhone: updatedPlan.customerPhone,
        cnic: updatedPlan.cnic,
        productName: updatedPlan.productName,
        installmentId: updatedPlan.installmentId,
        monthNumber: targetItem.monthNumber,
        tenureMonths: updatedPlan.tenureMonths,
        amountPaidToday: targetItem.amount,
        totalPlanAmount: updatedPlan.totalPlanAmount,
        totalPaidSoFar: updatedPlan.totalPaidSoFar,
        remainingBalance: updatedPlan.remainingBalance,
        nextDueDate: updatedPlan.nextDueDate,
        headOfficeAddress: settings.headOfficeAddress,
        helplineDisplay: settings.helplineDisplay,
        trackingUrl,
      });

      await saveReceiptPng(receiptNumber, updatedPlan.installmentId, pngBuffer);
      await updateInstallmentRecord(updatedPlan);

      const waDispatch = await sendHdReceiptViaRailway({
        customerName: updatedPlan.applicantName,
        customerPhone: updatedPlan.customerPhone,
        productName: updatedPlan.productName,
        installmentId: updatedPlan.installmentId,
        receiptNumber,
        monthNumber: targetItem.monthNumber,
        tenureMonths: updatedPlan.tenureMonths,
        amountPaidToday: targetItem.amount,
        totalPlanAmount: updatedPlan.totalPlanAmount,
        totalPaidSoFar: updatedPlan.totalPaidSoFar,
        remainingBalance: updatedPlan.remainingBalance,
        nextDueDate: updatedPlan.nextDueDate,
        receiptPngBase64: pngBuffer.toString('base64'),
        trackingUrl,
      });

      return NextResponse.json({
        success: true,
        receiptNumber,
        receiptImageUrl,
        plan: updatedPlan,
        whatsappDispatch: waDispatch,
      });
    } catch (err) {
      return NextResponse.json(
        { error: err instanceof Error ? err.message : 'Payment settlement failed.' },
        { status: 500 },
      );
    }
  }

  // Railway WhatsApp Relay Control Center
  if (method === 'GET' && routeKey === 'whatsapp/status') {
    const status = await getRailwayStatus();
    return NextResponse.json(status);
  }

  if (method === 'POST' && routeKey === 'whatsapp/pair') {
    try {
      const body = await safeJson(req);
      const normalized = normalizePakistanPhone(String(body.phoneNumber || ''));
      if (normalized.length < 11) {
        return NextResponse.json(
          { error: 'Enter a valid WhatsApp number with country code (e.g., 923299931199).' },
          { status: 400 },
        );
      }
      const result = await requestRailwayPairingCode(normalized);
      return NextResponse.json(result);
    } catch (err) {
      return NextResponse.json(
        { error: err instanceof Error ? err.message : 'Pairing request failed.' },
        { status: 400 },
      );
    }
  }

  if (method === 'POST' && routeKey === 'whatsapp/sync-catalog') {
    const [products, categories, settings] = await Promise.all([
      getAllProducts(),
      getAllCategories(),
      getSiteSettings(),
    ]);
    const result = await syncCatalogToRailway(products, categories, settings);
    return NextResponse.json(result);
  }

  if (method === 'POST' && routeKey === 'whatsapp/disconnect') {
    try {
      const body = await safeJson(req);
      const phone = typeof body.phoneNumber === 'string' ? body.phoneNumber : undefined;
      const result = await disconnectRailwayWhatsApp(phone);
      return NextResponse.json(result);
    } catch (err) {
      return NextResponse.json(
        { error: err instanceof Error ? err.message : 'Disconnect failed.' },
        { status: 400 },
      );
    }
  }

  // Integration Health & Manual Cron
  if (method === 'GET' && routeKey === 'integrations/status') {
    const [dbStatus, railwayStatus, lastCron, reminderLogs] = await Promise.all([
      getDatabaseStatus(),
      getRailwayStatus(),
      getLastCronRun(),
      getAllReminderLogs(),
    ]);
    return NextResponse.json({
      supabase: {
        ...getSupabaseConfigStatus(),
        activeEngine: dbStatus.mode,
      },
      railway: railwayStatus,
      cron: {
        cronSecretConfigured: Boolean(String(process.env.CRON_SECRET || '').trim()),
        endpoint: '/api/almumtaz/cron/installment-reminders',
        schedule: '1st of every month at 09:00 PKT (automatic + external HTTP trigger)',
        lastRun: lastCron,
        totalReminderLogs: reminderLogs.length,
      },
    });
  }

  if (method === 'POST' && routeKey === 'cron/run-reminders') {
    try {
      const body = await safeJson(req);
      const force = Boolean(body.force);
      const result = await runInstallmentReminderCron(getBaseUrl(req), force);
      return NextResponse.json({ success: true, ...result });
    } catch (err) {
      return NextResponse.json(
        { error: err instanceof Error ? err.message : 'Manual reminder sweep failed.' },
        { status: 500 },
      );
    }
  }

  return NextResponse.json({ error: 'Admin endpoint not found.' }, { status: 404 });
}
