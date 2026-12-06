import crypto from 'node:crypto';
import { NextResponse, type NextRequest } from 'next/server';
import {
  addFeedback,
  createCareerApplication,
  createContactMessage,
  createInstallment,
  createOrder,
  evaluateCoupon,
  getAllBranches,
  getAllBrands,
  getAllCategories,
  getAllFeedback,
  getAllProducts,
  getDatabaseStatus,
  getInstallmentById,
  getLastCronRun,
  getOrderById,
  getPublicFeaturedCoupons,
  getReceiptPng,
  getSiteSettings,
  incrementCouponUsage,
  lookupCustomerTracking,
  updateInstallmentRecord,
  updateOrderRecord,
} from './db';
import {
  sendOrderConfirmedViaRailway,
  sendOtpViaRailway,
} from './railwayClient';
import { normalizePakistanPhone } from './seedData';
import {
  generateFourDigitOtp,
  getBaseUrl,
  runInstallmentReminderCron,
  verifyCronSecret,
} from './serverHelpers';
import { getSupabaseConfigStatus } from './supabaseClient';
import type {
  CareerApplication,
  ContactMessage,
  FeedbackEntry,
  InstallmentRecord,
  OrderItem,
  OrderRecord,
} from './types';

async function safeJson(req: NextRequest): Promise<Record<string, unknown>> {
  try {
    const parsed = await req.json();
    return parsed && typeof parsed === 'object' ? (parsed as Record<string, unknown>) : {};
  } catch {
    return {};
  }
}

export async function handleAlMumtazPublicApi(
  req: NextRequest,
  segments: string[],
): Promise<NextResponse> {
  const method = req.method.toUpperCase();
  const routeKey = segments.join('/');

  // GET /api/almumtaz/health
  if (method === 'GET' && routeKey === 'health') {
    const [dbStatus, lastCron] = await Promise.all([getDatabaseStatus(), getLastCronRun()]);
    const supabase = getSupabaseConfigStatus();
    return NextResponse.json({
      status: 'ok',
      service: 'al-mumtaz-electronics-web-and-apk-api',
      database: dbStatus.mode,
      supabaseConfigured: supabase.supabaseDbUrlConfigured || supabase.clientReady,
      railwayConfigured: Boolean(
        String(process.env.RAILWAY_WHATSAPP_URL || process.env.RAILWAY_URL || '').trim(),
      ),
      cronConfigured: Boolean(String(process.env.CRON_SECRET || '').trim()),
      lastCronRun: lastCron,
      timestamp: new Date().toISOString(),
    });
  }

  // GET|POST /api/almumtaz/cron/installment-reminders
  if ((method === 'GET' || method === 'POST') && routeKey === 'cron/installment-reminders') {
    const auth = verifyCronSecret(req);
    if (!auth.ok) {
      return NextResponse.json({ error: auth.error }, { status: auth.status });
    }
    try {
      const body = method === 'POST' ? await safeJson(req) : {};
      const force =
        req.nextUrl.searchParams.get('force') === '1' || body.force === true || body.force === '1';
      const result = await runInstallmentReminderCron(getBaseUrl(req), force);
      return NextResponse.json({ success: true, ...result });
    } catch (err) {
      return NextResponse.json(
        { error: err instanceof Error ? err.message : 'Cron job execution failed.' },
        { status: 500 },
      );
    }
  }

  // GET /api/almumtaz/bootstrap
  if (method === 'GET' && routeKey === 'bootstrap') {
    try {
      const [settings, categories, brands, products, branches, feedback, featuredCoupons] =
        await Promise.all([
          getSiteSettings(),
          getAllCategories(),
          getAllBrands(),
          getAllProducts(),
          getAllBranches(),
          getAllFeedback(),
          getPublicFeaturedCoupons(),
        ]);
      return NextResponse.json({
        settings,
        categories,
        brands,
        products,
        branches,
        feedback,
        featuredCoupons,
      });
    } catch (err) {
      return NextResponse.json(
        { error: err instanceof Error ? err.message : 'Failed to load catalog.' },
        { status: 500 },
      );
    }
  }

  // GET /api/almumtaz/products
  if (method === 'GET' && routeKey === 'products') {
    try {
      const products = await getAllProducts();
      const q = String(req.nextUrl.searchParams.get('q') || '').trim().toLowerCase();
      const category = String(req.nextUrl.searchParams.get('category') || '').trim();
      const brand = String(req.nextUrl.searchParams.get('brand') || '').trim();

      const filtered = products.filter((p) => {
        if (category && p.category.toLowerCase() !== category.toLowerCase()) return false;
        if (brand && p.brand.toLowerCase() !== brand.toLowerCase()) return false;
        if (q) {
          const hay = `${p.title} ${p.sku} ${p.brand} ${p.category} ${p.subcategory}`.toLowerCase();
          if (!hay.includes(q)) return false;
        }
        return true;
      });
      return NextResponse.json({ products: filtered });
    } catch (err) {
      return NextResponse.json(
        { error: err instanceof Error ? err.message : 'Failed to load products.' },
        { status: 500 },
      );
    }
  }

  // GET /api/almumtaz/branches
  if (method === 'GET' && routeKey === 'branches') {
    try {
      const branches = await getAllBranches();
      const city = String(req.nextUrl.searchParams.get('city') || '').trim();
      const filtered =
        city && city !== 'All Cities'
          ? branches.filter((b) => b.city.toLowerCase() === city.toLowerCase())
          : branches;
      return NextResponse.json({ branches: filtered });
    } catch (err) {
      return NextResponse.json(
        { error: err instanceof Error ? err.message : 'Failed to load branches.' },
        { status: 500 },
      );
    }
  }

  // POST /api/almumtaz/feedback
  if (method === 'POST' && routeKey === 'feedback') {
    try {
      const body = await safeJson(req);
      const { customerName, city, branchName, rating, comment } = body;
      if (!customerName || !comment) {
        return NextResponse.json(
          { error: 'Name and feedback message are required.' },
          { status: 400 },
        );
      }
      const entry: FeedbackEntry = {
        id: `fb-${Date.now()}`,
        customerName: String(customerName).trim().slice(0, 80),
        city: String(city || 'Lahore').trim().slice(0, 50),
        branchName: String(branchName || 'Head Office DHA Phase 6').trim().slice(0, 100),
        rating: Math.min(5, Math.max(1, Number(rating) || 5)),
        comment: String(comment).trim().slice(0, 600),
        createdAt: new Date().toISOString(),
      };
      await addFeedback(entry);
      return NextResponse.json({ success: true, feedback: entry }, { status: 201 });
    } catch (err) {
      return NextResponse.json(
        { error: err instanceof Error ? err.message : 'Failed to save feedback.' },
        { status: 500 },
      );
    }
  }

  // POST /api/almumtaz/contact-messages
  if (method === 'POST' && routeKey === 'contact-messages') {
    try {
      const body = await safeJson(req);
      const { customerName, customerPhone, city, subject, message } = body;
      const cleanName = String(customerName || '').trim().slice(0, 100);
      const normalizedPhone = normalizePakistanPhone(String(customerPhone || ''));
      const cleanMessage = String(message || '').trim().slice(0, 1500);

      if (!cleanName || normalizedPhone.length < 11 || !cleanMessage) {
        return NextResponse.json(
          {
            error:
              'Please enter your Name, a valid Pakistani Mobile/WhatsApp number (03XX-XXXXXXX), and your Message.',
          },
          { status: 400 },
        );
      }

      const now = new Date().toISOString();
      const record: ContactMessage = {
        id: `MSG-${crypto.randomInt(10000, 99999)}`,
        customerName: cleanName,
        customerPhone: normalizedPhone,
        city: String(city || 'Lahore').trim().slice(0, 60),
        subject: String(subject || 'General Inquiry').trim().slice(0, 120),
        message: cleanMessage,
        status: 'UNREAD',
        adminNote: '',
        createdAt: now,
        updatedAt: now,
      };
      await createContactMessage(record);
      return NextResponse.json({ success: true, messageRecord: record }, { status: 201 });
    } catch (err) {
      return NextResponse.json(
        { error: err instanceof Error ? err.message : 'Could not send message.' },
        { status: 500 },
      );
    }
  }

  // POST /api/almumtaz/career-applications
  if (method === 'POST' && routeKey === 'career-applications') {
    try {
      const body = await safeJson(req);
      const { fullName, phone, gmail, education, age, address, city, experience } = body;

      const cleanName = String(fullName || '').trim().slice(0, 100);
      const normalizedPhone = normalizePakistanPhone(String(phone || ''));
      const cleanGmail = String(gmail || '').trim().toLowerCase().slice(0, 120);
      const cleanEducation = String(education || '').trim().slice(0, 100);
      const cleanAge = Math.round(Number(age));
      const cleanAddress = String(address || '').trim().slice(0, 300);
      const cleanCity = String(city || '').trim().slice(0, 80);
      const cleanExperience = String(experience || '').trim().slice(0, 1000);

      if (!cleanName || cleanName.length < 2) {
        return NextResponse.json({ error: 'Please enter your full name.' }, { status: 400 });
      }
      if (normalizedPhone.length < 11) {
        return NextResponse.json(
          { error: 'Please enter a valid Pakistani Mobile or WhatsApp number (03XX-XXXXXXX).' },
          { status: 400 },
        );
      }
      if (cleanGmail && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanGmail)) {
        return NextResponse.json(
          { error: 'Please enter a valid Gmail or email address.' },
          { status: 400 },
        );
      }
      if (!cleanEducation) {
        return NextResponse.json({ error: 'Please select your education level.' }, { status: 400 });
      }
      if (!Number.isFinite(cleanAge) || cleanAge < 15 || cleanAge > 80) {
        return NextResponse.json(
          { error: 'Please enter a valid age between 15 and 80.' },
          { status: 400 },
        );
      }
      if (!cleanAddress || cleanAddress.length < 3) {
        return NextResponse.json(
          { error: 'Please enter your complete residential address.' },
          { status: 400 },
        );
      }
      if (!cleanCity || cleanCity.length < 2) {
        return NextResponse.json({ error: 'Please enter your city.' }, { status: 400 });
      }
      if (!cleanExperience) {
        return NextResponse.json(
          { error: 'Please describe your work experience (or enter Fresh / No Experience).' },
          { status: 400 },
        );
      }

      const now = new Date().toISOString();
      const record: CareerApplication = {
        id: `JOB-${crypto.randomInt(10000, 99999)}`,
        fullName: cleanName,
        phone: normalizedPhone,
        gmail: cleanGmail || 'Not Provided',
        education: cleanEducation,
        age: cleanAge,
        address: cleanAddress,
        city: cleanCity,
        experience: cleanExperience,
        status: 'NEW',
        adminNote: '',
        createdAt: now,
        updatedAt: now,
      };
      await createCareerApplication(record);
      return NextResponse.json({ success: true, application: record }, { status: 201 });
    } catch (err) {
      return NextResponse.json(
        { error: err instanceof Error ? err.message : 'Could not submit career application.' },
        { status: 500 },
      );
    }
  }

  // POST /api/almumtaz/coupons/validate
  if (method === 'POST' && routeKey === 'coupons/validate') {
    try {
      const body = await safeJson(req);
      const code = String(body.code || '').trim();
      const subtotal = Number(body.subtotal) || 0;
      if (!code) {
        return NextResponse.json(
          { valid: false, message: 'Enter a coupon code to apply.' },
          { status: 400 },
        );
      }
      const evaluation = await evaluateCoupon(code, subtotal);
      if (!evaluation.valid) {
        return NextResponse.json(
          {
            valid: false,
            message: evaluation.message,
            discountAmount: 0,
            finalTotal: evaluation.finalTotal,
          },
          { status: 400 },
        );
      }
      return NextResponse.json({
        valid: true,
        message: evaluation.message,
        discountAmount: evaluation.discountAmount,
        finalTotal: evaluation.finalTotal,
        coupon: {
          code: evaluation.coupon!.code,
          title: evaluation.coupon!.title,
          discountType: evaluation.coupon!.discountType,
          discountValue: evaluation.coupon!.discountValue,
          expiresAt: evaluation.coupon!.expiresAt,
        },
      });
    } catch (err) {
      return NextResponse.json(
        { valid: false, message: err instanceof Error ? err.message : 'Coupon validation failed.' },
        { status: 500 },
      );
    }
  }

  // POST /api/almumtaz/orders
  if (method === 'POST' && routeKey === 'orders') {
    try {
      const body = await safeJson(req);
      const {
        customerName,
        customerPhone,
        city,
        address,
        items,
        paymentMethod = 'Cash on Delivery (COD)',
        notes = '',
        couponCode = '',
      } = body;
      const phone = normalizePakistanPhone(String(customerPhone || ''));
      if (!customerName || phone.length < 12 || !city || !address) {
        return NextResponse.json(
          {
            error:
              'Please provide your Name, valid Pakistani WhatsApp number (03XX-XXXXXXX), City, and Address.',
          },
          { status: 400 },
        );
      }
      if (!Array.isArray(items) || items.length === 0) {
        return NextResponse.json({ error: 'Your cart is empty.' }, { status: 400 });
      }

      const allProducts = await getAllProducts();
      const productMap = new Map(allProducts.map((p) => [p.id, p]));

      const sanitizedItems: OrderItem[] = [];
      let subtotalAmount = 0;

      for (const rawItem of items) {
        const raw =
          rawItem && typeof rawItem === 'object' ? (rawItem as Record<string, unknown>) : {};
        const dbProduct = productMap.get(String(raw.productId || ''));
        const qty = Math.max(1, Math.min(20, Math.round(Number(raw.quantity) || 1)));
        const unitPrice = dbProduct
          ? dbProduct.salePrice
          : Math.max(0, Math.round(Number(raw.unitPrice) || 0));
        if (!dbProduct && !raw.title) continue;
        sanitizedItems.push({
          productId: dbProduct?.id || String(raw.productId),
          sku: dbProduct?.sku || String(raw.sku || 'SKU'),
          title: dbProduct?.title || String(raw.title),
          brand: dbProduct?.brand || String(raw.brand || ''),
          category: dbProduct?.category || String(raw.category || ''),
          variantSummary: String(raw.variantSummary || '').slice(0, 120),
          unitPrice,
          quantity: qty,
        });
        subtotalAmount += unitPrice * qty;
      }

      if (sanitizedItems.length === 0) {
        return NextResponse.json({ error: 'No valid products found in order.' }, { status: 400 });
      }

      let appliedCouponCode: string | null = null;
      let discountAmount = 0;
      if (String(couponCode || '').trim()) {
        const evalRes = await evaluateCoupon(String(couponCode), subtotalAmount);
        if (!evalRes.valid) {
          return NextResponse.json({ error: evalRes.message }, { status: 400 });
        }
        appliedCouponCode = evalRes.coupon!.code;
        discountAmount = evalRes.discountAmount;
      }

      const totalAmount = Math.max(0, subtotalAmount - discountAmount);
      const orderId = `ORD-${crypto.randomInt(1000, 9999)}`;
      const otpCode = generateFourDigitOtp();
      const otpExpiresAt = new Date(Date.now() + 10 * 60 * 1000).toISOString();

      const order: OrderRecord = {
        orderId,
        customerName: String(customerName).trim().slice(0, 100),
        customerPhone: phone,
        city: String(city).trim().slice(0, 60),
        address: String(address).trim().slice(0, 300),
        items: sanitizedItems,
        subtotalAmount,
        couponCode: appliedCouponCode,
        discountAmount,
        totalAmount,
        paymentMethod: String(paymentMethod).slice(0, 60),
        otpVerified: false,
        orderStatus: 'PENDING_OTP',
        notes: String(notes || '').slice(0, 300),
        createdAt: new Date().toISOString(),
      };

      await createOrder(order, otpCode, otpExpiresAt);
      if (appliedCouponCode) {
        await incrementCouponUsage(appliedCouponCode);
      }

      const relayRes = await sendOtpViaRailway({
        phone,
        customerName: order.customerName,
        otpCode,
        referenceId: orderId,
        type: 'ORDER',
      });

      const relayConfigured = Boolean(String(process.env.RAILWAY_WHATSAPP_URL || '').trim());

      return NextResponse.json(
        {
          success: true,
          orderId,
          customerPhone: phone,
          subtotalAmount,
          couponCode: appliedCouponCode,
          discountAmount,
          totalAmount,
          otpExpiresAt,
          whatsappDispatched: relayRes.delivered,
          previewOtpCode: !relayConfigured ? otpCode : undefined,
        },
        { status: 201 },
      );
    } catch (err) {
      return NextResponse.json(
        { error: err instanceof Error ? err.message : 'Order creation failed.' },
        { status: 500 },
      );
    }
  }

  // POST /api/almumtaz/installments/apply
  if (method === 'POST' && routeKey === 'installments/apply') {
    try {
      const body = await safeJson(req);
      const phone = normalizePakistanPhone(String(body.customerPhone || ''));
      const guarantorPhone = normalizePakistanPhone(String(body.guarantorPhone || ''));
      if (
        !body.applicantName ||
        !body.cnic ||
        phone.length < 12 ||
        !body.city ||
        !body.address ||
        !body.productId
      ) {
        return NextResponse.json(
          {
            error:
              'Please complete all required applicant, CNIC, WhatsApp phone, address, and product fields.',
          },
          { status: 400 },
        );
      }

      const [products, settings] = await Promise.all([getAllProducts(), getSiteSettings()]);
      const product = products.find((p) => p.id === String(body.productId));
      if (!product) {
        return NextResponse.json({ error: 'Selected product was not found.' }, { status: 404 });
      }

      const minDownPct = Math.max(25, Number(settings.minDownPaymentPercent) || 25);
      const downPaymentPercent = Math.min(
        80,
        Math.max(minDownPct, Number(body.downPaymentPercent) || minDownPct),
      );
      const tenureMonths = [3, 6, 9, 12, 18].includes(Number(body.tenureMonths))
        ? Number(body.tenureMonths)
        : 6;
      const monthlyRate = Number(settings.monthlyMarkupRatePercent) || 2.5;

      const totalPrice = product.salePrice;
      const downPaymentAmount = Math.round((totalPrice * downPaymentPercent) / 100);
      const financedPrincipal = Math.max(0, totalPrice - downPaymentAmount);
      const totalMarkup = Math.round(financedPrincipal * (monthlyRate / 100) * tenureMonths);
      const totalFinancedWithMarkup = financedPrincipal + totalMarkup;
      const monthlyEMI = Math.round(totalFinancedWithMarkup / tenureMonths);
      const totalPlanAmount = downPaymentAmount + monthlyEMI * tenureMonths;

      const installmentId = `INST-${crypto.randomInt(2000, 9999)}`;
      const otpCode = generateFourDigitOtp();
      const otpExpiresAt = new Date(Date.now() + 10 * 60 * 1000).toISOString();

      const plan: InstallmentRecord = {
        installmentId,
        applicantName: String(body.applicantName).trim().slice(0, 100),
        fatherName: String(body.fatherName || '').trim().slice(0, 100),
        cnic: String(body.cnic).trim().slice(0, 20),
        customerPhone: phone,
        city: String(body.city).trim().slice(0, 60),
        address: String(body.address).trim().slice(0, 300),
        residenceType: String(body.residenceType || 'Owned').slice(0, 30),
        occupation: String(body.occupation || 'Salaried').slice(0, 40),
        monthlyIncome: Math.max(0, Math.round(Number(body.monthlyIncome) || 0)),
        nearestBranch: String(body.nearestBranch || 'Head Office DHA Phase 6').slice(0, 120),
        guarantorName: String(body.guarantorName || '').trim().slice(0, 100),
        guarantorPhone: guarantorPhone || String(body.guarantorPhone || '').trim().slice(0, 20),
        productId: product.id,
        productName: product.title,
        totalPrice,
        downPaymentPercent,
        downPaymentAmount,
        tenureMonths,
        monthlyEMI,
        totalPlanAmount,
        totalPaidSoFar: 0,
        remainingBalance: totalPlanAmount,
        nextDueDate: null,
        otpVerified: false,
        approvalStatus: 'PENDING_OTP',
        schedule: [],
        createdAt: new Date().toISOString(),
      };

      await createInstallment(plan, otpCode, otpExpiresAt);

      const relayRes = await sendOtpViaRailway({
        phone,
        customerName: plan.applicantName,
        otpCode,
        referenceId: installmentId,
        type: 'INSTALLMENT',
      });

      const relayConfigured = Boolean(String(process.env.RAILWAY_WHATSAPP_URL || '').trim());

      return NextResponse.json(
        {
          success: true,
          installmentId,
          customerPhone: phone,
          monthlyEMI,
          downPaymentAmount,
          totalPlanAmount,
          otpExpiresAt,
          whatsappDispatched: relayRes.delivered,
          previewOtpCode: !relayConfigured ? otpCode : undefined,
        },
        { status: 201 },
      );
    } catch (err) {
      return NextResponse.json(
        { error: err instanceof Error ? err.message : 'Installment submission failed.' },
        { status: 500 },
      );
    }
  }

  // POST /api/almumtaz/otp/verify
  if (method === 'POST' && routeKey === 'otp/verify') {
    try {
      const body = await safeJson(req);
      const { referenceId, otpCode, type } = body;
      const cleanId = String(referenceId || '').trim().toUpperCase();
      const cleanOtp = String(otpCode || '').replace(/\D/g, '');
      if (cleanOtp.length !== 4) {
        return NextResponse.json(
          { error: 'Please enter the 4-digit verification code sent to your WhatsApp.' },
          { status: 400 },
        );
      }

      const baseUrl = getBaseUrl(req);

      if (type === 'INSTALLMENT' || cleanId.startsWith('INST-')) {
        const record = await getInstallmentById(cleanId);
        if (!record) {
          return NextResponse.json({ error: 'Installment application not found.' }, { status: 404 });
        }
        if (record.plan.otpVerified) {
          return NextResponse.json({ success: true, verified: true, plan: record.plan });
        }
        if (!record.otpCode || record.otpCode !== cleanOtp) {
          return NextResponse.json(
            { error: 'Invalid 4-digit OTP code. Please check your WhatsApp and try again.' },
            { status: 400 },
          );
        }
        if (record.otpExpiresAt && new Date(record.otpExpiresAt).getTime() < Date.now()) {
          return NextResponse.json(
            { error: 'This OTP code has expired. Click Resend Code to get a new one.' },
            { status: 400 },
          );
        }

        const updated: InstallmentRecord = {
          ...record.plan,
          otpVerified: true,
          approvalStatus: 'PENDING_REVIEW',
        };
        await updateInstallmentRecord(updated, null, null);
        return NextResponse.json({ success: true, verified: true, plan: updated });
      }

      const orderRec = await getOrderById(cleanId);
      if (!orderRec) {
        return NextResponse.json({ error: 'Order not found.' }, { status: 404 });
      }
      if (orderRec.order.otpVerified) {
        return NextResponse.json({ success: true, verified: true, order: orderRec.order });
      }
      if (!orderRec.otpCode || orderRec.otpCode !== cleanOtp) {
        return NextResponse.json(
          { error: 'Invalid 4-digit OTP code. Please check your WhatsApp and try again.' },
          { status: 400 },
        );
      }
      if (orderRec.otpExpiresAt && new Date(orderRec.otpExpiresAt).getTime() < Date.now()) {
        return NextResponse.json(
          { error: 'This OTP code has expired. Click Resend Code to get a new one.' },
          { status: 400 },
        );
      }

      const updatedOrder: OrderRecord = {
        ...orderRec.order,
        otpVerified: true,
        orderStatus: 'VERIFIED',
      };
      await updateOrderRecord(updatedOrder, null, null);

      await sendOrderConfirmedViaRailway(
        updatedOrder,
        `${baseUrl}/almumtaz/track-order?q=${encodeURIComponent(updatedOrder.orderId)}`,
      );

      return NextResponse.json({ success: true, verified: true, order: updatedOrder });
    } catch (err) {
      return NextResponse.json(
        { error: err instanceof Error ? err.message : 'OTP verification failed.' },
        { status: 500 },
      );
    }
  }

  // POST /api/almumtaz/otp/resend
  if (method === 'POST' && routeKey === 'otp/resend') {
    try {
      const body = await safeJson(req);
      const { referenceId, type } = body;
      const cleanId = String(referenceId || '').trim().toUpperCase();
      const newOtp = generateFourDigitOtp();
      const newExpiry = new Date(Date.now() + 10 * 60 * 1000).toISOString();
      const relayConfigured = Boolean(String(process.env.RAILWAY_WHATSAPP_URL || '').trim());

      if (type === 'INSTALLMENT' || cleanId.startsWith('INST-')) {
        const rec = await getInstallmentById(cleanId);
        if (!rec) {
          return NextResponse.json({ error: 'Application not found.' }, { status: 404 });
        }
        await updateInstallmentRecord(rec.plan, newOtp, newExpiry);
        const sent = await sendOtpViaRailway({
          phone: rec.plan.customerPhone,
          customerName: rec.plan.applicantName,
          otpCode: newOtp,
          referenceId: cleanId,
          type: 'INSTALLMENT',
        });
        return NextResponse.json({
          success: true,
          whatsappDispatched: sent.delivered,
          previewOtpCode: !relayConfigured ? newOtp : undefined,
        });
      }

      const rec = await getOrderById(cleanId);
      if (!rec) {
        return NextResponse.json({ error: 'Order not found.' }, { status: 404 });
      }
      await updateOrderRecord(rec.order, newOtp, newExpiry);
      const sent = await sendOtpViaRailway({
        phone: rec.order.customerPhone,
        customerName: rec.order.customerName,
        otpCode: newOtp,
        referenceId: cleanId,
        type: 'ORDER',
      });
      return NextResponse.json({
        success: true,
        whatsappDispatched: sent.delivered,
        previewOtpCode: !relayConfigured ? newOtp : undefined,
      });
    } catch (err) {
      return NextResponse.json(
        { error: err instanceof Error ? err.message : 'Resend failed.' },
        { status: 500 },
      );
    }
  }

  // GET /api/almumtaz/track
  if (method === 'GET' && routeKey === 'track') {
    try {
      const q = String(req.nextUrl.searchParams.get('q') || '').trim();
      if (!q) {
        return NextResponse.json(
          { error: 'Enter a Mobile/WhatsApp Number or Order/Plan ID.' },
          { status: 400 },
        );
      }
      const result = await lookupCustomerTracking(q);
      const totalOrders = result.orders.length;
      const pendingOrdersCount = result.orders.filter(
        (o) => !['Delivered', 'CANCELLED'].includes(o.orderStatus),
      ).length;
      const activeInstallmentPlans = result.installments.filter(
        (p) => p.approvalStatus === 'APPROVED_ACTIVE',
      ).length;
      const totalRemainingBalance = result.installments.reduce(
        (sum, p) => sum + (p.remainingBalance || 0),
        0,
      );

      let nextInstallmentDue: {
        dueDate: string;
        amount: number;
        productName: string;
        installmentId: string;
        monthNumber: number;
      } | null = null;
      for (const plan of result.installments) {
        if (plan.approvalStatus !== 'APPROVED_ACTIVE') continue;
        const unpaid = plan.schedule.find((s) => s.status !== 'PAID');
        if (unpaid) {
          if (!nextInstallmentDue || unpaid.dueDate < nextInstallmentDue.dueDate) {
            nextInstallmentDue = {
              dueDate: unpaid.dueDate,
              amount: unpaid.amount,
              productName: plan.productName,
              installmentId: plan.installmentId,
              monthNumber: unpaid.monthNumber,
            };
          }
        }
      }

      return NextResponse.json({
        query: q,
        summary: {
          totalOrders,
          pendingOrdersCount,
          activeInstallmentPlans,
          totalRemainingBalance,
          nextInstallmentDue,
        },
        orders: result.orders,
        installments: result.installments,
      });
    } catch (err) {
      return NextResponse.json(
        { error: err instanceof Error ? err.message : 'Tracking lookup failed.' },
        { status: 500 },
      );
    }
  }

  // GET /api/almumtaz/receipts/:receiptNumber.png
  if (method === 'GET' && segments.length === 2 && segments[0] === 'receipts') {
    try {
      const rawFile = String(segments[1] || '');
      const receiptNumber = rawFile.replace(/\.png$/i, '').replace(/[^A-Za-z0-9-_]/g, '');
      if (!receiptNumber) {
        return new NextResponse('Invalid receipt number.', { status: 400 });
      }
      const pngBuffer = await getReceiptPng(receiptNumber);
      if (!pngBuffer) {
        return new NextResponse('Receipt not found.', { status: 404 });
      }
      return new NextResponse(new Uint8Array(pngBuffer), {
        status: 200,
        headers: {
          'Content-Type': 'image/png',
          'Content-Disposition': `inline; filename="${receiptNumber}.png"`,
          'Cache-Control': 'public, max-age=86400',
        },
      });
    } catch {
      return new NextResponse('Failed to load receipt.', { status: 500 });
    }
  }

  return NextResponse.json({ error: 'Not found.' }, { status: 404 });
}
