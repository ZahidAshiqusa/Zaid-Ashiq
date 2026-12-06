import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { DatabaseSync } from 'node:sqlite';
import { Pool } from 'pg';
import type {
  Brand,
  Branch,
  CareerApplication,
  Category,
  ContactMessage,
  Coupon,
  FeedbackEntry,
  InstallmentMonthItem,
  InstallmentRecord,
  OrderRecord,
  Product,
  PublicCoupon,
  ReminderLog,
  SiteSettings,
} from './types';
import {
  SEED_BRANDS,
  SEED_BRANCHES,
  SEED_CATEGORIES,
  SEED_FEEDBACK,
  SEED_PRODUCTS,
  SEED_SETTINGS,
  normalizePakistanPhone,
} from './seedData';

interface SqlRunner {
  mode: 'postgres' | 'sqlite';
  query: <T = Record<string, unknown>>(sql: string, params?: unknown[]) => Promise<T[]>;
  execute: (sql: string, params?: unknown[]) => Promise<void>;
}

declare global {
  var __almumtazSqlRunner: SqlRunner | undefined;
  var __almumtazInitPromise: Promise<SqlRunner> | undefined;
}

function toPgPlaceholders(sql: string): string {
  let idx = 0;
  return sql.replace(/\?/g, () => `$${++idx}`);
}

export async function initDatabase(): Promise<SqlRunner> {
  if (globalThis.__almumtazSqlRunner) return globalThis.__almumtazSqlRunner;
  if (globalThis.__almumtazInitPromise) return globalThis.__almumtazInitPromise;

  globalThis.__almumtazInitPromise = (async () => {
    let runner: SqlRunner;

  const pgUrl = String(process.env.SUPABASE_DB_URL || process.env.DATABASE_URL || '').trim();

  if (pgUrl && /^postgres(ql)?:\/\//i.test(pgUrl)) {
    const isLocal = pgUrl.includes('localhost') || pgUrl.includes('127.0.0.1');
    const pool = new Pool({
      connectionString: pgUrl,
      ssl: isLocal ? false : { rejectUnauthorized: false },
      max: 10,
      idleTimeoutMillis: 30000,
      connectionTimeoutMillis: 10000,
    });
    runner = {
      mode: 'postgres',
      async query<T>(sql: string, params: unknown[] = []): Promise<T[]> {
        const res = await pool.query(toPgPlaceholders(sql), params);
        return res.rows as T[];
      },
      async execute(sql: string, params: unknown[] = []): Promise<void> {
        await pool.query(toPgPlaceholders(sql), params);
      },
    };
  } else {
    const dataDir = path.resolve(process.cwd(), 'data');
    if (!fs.existsSync(dataDir)) {
      fs.mkdirSync(dataDir, { recursive: true });
    }
    const dbPath = path.join(dataDir, 'almumtaz_cms.db');
    const sqlite = new DatabaseSync(dbPath);
    sqlite.exec('PRAGMA journal_mode = WAL;');
    runner = {
      mode: 'sqlite',
      async query<T>(sql: string, params: unknown[] = []): Promise<T[]> {
        const stmt = sqlite.prepare(sql);
        return stmt.all(...(params as never[])) as T[];
      },
      async execute(sql: string, params: unknown[] = []): Promise<void> {
        const stmt = sqlite.prepare(sql);
        stmt.run(...(params as never[]));
      },
    };
  }

  await ensureSchema(runner);
  await autoSeedIfEmpty(runner);
  globalThis.__almumtazSqlRunner = runner;
  return runner;
  })();

  try {
    return await globalThis.__almumtazInitPromise;
  } catch (err) {
    globalThis.__almumtazInitPromise = undefined;
    throw err;
  }
}

async function ensureSchema(db: SqlRunner): Promise<void> {
  const tables = [
    `CREATE TABLE IF NOT EXISTS products (
      id TEXT PRIMARY KEY,
      sku TEXT NOT NULL,
      slug TEXT NOT NULL,
      category TEXT NOT NULL,
      brand TEXT NOT NULL,
      sale_price INTEGER NOT NULL,
      data_json TEXT NOT NULL,
      updated_at TEXT NOT NULL
    )`,
    `CREATE TABLE IF NOT EXISTS categories (
      id TEXT PRIMARY KEY,
      slug TEXT NOT NULL,
      sort_order INTEGER NOT NULL,
      data_json TEXT NOT NULL
    )`,
    `CREATE TABLE IF NOT EXISTS brands (
      id TEXT PRIMARY KEY,
      slug TEXT NOT NULL,
      data_json TEXT NOT NULL
    )`,
    `CREATE TABLE IF NOT EXISTS branches (
      id TEXT PRIMARY KEY,
      city TEXT NOT NULL,
      data_json TEXT NOT NULL
    )`,
    `CREATE TABLE IF NOT EXISTS site_settings (
      key TEXT PRIMARY KEY,
      data_json TEXT NOT NULL,
      updated_at TEXT NOT NULL
    )`,
    `CREATE TABLE IF NOT EXISTS orders (
      order_id TEXT PRIMARY KEY,
      customer_phone TEXT NOT NULL,
      otp_code TEXT,
      otp_expires_at TEXT,
      otp_verified INTEGER NOT NULL DEFAULT 0,
      order_status TEXT NOT NULL,
      data_json TEXT NOT NULL,
      created_at TEXT NOT NULL
    )`,
    `CREATE TABLE IF NOT EXISTS installments (
      installment_id TEXT PRIMARY KEY,
      customer_phone TEXT NOT NULL,
      otp_code TEXT,
      otp_expires_at TEXT,
      otp_verified INTEGER NOT NULL DEFAULT 0,
      approval_status TEXT NOT NULL,
      data_json TEXT NOT NULL,
      created_at TEXT NOT NULL
    )`,
    `CREATE TABLE IF NOT EXISTS reminder_logs (
      id TEXT PRIMARY KEY,
      installment_id TEXT NOT NULL,
      sent_at TEXT NOT NULL,
      data_json TEXT NOT NULL
    )`,
    `CREATE TABLE IF NOT EXISTS receipts (
      receipt_number TEXT PRIMARY KEY,
      installment_id TEXT NOT NULL,
      png_base64 TEXT NOT NULL,
      created_at TEXT NOT NULL
    )`,
    `CREATE TABLE IF NOT EXISTS feedback (
      id TEXT PRIMARY KEY,
      created_at TEXT NOT NULL,
      data_json TEXT NOT NULL
    )`,
    `CREATE TABLE IF NOT EXISTS admin_sessions (
      token TEXT PRIMARY KEY,
      username TEXT NOT NULL,
      expires_at TEXT NOT NULL
    )`,
    `CREATE TABLE IF NOT EXISTS admin_credentials (
      id TEXT PRIMARY KEY,
      username TEXT NOT NULL,
      password_hash TEXT NOT NULL,
      salt TEXT NOT NULL,
      created_at TEXT NOT NULL
    )`,
    `CREATE TABLE IF NOT EXISTS cron_runs (
      run_key TEXT PRIMARY KEY,
      ran_at TEXT NOT NULL
    )`,
    `CREATE TABLE IF NOT EXISTS contact_messages (
      id TEXT PRIMARY KEY,
      status TEXT NOT NULL,
      created_at TEXT NOT NULL,
      data_json TEXT NOT NULL
    )`,
    `CREATE TABLE IF NOT EXISTS coupons (
      id TEXT PRIMARY KEY,
      code TEXT UNIQUE NOT NULL,
      created_at TEXT NOT NULL,
      data_json TEXT NOT NULL
    )`,
    `CREATE TABLE IF NOT EXISTS career_applications (
      id TEXT PRIMARY KEY,
      status TEXT NOT NULL,
      created_at TEXT NOT NULL,
      data_json TEXT NOT NULL
    )`,
  ];

  for (const ddl of tables) {
    await db.execute(ddl);
  }
}

async function autoSeedIfEmpty(db: SqlRunner): Promise<void> {
  const existingProducts = await db.query<{ cnt: number | string }>('SELECT COUNT(*) as cnt FROM products');
  const count = Number(existingProducts[0]?.cnt || 0);
  const now = new Date().toISOString();

  if (count === 0) {
    for (const cat of SEED_CATEGORIES) {
      await db.execute(
        'INSERT INTO categories (id, slug, sort_order, data_json) VALUES (?, ?, ?, ?)',
        [cat.id, cat.slug, cat.sortOrder, JSON.stringify(cat)]
      );
    }
    for (const brand of SEED_BRANDS) {
      await db.execute('INSERT INTO brands (id, slug, data_json) VALUES (?, ?, ?)', [
        brand.id,
        brand.slug,
        JSON.stringify(brand),
      ]);
    }
    for (const product of SEED_PRODUCTS) {
      await db.execute(
        'INSERT INTO products (id, sku, slug, category, brand, sale_price, data_json, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
        [product.id, product.sku, product.slug, product.category, product.brand, product.salePrice, JSON.stringify(product), now]
      );
    }
  }

  const existingBranches = await db.query<{ cnt: number | string }>('SELECT COUNT(*) as cnt FROM branches');
  if (Number(existingBranches[0]?.cnt || 0) === 0) {
    for (const br of SEED_BRANCHES) {
      await db.execute('INSERT INTO branches (id, city, data_json) VALUES (?, ?, ?)', [
        br.id,
        br.city,
        JSON.stringify(br),
      ]);
    }
  }

  const existingSettings = await db.query<{ key: string }>('SELECT key FROM site_settings WHERE key = ?', ['main']);
  if (existingSettings.length === 0) {
    await db.execute('INSERT INTO site_settings (key, data_json, updated_at) VALUES (?, ?, ?)', [
      'main',
      JSON.stringify(SEED_SETTINGS),
      now,
    ]);
  }

  const existingFeedback = await db.query<{ cnt: number | string }>('SELECT COUNT(*) as cnt FROM feedback');
  if (Number(existingFeedback[0]?.cnt || 0) === 0) {
    for (const fb of SEED_FEEDBACK) {
      await db.execute('INSERT INTO feedback (id, created_at, data_json) VALUES (?, ?, ?)', [
        fb.id,
        fb.createdAt,
        JSON.stringify(fb),
      ]);
    }
  }

  // Non-destructive sync: add newly introduced real brands, new flagship products, and upgrade default images to variant-specific photos
  if (count > 0) {
    const existingBrandRows = await db.query<{ id: string }>('SELECT id FROM brands');
    const existingBrandIds = new Set(existingBrandRows.map((b) => b.id));
    for (const brand of SEED_BRANDS) {
      if (!existingBrandIds.has(brand.id)) {
        await db.execute('INSERT INTO brands (id, slug, data_json) VALUES (?, ?, ?)', [
          brand.id,
          brand.slug,
          JSON.stringify(brand),
        ]);
      }
    }

    const seedProductById = new Map<string, Product>();
    for (const sp of SEED_PRODUCTS) {
      seedProductById.set(sp.id, sp);
    }

    const rows = await db.query<{ id: string; data_json: string }>('SELECT id, data_json FROM products');
    const existingProductIds = new Set(rows.map((r) => r.id));

    for (const sp of SEED_PRODUCTS) {
      if (!existingProductIds.has(sp.id)) {
        await db.execute(
          'INSERT INTO products (id, sku, slug, category, brand, sale_price, data_json, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
          [sp.id, sp.sku, sp.slug, sp.category, sp.brand, sp.salePrice, JSON.stringify(sp), now]
        );
      }
    }

    const oldDefaultSet = new Set([
      '/almumtaz-assets/images/ac_inverter_unit_1795865352192.jpg',
      '/almumtaz-assets/images/refrigerator_glass_door_1795865353687.jpg',
      '/almumtaz-assets/images/qled_smart_tv_1795865354850.jpg',
      '/almumtaz-assets/images/front_load_washer_1795865355700.jpg',
      '/almumtaz-assets/images/electric_water_geyser_1795865357568.jpg',
      '/almumtaz-assets/images/electric_scooter_ev_1795865356550.jpg',
    ]);

    for (const row of rows) {
      const sp = seedProductById.get(row.id);
      if (!sp) continue;
      try {
        const parsed = JSON.parse(row.data_json) as Product;
        let changed = false;

        const isEmpty = !Array.isArray(parsed.images) || parsed.images.length === 0;
        const isGenericDefault =
          Array.isArray(parsed.images) &&
          parsed.images.length === 1 &&
          oldDefaultSet.has(parsed.images[0]);

        if ((isEmpty || isGenericDefault) && sp.images.length > 0 && parsed.images?.[0] !== sp.images[0]) {
          parsed.images = sp.images;
          changed = true;
        }
        if (sp.variantImages && !parsed.variantImages) {
          parsed.variantImages = sp.variantImages;
          changed = true;
        }

        if (changed) {
          await db.execute('UPDATE products SET data_json = ?, updated_at = ? WHERE id = ?', [
            JSON.stringify(parsed),
            now,
            row.id,
          ]);
        }
      } catch {
        // Skip malformed rows safely
      }
    }
  }

  // Non-destructive migration: update persisted settings & head-office branches from old helpline to owner +92 329 9931199 and remove HD receipt hype
  if (existingSettings.length > 0) {
    const settingRows = await db.query<{ data_json: string }>('SELECT data_json FROM site_settings WHERE key = ?', ['main']);
    if (settingRows.length > 0) {
      try {
        const current = JSON.parse(settingRows[0].data_json) as SiteSettings;
        const rawStr = settingRows[0].data_json;
        if (
          rawStr.includes('3337440') ||
          rawStr.includes('33374 40') ||
          rawStr.includes('Full HD') ||
          rawStr.includes('HD payment receipt')
        ) {
          const updatedSettings: SiteSettings = {
            ...current,
            tickerText: SEED_SETTINGS.tickerText,
            helplineDisplay: '+92 329 9931199',
            helplinePhone: '03299931199',
            whatsappSupport: '923299931199',
            heroSlides: current.heroSlides.map((sl) => {
              const seedMatch = SEED_SETTINGS.heroSlides.find((s) => s.id === sl.id);
              return seedMatch && (sl.subtitle.includes('HD') || sl.subtitle.includes('25th'))
                ? { ...sl, subtitle: seedMatch.subtitle }
                : sl;
            }),
            policies: SEED_SETTINGS.policies,
          };
          await db.execute('UPDATE site_settings SET data_json = ?, updated_at = ? WHERE key = ?', [
            JSON.stringify(updatedSettings),
            now,
            'main',
          ]);
        }
      } catch {
        // Ignore parse error safely
      }
    }
  }

  const branchRows = await db.query<{ id: string; data_json: string }>('SELECT id, data_json FROM branches');
  for (const bRow of branchRows) {
    if (bRow.data_json.includes('3337440')) {
      try {
        const br = JSON.parse(bRow.data_json) as Branch;
        const updatedBr: Branch = {
          ...br,
          managerPhone: '0329-9931199',
          whatsappNumber: '923299931199',
        };
        await db.execute('UPDATE branches SET data_json = ? WHERE id = ?', [JSON.stringify(updatedBr), bRow.id]);
      } catch {
        // Ignore parse error
      }
    }
  }

  const fbRows = await db.query<{ id: string; data_json: string }>('SELECT id, data_json FROM feedback');
  for (const fRow of fbRows) {
    if (fRow.data_json.includes('HD receipt')) {
      try {
        const fb = JSON.parse(fRow.data_json) as FeedbackEntry;
        const updatedFb: FeedbackEntry = {
          ...fb,
          comment: fb.comment.replace(/and I get my official HD receipt on WhatsApp every month/i, 'and monthly payment tracking is super smooth'),
        };
        await db.execute('UPDATE feedback SET data_json = ? WHERE id = ?', [JSON.stringify(updatedFb), fRow.id]);
      } catch {
        // Ignore parse error
      }
    }
  }

  // Seed starter promotional coupons if table is empty
  const existingCoupons = await db.query<{ cnt: number | string }>('SELECT COUNT(*) as cnt FROM coupons');
  if (Number(existingCoupons[0]?.cnt || 0) === 0) {
    const fourteenDays = new Date(Date.now() + 14 * 24 * 60 * 60 * 1000).toISOString();
    const thirtyDays = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString();
    const starterCoupons: Coupon[] = [
      {
        id: 'cpn-mumtaz10',
        code: 'MUMTAZ10',
        title: '11.11 Mega Sale — 10% Instant Discount',
        discountType: 'PERCENT',
        discountValue: 10,
        minOrderAmount: 30000,
        maxDiscountAmount: 15000,
        usageLimit: 500,
        usedCount: 0,
        expiresAt: fourteenDays,
        active: true,
        showOnStorefront: true,
        createdAt: now,
      },
      {
        id: 'cpn-save5000',
        code: 'SAVE5000',
        title: 'Flat PKR 5,000 Off on Home Appliances',
        discountType: 'FIXED',
        discountValue: 5000,
        minOrderAmount: 75000,
        maxDiscountAmount: 5000,
        usageLimit: 250,
        usedCount: 0,
        expiresAt: thirtyDays,
        active: true,
        showOnStorefront: false,
        createdAt: now,
      },
    ];
    for (const cpn of starterCoupons) {
      await db.execute('INSERT INTO coupons (id, code, created_at, data_json) VALUES (?, ?, ?, ?)', [
        cpn.id,
        cpn.code,
        cpn.createdAt,
        JSON.stringify(cpn),
      ]);
    }
  }
}

// ============================================================================
// ADMIN AUTHENTICATION & SESSIONS
// ============================================================================

function timingSafeMatch(a: string, b: string): boolean {
  const bufA = crypto.createHash('sha256').update(String(a || ''), 'utf8').digest();
  const bufB = crypto.createHash('sha256').update(String(b || ''), 'utf8').digest();
  return crypto.timingSafeEqual(bufA, bufB);
}

export async function getAdminAuthMode(): Promise<{
  envConfigured: boolean;
  claimed: boolean;
  needsFirstRunSetup: boolean;
}> {
  const db = await initDatabase();
  const envUser = String(process.env.ADMIN_USERNAME || '').trim();
  const envPass = String(process.env.ADMIN_PASSWORD || '').trim();
  const envConfigured = Boolean(envUser && envPass);
  const rows = await db.query<{ id: string }>('SELECT id FROM admin_credentials WHERE id = ?', ['primary']);
  const claimed = rows.length > 0;
  return {
    envConfigured,
    claimed,
    needsFirstRunSetup: !envConfigured && !claimed,
  };
}

export async function claimFirstRunAdmin(username: string, password: string): Promise<void> {
  const db = await initDatabase();
  const status = await getAdminAuthMode();
  if (!status.needsFirstRunSetup) {
    throw new Error('Admin credentials are already configured.');
  }
  const cleanUser = String(username || '').trim();
  const cleanPass = String(password || '');
  if (cleanUser.length < 3 || cleanPass.length < 8) {
    throw new Error('Username must be at least 3 characters and password at least 8 characters.');
  }
  const salt = crypto.randomBytes(16).toString('hex');
  const hash = crypto.scryptSync(cleanPass, salt, 64).toString('hex');
  await db.execute(
    'INSERT INTO admin_credentials (id, username, password_hash, salt, created_at) VALUES (?, ?, ?, ?, ?)',
    ['primary', cleanUser, hash, salt, new Date().toISOString()]
  );
}

export async function verifyAdminLogin(username: string, password: string): Promise<boolean> {
  const envUser = String(process.env.ADMIN_USERNAME || '').trim();
  const envPass = String(process.env.ADMIN_PASSWORD || '').trim();

  if (envUser && envPass) {
    return timingSafeMatch(String(username || '').trim(), envUser) && timingSafeMatch(String(password || ''), envPass);
  }

  const db = await initDatabase();
  const rows = await db.query<{ username: string; password_hash: string; salt: string }>(
    'SELECT username, password_hash, salt FROM admin_credentials WHERE id = ?',
    ['primary']
  );
  if (rows.length === 0) return false;
  const row = rows[0];
  const candidateHash = crypto.scryptSync(String(password || ''), row.salt, 64).toString('hex');
  return timingSafeMatch(String(username || '').trim(), row.username) && timingSafeMatch(candidateHash, row.password_hash);
}

export async function createAdminSession(username: string): Promise<string> {
  const db = await initDatabase();
  const token = crypto.randomBytes(32).toString('hex');
  const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString();
  await db.execute('INSERT INTO admin_sessions (token, username, expires_at) VALUES (?, ?, ?)', [
    token,
    username,
    expiresAt,
  ]);
  return token;
}

export async function validateAdminSession(token: string): Promise<string | null> {
  if (!token) return null;
  const db = await initDatabase();
  const rows = await db.query<{ username: string; expires_at: string }>(
    'SELECT username, expires_at FROM admin_sessions WHERE token = ?',
    [token]
  );
  if (rows.length === 0) return null;
  if (new Date(rows[0].expires_at).getTime() < Date.now()) {
    await db.execute('DELETE FROM admin_sessions WHERE token = ?', [token]);
    return null;
  }
  return rows[0].username;
}

export async function revokeAdminSession(token: string): Promise<void> {
  if (!token) return;
  const db = await initDatabase();
  await db.execute('DELETE FROM admin_sessions WHERE token = ?', [token]);
}

// ============================================================================
// CATALOG, BRANCHES, SETTINGS & FEEDBACK CRUD
// ============================================================================

export async function getAllProducts(): Promise<Product[]> {
  const db = await initDatabase();
  const rows = await db.query<{ data_json: string }>('SELECT data_json FROM products ORDER BY id ASC');
  return rows.map((r) => JSON.parse(r.data_json) as Product);
}

export async function upsertProduct(product: Product): Promise<Product> {
  const db = await initDatabase();
  const now = new Date().toISOString();
  const existing = await db.query<{ id: string }>('SELECT id FROM products WHERE id = ?', [product.id]);
  if (existing.length > 0) {
    await db.execute(
      'UPDATE products SET sku = ?, slug = ?, category = ?, brand = ?, sale_price = ?, data_json = ?, updated_at = ? WHERE id = ?',
      [product.sku, product.slug, product.category, product.brand, product.salePrice, JSON.stringify(product), now, product.id]
    );
  } else {
    await db.execute(
      'INSERT INTO products (id, sku, slug, category, brand, sale_price, data_json, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
      [product.id, product.sku, product.slug, product.category, product.brand, product.salePrice, JSON.stringify(product), now]
    );
  }
  return product;
}

export async function deleteProduct(id: string): Promise<void> {
  const db = await initDatabase();
  await db.execute('DELETE FROM products WHERE id = ?', [id]);
}

export async function bulkUpdatePrices(params: {
  category?: string;
  brand?: string;
  mode: 'percent' | 'fixed';
  value: number;
}): Promise<number> {
  const products = await getAllProducts();
  let updated = 0;
  for (const p of products) {
    if (params.category && params.category !== 'ALL' && p.category !== params.category) continue;
    if (params.brand && params.brand !== 'ALL' && p.brand !== params.brand) continue;
    const nextSale =
      params.mode === 'percent'
        ? Math.max(500, Math.round(p.salePrice * (1 + params.value / 100)))
        : Math.max(500, Math.round(p.salePrice + params.value));
    const nextReg =
      params.mode === 'percent'
        ? Math.max(nextSale, Math.round(p.regularPrice * (1 + params.value / 100)))
        : Math.max(nextSale, Math.round(p.regularPrice + params.value));
    const discountPercent = nextReg > nextSale ? Math.round(((nextReg - nextSale) / nextReg) * 100) : 0;
    await upsertProduct({
      ...p,
      salePrice: nextSale,
      regularPrice: nextReg,
      discountPercent,
    });
    updated += 1;
  }
  return updated;
}

export async function getAllCategories(): Promise<Category[]> {
  const db = await initDatabase();
  const rows = await db.query<{ data_json: string }>('SELECT data_json FROM categories ORDER BY sort_order ASC');
  return rows.map((r) => JSON.parse(r.data_json) as Category);
}

export async function upsertCategory(cat: Category): Promise<Category> {
  const db = await initDatabase();
  const existing = await db.query<{ id: string }>('SELECT id FROM categories WHERE id = ?', [cat.id]);
  if (existing.length > 0) {
    await db.execute('UPDATE categories SET slug = ?, sort_order = ?, data_json = ? WHERE id = ?', [
      cat.slug,
      cat.sortOrder,
      JSON.stringify(cat),
      cat.id,
    ]);
  } else {
    await db.execute('INSERT INTO categories (id, slug, sort_order, data_json) VALUES (?, ?, ?, ?)', [
      cat.id,
      cat.slug,
      cat.sortOrder,
      JSON.stringify(cat),
    ]);
  }
  return cat;
}

export async function deleteCategory(id: string): Promise<void> {
  const db = await initDatabase();
  await db.execute('DELETE FROM categories WHERE id = ?', [id]);
}

export async function getAllBrands(): Promise<Brand[]> {
  const db = await initDatabase();
  const rows = await db.query<{ data_json: string }>('SELECT data_json FROM brands ORDER BY id ASC');
  return rows.map((r) => JSON.parse(r.data_json) as Brand);
}

export async function upsertBrand(brand: Brand): Promise<Brand> {
  const db = await initDatabase();
  const existing = await db.query<{ id: string }>('SELECT id FROM brands WHERE id = ?', [brand.id]);
  if (existing.length > 0) {
    await db.execute('UPDATE brands SET slug = ?, data_json = ? WHERE id = ?', [brand.slug, JSON.stringify(brand), brand.id]);
  } else {
    await db.execute('INSERT INTO brands (id, slug, data_json) VALUES (?, ?, ?)', [brand.id, brand.slug, JSON.stringify(brand)]);
  }
  return brand;
}

export async function deleteBrand(id: string): Promise<void> {
  const db = await initDatabase();
  await db.execute('DELETE FROM brands WHERE id = ?', [id]);
}

export async function getAllBranches(): Promise<Branch[]> {
  const db = await initDatabase();
  const rows = await db.query<{ data_json: string }>('SELECT data_json FROM branches ORDER BY id ASC');
  return rows.map((r) => JSON.parse(r.data_json) as Branch);
}

export async function upsertBranch(branch: Branch): Promise<Branch> {
  const db = await initDatabase();
  const existing = await db.query<{ id: string }>('SELECT id FROM branches WHERE id = ?', [branch.id]);
  if (existing.length > 0) {
    await db.execute('UPDATE branches SET city = ?, data_json = ? WHERE id = ?', [
      branch.city,
      JSON.stringify(branch),
      branch.id,
    ]);
  } else {
    await db.execute('INSERT INTO branches (id, city, data_json) VALUES (?, ?, ?)', [
      branch.id,
      branch.city,
      JSON.stringify(branch),
    ]);
  }
  return branch;
}

export async function deleteBranch(id: string): Promise<void> {
  const db = await initDatabase();
  await db.execute('DELETE FROM branches WHERE id = ?', [id]);
}

export async function getSiteSettings(): Promise<SiteSettings> {
  const db = await initDatabase();
  const rows = await db.query<{ data_json: string }>('SELECT data_json FROM site_settings WHERE key = ?', ['main']);
  if (rows.length === 0) return SEED_SETTINGS;
  return JSON.parse(rows[0].data_json) as SiteSettings;
}

export async function saveSiteSettings(settings: SiteSettings): Promise<SiteSettings> {
  const db = await initDatabase();
  const now = new Date().toISOString();
  const existing = await db.query<{ key: string }>('SELECT key FROM site_settings WHERE key = ?', ['main']);
  if (existing.length > 0) {
    await db.execute('UPDATE site_settings SET data_json = ?, updated_at = ? WHERE key = ?', [
      JSON.stringify(settings),
      now,
      'main',
    ]);
  } else {
    await db.execute('INSERT INTO site_settings (key, data_json, updated_at) VALUES (?, ?, ?)', [
      'main',
      JSON.stringify(settings),
      now,
    ]);
  }
  return settings;
}

export async function getAllFeedback(): Promise<FeedbackEntry[]> {
  const db = await initDatabase();
  const rows = await db.query<{ data_json: string }>('SELECT data_json FROM feedback ORDER BY created_at DESC');
  return rows.map((r) => JSON.parse(r.data_json) as FeedbackEntry);
}

export async function addFeedback(entry: FeedbackEntry): Promise<FeedbackEntry> {
  const db = await initDatabase();
  await db.execute('INSERT INTO feedback (id, created_at, data_json) VALUES (?, ?, ?)', [
    entry.id,
    entry.createdAt,
    JSON.stringify(entry),
  ]);
  return entry;
}

// ============================================================================
// ORDERS & 4-DIGIT OTP
// ============================================================================

export async function createOrder(
  order: OrderRecord,
  otpCode: string,
  otpExpiresAt: string
): Promise<OrderRecord> {
  const db = await initDatabase();
  await db.execute(
    'INSERT INTO orders (order_id, customer_phone, otp_code, otp_expires_at, otp_verified, order_status, data_json, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
    [
      order.orderId,
      order.customerPhone,
      otpCode,
      otpExpiresAt,
      order.otpVerified ? 1 : 0,
      order.orderStatus,
      JSON.stringify(order),
      order.createdAt,
    ]
  );
  return order;
}

export async function getAllOrders(): Promise<OrderRecord[]> {
  const db = await initDatabase();
  const rows = await db.query<{ data_json: string }>('SELECT data_json FROM orders ORDER BY created_at DESC');
  return rows.map((r) => JSON.parse(r.data_json) as OrderRecord);
}

export async function getOrderById(orderId: string): Promise<{
  order: OrderRecord;
  otpCode: string | null;
  otpExpiresAt: string | null;
} | null> {
  const db = await initDatabase();
  const rows = await db.query<{ data_json: string; otp_code: string | null; otp_expires_at: string | null }>(
    'SELECT data_json, otp_code, otp_expires_at FROM orders WHERE order_id = ?',
    [orderId]
  );
  if (rows.length === 0) return null;
  return {
    order: JSON.parse(rows[0].data_json) as OrderRecord,
    otpCode: rows[0].otp_code,
    otpExpiresAt: rows[0].otp_expires_at,
  };
}

export async function updateOrderRecord(order: OrderRecord, otpCode?: string | null, otpExpiresAt?: string | null): Promise<OrderRecord> {
  const db = await initDatabase();
  if (otpCode !== undefined) {
    await db.execute(
      'UPDATE orders SET otp_code = ?, otp_expires_at = ?, otp_verified = ?, order_status = ?, data_json = ? WHERE order_id = ?',
      [otpCode, otpExpiresAt || null, order.otpVerified ? 1 : 0, order.orderStatus, JSON.stringify(order), order.orderId]
    );
  } else {
    await db.execute('UPDATE orders SET otp_verified = ?, order_status = ?, data_json = ? WHERE order_id = ?', [
      order.otpVerified ? 1 : 0,
      order.orderStatus,
      JSON.stringify(order),
      order.orderId,
    ]);
  }
  return order;
}

// ============================================================================
// INSTALLMENTS, SCHEDULES & RECEIPTS
// ============================================================================

export async function createInstallment(
  plan: InstallmentRecord,
  otpCode: string,
  otpExpiresAt: string
): Promise<InstallmentRecord> {
  const db = await initDatabase();
  await db.execute(
    'INSERT INTO installments (installment_id, customer_phone, otp_code, otp_expires_at, otp_verified, approval_status, data_json, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
    [
      plan.installmentId,
      plan.customerPhone,
      otpCode,
      otpExpiresAt,
      plan.otpVerified ? 1 : 0,
      plan.approvalStatus,
      JSON.stringify(plan),
      plan.createdAt,
    ]
  );
  return plan;
}

export async function getAllInstallments(): Promise<InstallmentRecord[]> {
  const db = await initDatabase();
  const rows = await db.query<{ data_json: string }>('SELECT data_json FROM installments ORDER BY created_at DESC');
  return rows.map((r) => refreshInstallmentOverdueFlags(JSON.parse(r.data_json) as InstallmentRecord));
}

export async function getInstallmentById(installmentId: string): Promise<{
  plan: InstallmentRecord;
  otpCode: string | null;
  otpExpiresAt: string | null;
} | null> {
  const db = await initDatabase();
  const rows = await db.query<{ data_json: string; otp_code: string | null; otp_expires_at: string | null }>(
    'SELECT data_json, otp_code, otp_expires_at FROM installments WHERE installment_id = ?',
    [installmentId]
  );
  if (rows.length === 0) return null;
  return {
    plan: refreshInstallmentOverdueFlags(JSON.parse(rows[0].data_json) as InstallmentRecord),
    otpCode: rows[0].otp_code,
    otpExpiresAt: rows[0].otp_expires_at,
  };
}

export async function updateInstallmentRecord(
  plan: InstallmentRecord,
  otpCode?: string | null,
  otpExpiresAt?: string | null
): Promise<InstallmentRecord> {
  const db = await initDatabase();
  if (otpCode !== undefined) {
    await db.execute(
      'UPDATE installments SET otp_code = ?, otp_expires_at = ?, otp_verified = ?, approval_status = ?, data_json = ? WHERE installment_id = ?',
      [otpCode, otpExpiresAt || null, plan.otpVerified ? 1 : 0, plan.approvalStatus, JSON.stringify(plan), plan.installmentId]
    );
  } else {
    await db.execute('UPDATE installments SET otp_verified = ?, approval_status = ?, data_json = ? WHERE installment_id = ?', [
      plan.otpVerified ? 1 : 0,
      plan.approvalStatus,
      JSON.stringify(plan),
      plan.installmentId,
    ]);
  }
  return plan;
}

export function generateMonthlySchedule(tenureMonths: number, monthlyEMI: number, startFromDate = new Date()): InstallmentMonthItem[] {
  const schedule: InstallmentMonthItem[] = [];
  const baseYear = startFromDate.getUTCFullYear();
  const baseMonth = startFromDate.getUTCMonth();

  for (let i = 1; i <= tenureMonths; i++) {
    const due = new Date(Date.UTC(baseYear, baseMonth + i, 1));
    const dueDate = due.toISOString().slice(0, 10); // YYYY-MM-01 (1st of every month)
    schedule.push({
      monthNumber: i,
      dueDate,
      amount: monthlyEMI,
      status: 'PENDING',
      paidAt: null,
      receiptNumber: null,
      receiptImageUrl: null,
    });
  }
  return schedule;
}

export function refreshInstallmentOverdueFlags(plan: InstallmentRecord): InstallmentRecord {
  if (!Array.isArray(plan.schedule) || plan.schedule.length === 0) return plan;
  const todayIso = new Date().toISOString().slice(0, 10);
  const updatedSchedule = plan.schedule.map((item) => {
    if (item.status === 'PAID') return item;
    return {
      ...item,
      status: item.dueDate < todayIso ? ('OVERDUE' as const) : ('PENDING' as const),
    };
  });
  const nextPending = updatedSchedule.find((m) => m.status !== 'PAID');
  return {
    ...plan,
    schedule: updatedSchedule,
    nextDueDate: nextPending ? nextPending.dueDate : null,
  };
}

export async function saveReceiptPng(receiptNumber: string, installmentId: string, pngBuffer: Buffer): Promise<void> {
  const db = await initDatabase();
  const base64 = pngBuffer.toString('base64');
  const existing = await db.query<{ receipt_number: string }>(
    'SELECT receipt_number FROM receipts WHERE receipt_number = ?',
    [receiptNumber]
  );
  if (existing.length > 0) {
    await db.execute('UPDATE receipts SET png_base64 = ? WHERE receipt_number = ?', [base64, receiptNumber]);
  } else {
    await db.execute(
      'INSERT INTO receipts (receipt_number, installment_id, png_base64, created_at) VALUES (?, ?, ?, ?)',
      [receiptNumber, installmentId, base64, new Date().toISOString()]
    );
  }
}

export async function getReceiptPng(receiptNumber: string): Promise<Buffer | null> {
  const db = await initDatabase();
  const rows = await db.query<{ png_base64: string }>('SELECT png_base64 FROM receipts WHERE receipt_number = ?', [
    receiptNumber,
  ]);
  if (rows.length === 0) return null;
  return Buffer.from(rows[0].png_base64, 'base64');
}

export async function addReminderLog(log: ReminderLog): Promise<ReminderLog> {
  const db = await initDatabase();
  await db.execute('INSERT INTO reminder_logs (id, installment_id, sent_at, data_json) VALUES (?, ?, ?, ?)', [
    log.id,
    log.installmentId,
    log.sentAt,
    JSON.stringify(log),
  ]);
  return log;
}

export async function getAllReminderLogs(): Promise<ReminderLog[]> {
  const db = await initDatabase();
  const rows = await db.query<{ data_json: string }>('SELECT data_json FROM reminder_logs ORDER BY sent_at DESC LIMIT 200');
  return rows.map((r) => JSON.parse(r.data_json) as ReminderLog);
}

export async function getDatabaseStatus(): Promise<{
  mode: 'supabase_postgres' | 'sqlite_fallback';
  connected: boolean;
}> {
  const db = await initDatabase();
  return {
    mode: db.mode === 'postgres' ? 'supabase_postgres' : 'sqlite_fallback',
    connected: true,
  };
}

export async function hasCronRun(runKey: string): Promise<boolean> {
  const db = await initDatabase();
  const rows = await db.query<{ run_key: string }>('SELECT run_key FROM cron_runs WHERE run_key = ?', [runKey]);
  return rows.length > 0;
}

export async function recordCronRun(runKey: string): Promise<void> {
  const db = await initDatabase();
  const existing = await hasCronRun(runKey);
  if (existing) {
    await db.execute('UPDATE cron_runs SET ran_at = ? WHERE run_key = ?', [new Date().toISOString(), runKey]);
  } else {
    await db.execute('INSERT INTO cron_runs (run_key, ran_at) VALUES (?, ?)', [runKey, new Date().toISOString()]);
  }
}

export async function getLastCronRun(): Promise<{ runKey: string; ranAt: string } | null> {
  const db = await initDatabase();
  const rows = await db.query<{ run_key: string; ran_at: string }>(
    'SELECT run_key, ran_at FROM cron_runs ORDER BY ran_at DESC LIMIT 1'
  );
  if (rows.length === 0) return null;
  return { runKey: rows[0].run_key, ranAt: rows[0].ran_at };
}

// ============================================================================
// UNIFIED TRACKING PORTAL LOOKUP (MOBILE NUMBER OR ORDER/PLAN ID)
// ============================================================================

export async function lookupCustomerTracking(queryRaw: string): Promise<{
  orders: OrderRecord[];
  installments: InstallmentRecord[];
}> {
  const q = String(queryRaw || '').trim();
  if (!q) return { orders: [], installments: [] };

  const upper = q.toUpperCase();
  const normalizedPhone = normalizePakistanPhone(q);

  const [allOrders, allInstallments] = await Promise.all([getAllOrders(), getAllInstallments()]);

  const matchedOrders = allOrders.filter(
    (o) =>
      o.orderId.toUpperCase() === upper ||
      (normalizedPhone.length >= 10 && normalizePakistanPhone(o.customerPhone) === normalizedPhone)
  );

  const matchedInstallments = allInstallments.filter(
    (p) =>
      p.installmentId.toUpperCase() === upper ||
      (normalizedPhone.length >= 10 && normalizePakistanPhone(p.customerPhone) === normalizedPhone)
  );

  return {
    orders: matchedOrders,
    installments: matchedInstallments,
  };
}

// ============================================================================
// CONTACT US MESSAGES (WEBSITE -> ADMIN MESSAGE CENTER)
// ============================================================================

export async function createContactMessage(msg: ContactMessage): Promise<ContactMessage> {
  const db = await initDatabase();
  await db.execute(
    'INSERT INTO contact_messages (id, status, created_at, data_json) VALUES (?, ?, ?, ?)',
    [msg.id, msg.status, msg.createdAt, JSON.stringify(msg)]
  );
  return msg;
}

export async function getAllContactMessages(): Promise<ContactMessage[]> {
  const db = await initDatabase();
  const rows = await db.query<{ data_json: string }>(
    'SELECT data_json FROM contact_messages ORDER BY created_at DESC LIMIT 300'
  );
  return rows.map((r) => JSON.parse(r.data_json) as ContactMessage);
}

export async function updateContactMessage(
  id: string,
  patch: Partial<Pick<ContactMessage, 'status' | 'adminNote'>>
): Promise<ContactMessage | null> {
  const db = await initDatabase();
  const rows = await db.query<{ data_json: string }>('SELECT data_json FROM contact_messages WHERE id = ?', [id]);
  if (rows.length === 0) return null;
  const current = JSON.parse(rows[0].data_json) as ContactMessage;
  const updated: ContactMessage = {
    ...current,
    status: patch.status || current.status,
    adminNote: patch.adminNote !== undefined ? patch.adminNote : current.adminNote,
    updatedAt: new Date().toISOString(),
  };
  await db.execute('UPDATE contact_messages SET status = ?, data_json = ? WHERE id = ?', [
    updated.status,
    JSON.stringify(updated),
    id,
  ]);
  return updated;
}

export async function deleteContactMessage(id: string): Promise<void> {
  const db = await initDatabase();
  await db.execute('DELETE FROM contact_messages WHERE id = ?', [id]);
}

// ============================================================================
// COUPON CODES & PROMOTIONS (PERCENTAGE OR FIXED PKR + EXPIRY TIME)
// ============================================================================

export async function getAllCoupons(): Promise<Coupon[]> {
  const db = await initDatabase();
  const rows = await db.query<{ data_json: string }>('SELECT data_json FROM coupons ORDER BY created_at DESC');
  return rows.map((r) => JSON.parse(r.data_json) as Coupon);
}

export async function getPublicFeaturedCoupons(): Promise<PublicCoupon[]> {
  const coupons = await getAllCoupons();
  const nowMs = Date.now();
  return coupons
    .filter((c) => {
      if (!c.active || !c.showOnStorefront) return false;
      const expMs = new Date(c.expiresAt).getTime();
      if (!Number.isFinite(expMs) || expMs <= nowMs) return false;
      if (c.usageLimit > 0 && c.usedCount >= c.usageLimit) return false;
      return true;
    })
    .map((c) => ({
      code: c.code,
      title: c.title,
      discountType: c.discountType,
      discountValue: c.discountValue,
      minOrderAmount: c.minOrderAmount,
      maxDiscountAmount: c.maxDiscountAmount,
      expiresAt: c.expiresAt,
    }));
}

export async function getCouponByCode(rawCode: string): Promise<Coupon | null> {
  const code = String(rawCode || '').trim().toUpperCase();
  if (!code) return null;
  const db = await initDatabase();
  const rows = await db.query<{ data_json: string }>('SELECT data_json FROM coupons WHERE code = ?', [code]);
  if (rows.length === 0) return null;
  return JSON.parse(rows[0].data_json) as Coupon;
}

export async function upsertCoupon(coupon: Coupon): Promise<Coupon> {
  const db = await initDatabase();
  const normalized: Coupon = {
    ...coupon,
    code: coupon.code.trim().toUpperCase().replace(/[^A-Z0-9_-]/g, '').slice(0, 32),
  };
  const byId = await db.query<{ id: string }>('SELECT id FROM coupons WHERE id = ?', [normalized.id]);
  if (byId.length > 0) {
    await db.execute('UPDATE coupons SET code = ?, data_json = ? WHERE id = ?', [
      normalized.code,
      JSON.stringify(normalized),
      normalized.id,
    ]);
  } else {
    const byCode = await db.query<{ id: string }>('SELECT id FROM coupons WHERE code = ?', [normalized.code]);
    if (byCode.length > 0) {
      await db.execute('UPDATE coupons SET data_json = ? WHERE id = ?', [
        JSON.stringify({ ...normalized, id: byCode[0].id }),
        byCode[0].id,
      ]);
      return { ...normalized, id: byCode[0].id };
    }
    await db.execute('INSERT INTO coupons (id, code, created_at, data_json) VALUES (?, ?, ?, ?)', [
      normalized.id,
      normalized.code,
      normalized.createdAt,
      JSON.stringify(normalized),
    ]);
  }
  return normalized;
}

export async function deleteCoupon(id: string): Promise<void> {
  const db = await initDatabase();
  await db.execute('DELETE FROM coupons WHERE id = ?', [id]);
}

export async function evaluateCoupon(
  rawCode: string,
  subtotal: number
): Promise<{
  valid: boolean;
  coupon: Coupon | null;
  discountAmount: number;
  finalTotal: number;
  message: string;
}> {
  const cleanSubtotal = Math.max(0, Math.round(Number(subtotal) || 0));
  const coupon = await getCouponByCode(rawCode);
  if (!coupon) {
    return { valid: false, coupon: null, discountAmount: 0, finalTotal: cleanSubtotal, message: 'Invalid coupon code.' };
  }
  if (!coupon.active) {
    return { valid: false, coupon, discountAmount: 0, finalTotal: cleanSubtotal, message: 'This coupon is currently paused.' };
  }
  const expMs = new Date(coupon.expiresAt).getTime();
  if (!Number.isFinite(expMs) || expMs <= Date.now()) {
    return { valid: false, coupon, discountAmount: 0, finalTotal: cleanSubtotal, message: 'This coupon code has expired.' };
  }
  if (coupon.usageLimit > 0 && coupon.usedCount >= coupon.usageLimit) {
    return { valid: false, coupon, discountAmount: 0, finalTotal: cleanSubtotal, message: 'This coupon has reached its maximum usage limit.' };
  }
  if (coupon.minOrderAmount > 0 && cleanSubtotal < coupon.minOrderAmount) {
    return {
      valid: false,
      coupon,
      discountAmount: 0,
      finalTotal: cleanSubtotal,
      message: `Minimum order of PKR ${coupon.minOrderAmount.toLocaleString('en-US')} is required for ${coupon.code}.`,
    };
  }

  let discountAmount = 0;
  if (coupon.discountType === 'PERCENT') {
    discountAmount = Math.round((cleanSubtotal * Math.min(90, Math.max(1, coupon.discountValue))) / 100);
    if (coupon.maxDiscountAmount > 0) {
      discountAmount = Math.min(discountAmount, coupon.maxDiscountAmount);
    }
  } else {
    discountAmount = Math.round(Math.max(0, coupon.discountValue));
  }
  discountAmount = Math.min(discountAmount, cleanSubtotal);
  const finalTotal = Math.max(0, cleanSubtotal - discountAmount);

  return {
    valid: true,
    coupon,
    discountAmount,
    finalTotal,
    message: `Coupon ${coupon.code} applied — you saved PKR ${discountAmount.toLocaleString('en-US')}!`,
  };
}

export async function incrementCouponUsage(code: string): Promise<void> {
  const coupon = await getCouponByCode(code);
  if (!coupon) return;
  const updated: Coupon = { ...coupon, usedCount: (coupon.usedCount || 0) + 1 };
  const db = await initDatabase();
  await db.execute('UPDATE coupons SET data_json = ? WHERE id = ?', [JSON.stringify(updated), updated.id]);
}

// ============================================================================
// CAREER APPLICATIONS (CAREER TAB FORM -> ADMIN CAREER FORMS)
// ============================================================================

export async function createCareerApplication(appRecord: CareerApplication): Promise<CareerApplication> {
  const db = await initDatabase();
  await db.execute(
    'INSERT INTO career_applications (id, status, created_at, data_json) VALUES (?, ?, ?, ?)',
    [appRecord.id, appRecord.status, appRecord.createdAt, JSON.stringify(appRecord)]
  );
  return appRecord;
}

export async function getAllCareerApplications(): Promise<CareerApplication[]> {
  const db = await initDatabase();
  const rows = await db.query<{ data_json: string }>(
    'SELECT data_json FROM career_applications ORDER BY created_at DESC LIMIT 300'
  );
  return rows.map((r) => JSON.parse(r.data_json) as CareerApplication);
}

export async function updateCareerApplication(
  id: string,
  patch: Partial<Pick<CareerApplication, 'status' | 'adminNote'>>
): Promise<CareerApplication | null> {
  const db = await initDatabase();
  const rows = await db.query<{ data_json: string }>(
    'SELECT data_json FROM career_applications WHERE id = ?',
    [id]
  );
  if (rows.length === 0) return null;
  const current = JSON.parse(rows[0].data_json) as CareerApplication;
  const updated: CareerApplication = {
    ...current,
    status: patch.status || current.status,
    adminNote: patch.adminNote !== undefined ? patch.adminNote : current.adminNote,
    updatedAt: new Date().toISOString(),
  };
  await db.execute('UPDATE career_applications SET status = ?, data_json = ? WHERE id = ?', [
    updated.status,
    JSON.stringify(updated),
    id,
  ]);
  return updated;
}

export async function deleteCareerApplication(id: string): Promise<void> {
  const db = await initDatabase();
  await db.execute('DELETE FROM career_applications WHERE id = ?', [id]);
}

// ============================================================================
// FULL DATABASE JSON BACKUP & RESTORE
// ============================================================================

export async function exportFullBackup() {
  const [
    settings,
    categories,
    brands,
    products,
    branches,
    orders,
    installments,
    reminderLogs,
    feedback,
    contactMessages,
    coupons,
    careerApplications,
  ] = await Promise.all([
    getSiteSettings(),
    getAllCategories(),
    getAllBrands(),
    getAllProducts(),
    getAllBranches(),
    getAllOrders(),
    getAllInstallments(),
    getAllReminderLogs(),
    getAllFeedback(),
    getAllContactMessages(),
    getAllCoupons(),
    getAllCareerApplications(),
  ]);

  return {
    exportedAt: new Date().toISOString(),
    version: '2.2.0',
    settings,
    categories,
    brands,
    products,
    branches,
    orders,
    installments,
    reminderLogs,
    feedback,
    contactMessages,
    coupons,
    careerApplications,
  };
}

export async function restoreFullBackup(payload: Record<string, unknown>): Promise<void> {
  const db = await initDatabase();
  if (payload.settings && typeof payload.settings === 'object') {
    await saveSiteSettings(payload.settings as SiteSettings);
  }
  if (Array.isArray(payload.categories)) {
    await db.execute('DELETE FROM categories');
    for (const c of payload.categories as Category[]) {
      await upsertCategory(c);
    }
  }
  if (Array.isArray(payload.brands)) {
    await db.execute('DELETE FROM brands');
    for (const b of payload.brands as Brand[]) {
      await upsertBrand(b);
    }
  }
  if (Array.isArray(payload.products)) {
    await db.execute('DELETE FROM products');
    for (const p of payload.products as Product[]) {
      await upsertProduct(p);
    }
  }
  if (Array.isArray(payload.branches)) {
    await db.execute('DELETE FROM branches');
    for (const br of payload.branches as Branch[]) {
      await upsertBranch(br);
    }
  }
  if (Array.isArray(payload.coupons)) {
    await db.execute('DELETE FROM coupons');
    for (const cpn of payload.coupons as Coupon[]) {
      await upsertCoupon(cpn);
    }
  }
}
