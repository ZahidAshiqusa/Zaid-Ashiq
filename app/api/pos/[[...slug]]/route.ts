import { NextRequest, NextResponse } from 'next/server';
import {
  addPosCategory,
  addPosMenuItem,
  addPosTable,
  createPosOrder,
  getPosBootstrapData,
  updatePosOrderStatus,
} from '@/lib/pos/db';
import type { PosOrderLineItem } from '@/lib/pos/billing';
import { normalizePakistaniPhone } from '@/lib/contactValidation';

export async function GET() {
  try {
    const data = getPosBootstrapData();
    return NextResponse.json({ ok: true, data });
  } catch (err) {
    console.error('POS GET error:', err);
    return NextResponse.json(
      { ok: false, error: 'Failed to load POS state.' },
      { status: 500 },
    );
  }
}

export async function POST(
  req: NextRequest,
  context: { params: Promise<{ slug?: string[] }> },
) {
  try {
    const { slug = [] } = await context.params;
    const action = slug[0] || '';
    const body = (await req.json()) as Record<string, unknown>;

    if (action === 'order') {
      const customerName = String(body.customerName || '').trim();
      const rawPhone = String(body.customerPhone || '').trim();
      const normalizedPhone = normalizePakistaniPhone(rawPhone);
      const guests = Math.max(1, Math.min(24, Number(body.guests) || 1));
      const tableId = body.tableId ? String(body.tableId) : null;
      const paymentMethod =
        body.paymentMethod === 'Card / Raast' ? 'Card / Raast' : 'Cash';
      const rawItems = Array.isArray(body.items) ? body.items : [];

      if (customerName.length < 2) {
        return NextResponse.json(
          { ok: false, error: 'Customer name must be at least 2 characters.' },
          { status: 400 },
        );
      }

      if (rawItems.length === 0) {
        return NextResponse.json(
          { ok: false, error: 'Add at least one menu item to place an order.' },
          { status: 400 },
        );
      }

      const items: PosOrderLineItem[] = rawItems.map((row: unknown) => {
        const item = (row || {}) as Record<string, unknown>;
        return {
          itemId: String(item.itemId || ''),
          name: String(item.name || 'Menu Item').slice(0, 80),
          price: Math.max(0, Number(item.price) || 0),
          quantity: Math.max(1, Math.floor(Number(item.quantity) || 1)),
        };
      });

      const order = createPosOrder({
        customerName,
        customerPhone: normalizedPhone || rawPhone || '92329993119',
        guests,
        tableId,
        paymentMethod,
        items,
      });

      return NextResponse.json({ ok: true, order }, { status: 201 });
    }

    if (action === 'table') {
      const tableNo = Math.floor(Number(body.tableNo));
      const seats = Math.max(1, Math.min(20, Math.floor(Number(body.seats) || 4)));
      if (!Number.isFinite(tableNo) || tableNo < 1) {
        return NextResponse.json(
          { ok: false, error: 'Enter a valid table number (1 or higher).' },
          { status: 400 },
        );
      }
      const table = addPosTable({ tableNo, seats });
      return NextResponse.json({ ok: true, table }, { status: 201 });
    }

    if (action === 'category') {
      const name = String(body.name || '').trim();
      const icon = String(body.icon || 'Utensils').trim();
      const accentColor = String(body.accentColor || '#06b6d4').trim();
      if (name.length < 2) {
        return NextResponse.json(
          { ok: false, error: 'Category name is required.' },
          { status: 400 },
        );
      }
      const category = addPosCategory({ name, icon, accentColor });
      return NextResponse.json({ ok: true, category }, { status: 201 });
    }

    if (action === 'item') {
      const categoryId = String(body.categoryId || '').trim();
      const name = String(body.name || '').trim();
      const price = Math.max(10, Math.round(Number(body.price) || 0));
      const dietTypeRaw = String(body.dietType || 'Non-Veg');
      const dietType = (
        ['Non-Veg', 'Veg', 'Hot', 'Cold', 'Special'].includes(dietTypeRaw)
          ? dietTypeRaw
          : 'Non-Veg'
      ) as 'Non-Veg' | 'Veg' | 'Hot' | 'Cold' | 'Special';
      const image = String(
        body.image || '/pos-assets/images/butter-chicken-4.jpg',
      );

      if (!categoryId || name.length < 2) {
        return NextResponse.json(
          { ok: false, error: 'Category and dish name are required.' },
          { status: 400 },
        );
      }
      const item = addPosMenuItem({ categoryId, name, price, dietType, image });
      return NextResponse.json({ ok: true, item }, { status: 201 });
    }

    return NextResponse.json(
      { ok: false, error: 'Unknown POS endpoint.' },
      { status: 404 },
    );
  } catch (err) {
    console.error('POS POST error:', err);
    return NextResponse.json(
      { ok: false, error: 'POS operation failed. Ensure unique table numbers and valid values.' },
      { status: 400 },
    );
  }
}

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ slug?: string[] }> },
) {
  try {
    const { slug = [] } = await context.params;
    const [resource, resourceId] = slug;
    if (resource !== 'order' || !resourceId) {
      return NextResponse.json(
        { ok: false, error: 'Expected /api/pos/order/:id' },
        { status: 400 },
      );
    }

    const body = (await req.json()) as { orderStatus?: string };
    const status = body.orderStatus;
    if (
      status !== 'In Progress' &&
      status !== 'Ready' &&
      status !== 'Completed'
    ) {
      return NextResponse.json(
        { ok: false, error: 'Invalid order status.' },
        { status: 400 },
      );
    }

    const updated = updatePosOrderStatus(resourceId, status);
    if (!updated) {
      return NextResponse.json(
        { ok: false, error: 'Order not found.' },
        { status: 404 },
      );
    }

    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error('POS PATCH error:', err);
    return NextResponse.json(
      { ok: false, error: 'Failed to update order status.' },
      { status: 500 },
    );
  }
}
