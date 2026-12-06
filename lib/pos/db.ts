import fs from 'node:fs';
import path from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import {
  calculateOrderBills,
  getCustomerInitials,
  type PosOrderLineItem,
} from './billing';
import {
  SEED_POS_CATEGORIES,
  SEED_POS_ITEMS,
  SEED_POS_ORDERS,
  SEED_POS_TABLES,
  type PosMenuCategory,
  type PosMenuItem,
  type PosOrderRecord,
  type PosTableRecord,
} from './seedData';

const DATA_DIR = path.resolve(process.cwd(), '.data');
const DB_PATH = path.resolve(DATA_DIR, 'pos-restaurant.sqlite');

declare global {
  var __posRestaurantDb: DatabaseSync | undefined;
}

function getDb(): DatabaseSync {
  if (!globalThis.__posRestaurantDb) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
    const db = new DatabaseSync(DB_PATH);
    db.exec(`
      PRAGMA journal_mode = WAL;
      CREATE TABLE IF NOT EXISTS pos_categories (
        id TEXT PRIMARY KEY,
        name TEXT NOT NULL,
        icon TEXT NOT NULL,
        accent_color TEXT NOT NULL
      );
      CREATE TABLE IF NOT EXISTS pos_items (
        id TEXT PRIMARY KEY,
        category_id TEXT NOT NULL,
        name TEXT NOT NULL,
        price REAL NOT NULL,
        diet_type TEXT NOT NULL,
        image TEXT NOT NULL,
        order_count INTEGER NOT NULL DEFAULT 0
      );
      CREATE TABLE IF NOT EXISTS pos_tables (
        id TEXT PRIMARY KEY,
        table_no INTEGER UNIQUE NOT NULL,
        status TEXT NOT NULL,
        seats INTEGER NOT NULL,
        customer_initials TEXT NOT NULL,
        current_order_id TEXT
      );
      CREATE TABLE IF NOT EXISTS pos_orders (
        id TEXT PRIMARY KEY,
        order_code TEXT NOT NULL,
        customer_name TEXT NOT NULL,
        customer_phone TEXT NOT NULL,
        guests INTEGER NOT NULL,
        table_id TEXT,
        table_no INTEGER,
        order_status TEXT NOT NULL,
        payment_method TEXT NOT NULL,
        subtotal REAL NOT NULL,
        tax REAL NOT NULL,
        total_with_tax REAL NOT NULL,
        items_json TEXT NOT NULL,
        created_at TEXT NOT NULL
      );
    `);

    const countRow = db
      .prepare('SELECT COUNT(*) AS count FROM pos_categories')
      .get() as { count: number };

    if (countRow.count === 0) {
      const insertCat = db.prepare(
        'INSERT INTO pos_categories (id, name, icon, accent_color) VALUES (?, ?, ?, ?)',
      );
      for (const c of SEED_POS_CATEGORIES) {
        insertCat.run(c.id, c.name, c.icon, c.accentColor);
      }

      const insertItem = db.prepare(
        'INSERT INTO pos_items (id, category_id, name, price, diet_type, image, order_count) VALUES (?, ?, ?, ?, ?, ?, ?)',
      );
      for (const it of SEED_POS_ITEMS) {
        insertItem.run(
          it.id,
          it.categoryId,
          it.name,
          it.price,
          it.dietType,
          it.image,
          it.orderCount,
        );
      }

      const insertTbl = db.prepare(
        'INSERT INTO pos_tables (id, table_no, status, seats, customer_initials, current_order_id) VALUES (?, ?, ?, ?, ?, ?)',
      );
      for (const t of SEED_POS_TABLES) {
        insertTbl.run(
          t.id,
          t.tableNo,
          t.status,
          t.seats,
          t.customerInitials,
          t.currentOrderId,
        );
      }

      const insertOrd = db.prepare(
        'INSERT INTO pos_orders (id, order_code, customer_name, customer_phone, guests, table_id, table_no, order_status, payment_method, subtotal, tax, total_with_tax, items_json, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
      );
      for (const o of SEED_POS_ORDERS) {
        insertOrd.run(
          o.id,
          o.orderCode,
          o.customerName,
          o.customerPhone,
          o.guests,
          o.tableId,
          o.tableNo,
          o.orderStatus,
          o.paymentMethod,
          o.subtotal,
          o.tax,
          o.totalWithTax,
          JSON.stringify(o.items),
          o.createdAt,
        );
      }
    }

    globalThis.__posRestaurantDb = db;
  }

  return globalThis.__posRestaurantDb;
}

export interface PosBootstrapData {
  categories: PosMenuCategory[];
  items: PosMenuItem[];
  tables: PosTableRecord[];
  orders: PosOrderRecord[];
}

export function getPosBootstrapData(): PosBootstrapData {
  const db = getDb();

  const catRows = db
    .prepare('SELECT id, name, icon, accent_color FROM pos_categories ORDER BY rowid ASC')
    .all() as { id: string; name: string; icon: string; accent_color: string }[];

  const itemRows = db
    .prepare('SELECT id, category_id, name, price, diet_type, image, order_count FROM pos_items ORDER BY order_count DESC')
    .all() as {
      id: string;
      category_id: string;
      name: string;
      price: number;
      diet_type: PosMenuItem['dietType'];
      image: string;
      order_count: number;
    }[];

  const tableRows = db
    .prepare('SELECT id, table_no, status, seats, customer_initials, current_order_id FROM pos_tables ORDER BY table_no ASC')
    .all() as {
      id: string;
      table_no: number;
      status: 'Available' | 'Booked';
      seats: number;
      customer_initials: string;
      current_order_id: string | null;
    }[];

  const orderRows = db
    .prepare('SELECT id, order_code, customer_name, customer_phone, guests, table_id, table_no, order_status, payment_method, subtotal, tax, total_with_tax, items_json, created_at FROM pos_orders ORDER BY created_at DESC LIMIT 100')
    .all() as {
      id: string;
      order_code: string;
      customer_name: string;
      customer_phone: string;
      guests: number;
      table_id: string | null;
      table_no: number | null;
      order_status: PosOrderRecord['orderStatus'];
      payment_method: PosOrderRecord['paymentMethod'];
      subtotal: number;
      tax: number;
      total_with_tax: number;
      items_json: string;
      created_at: string;
    }[];

  return {
    categories: catRows.map((c) => ({
      id: c.id,
      name: c.name,
      icon: c.icon,
      accentColor: c.accent_color,
    })),
    items: itemRows.map((it) => ({
      id: it.id,
      categoryId: it.category_id,
      name: it.name,
      price: it.price,
      dietType: it.diet_type,
      image: it.image,
      orderCount: it.order_count,
    })),
    tables: tableRows.map((t) => ({
      id: t.id,
      tableNo: t.table_no,
      status: t.status,
      seats: t.seats,
      customerInitials: t.customer_initials,
      currentOrderId: t.current_order_id,
    })),
    orders: orderRows.map((o) => {
      let parsedItems: PosOrderLineItem[] = [];
      try {
        parsedItems = JSON.parse(o.items_json) as PosOrderLineItem[];
      } catch {
        parsedItems = [];
      }
      return {
        id: o.id,
        orderCode: o.order_code,
        customerName: o.customer_name,
        customerPhone: o.customer_phone,
        guests: o.guests,
        tableId: o.table_id,
        tableNo: o.table_no,
        orderStatus: o.order_status,
        paymentMethod: o.payment_method,
        subtotal: o.subtotal,
        tax: o.tax,
        totalWithTax: o.total_with_tax,
        items: parsedItems,
        createdAt: o.created_at,
      };
    }),
  };
}

export function createPosOrder(input: {
  customerName: string;
  customerPhone: string;
  guests: number;
  tableId: string | null;
  paymentMethod: 'Cash' | 'Card / Raast';
  items: PosOrderLineItem[];
}): PosOrderRecord {
  const db = getDb();
  const orderId = `ord-${Date.now()}`;
  const orderCode = `POS-${Math.floor(1000 + Math.random() * 8999)}`;
  const createdAt = new Date().toISOString();
  const bills = calculateOrderBills(input.items);

  let resolvedTableNo: number | null = null;
  if (input.tableId) {
    const tbl = db
      .prepare('SELECT id, table_no FROM pos_tables WHERE id = ?')
      .get(input.tableId) as { id: string; table_no: number } | undefined;
    if (tbl) {
      resolvedTableNo = tbl.table_no;
      db.prepare(
        'UPDATE pos_tables SET status = ?, customer_initials = ?, current_order_id = ? WHERE id = ?',
      ).run('Booked', getCustomerInitials(input.customerName), orderId, tbl.id);
    }
  }

  db.prepare(
    'INSERT INTO pos_orders (id, order_code, customer_name, customer_phone, guests, table_id, table_no, order_status, payment_method, subtotal, tax, total_with_tax, items_json, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
  ).run(
    orderId,
    orderCode,
    input.customerName,
    input.customerPhone,
    input.guests,
    input.tableId,
    resolvedTableNo,
    'In Progress',
    input.paymentMethod,
    bills.subtotal,
    bills.tax,
    bills.totalWithTax,
    JSON.stringify(input.items),
    createdAt,
  );

  // Increment popularity counts on ordered menu items
  const incStmt = db.prepare(
    'UPDATE pos_items SET order_count = order_count + ? WHERE id = ?',
  );
  for (const line of input.items) {
    incStmt.run(Math.max(1, Math.floor(line.quantity)), line.itemId);
  }

  return {
    id: orderId,
    orderCode,
    customerName: input.customerName,
    customerPhone: input.customerPhone,
    guests: input.guests,
    tableId: input.tableId,
    tableNo: resolvedTableNo,
    orderStatus: 'In Progress',
    paymentMethod: input.paymentMethod,
    subtotal: bills.subtotal,
    tax: bills.tax,
    totalWithTax: bills.totalWithTax,
    items: input.items,
    createdAt,
  };
}

export function updatePosOrderStatus(
  orderId: string,
  orderStatus: PosOrderRecord['orderStatus'],
): boolean {
  const db = getDb();
  const existing = db
    .prepare('SELECT id, table_id FROM pos_orders WHERE id = ?')
    .get(orderId) as { id: string; table_id: string | null } | undefined;

  if (!existing) return false;

  db.prepare('UPDATE pos_orders SET order_status = ? WHERE id = ?').run(
    orderStatus,
    orderId,
  );

  if (orderStatus === 'Completed' && existing.table_id) {
    db.prepare(
      'UPDATE pos_tables SET status = ?, customer_initials = ?, current_order_id = NULL WHERE id = ?',
    ).run('Available', '--', existing.table_id);
  }

  return true;
}

export function addPosTable(input: { tableNo: number; seats: number }): PosTableRecord {
  const db = getDb();
  const id = `tbl-${Date.now()}`;
  db.prepare(
    'INSERT INTO pos_tables (id, table_no, status, seats, customer_initials, current_order_id) VALUES (?, ?, ?, ?, ?, NULL)',
  ).run(id, input.tableNo, 'Available', input.seats, '--');

  return {
    id,
    tableNo: input.tableNo,
    status: 'Available',
    seats: input.seats,
    customerInitials: '--',
    currentOrderId: null,
  };
}

export function addPosCategory(input: {
  name: string;
  icon: string;
  accentColor: string;
}): PosMenuCategory {
  const db = getDb();
  const id = `cat-${Date.now()}`;
  db.prepare(
    'INSERT INTO pos_categories (id, name, icon, accent_color) VALUES (?, ?, ?, ?)',
  ).run(id, input.name, input.icon, input.accentColor);

  return { id, name: input.name, icon: input.icon, accentColor: input.accentColor };
}

export function addPosMenuItem(input: {
  categoryId: string;
  name: string;
  price: number;
  dietType: PosMenuItem['dietType'];
  image: string;
}): PosMenuItem {
  const db = getDb();
  const id = `item-${Date.now()}`;
  db.prepare(
    'INSERT INTO pos_items (id, category_id, name, price, diet_type, image, order_count) VALUES (?, ?, ?, ?, ?, ?, 0)',
  ).run(id, input.categoryId, input.name, input.price, input.dietType, input.image);

  return {
    id,
    categoryId: input.categoryId,
    name: input.name,
    price: input.price,
    dietType: input.dietType,
    image: input.image,
    orderCount: 0,
  };
}
