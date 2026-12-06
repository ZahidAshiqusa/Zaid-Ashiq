export const POS_TAX_RATE = 0.0525; // 5.25% Restaurant GST

export interface PosOrderLineItem {
  itemId: string;
  name: string;
  price: number;
  quantity: number;
}

export interface PosBillBreakdown {
  subtotal: number;
  tax: number;
  totalWithTax: number;
}

export function formatPosPkr(amount: number): string {
  const safe = Number.isFinite(amount) ? Math.round(amount) : 0;
  return `₨ ${safe.toLocaleString('en-PK')}`;
}

export function calculateOrderBills(items: PosOrderLineItem[]): PosBillBreakdown {
  const subtotal = items.reduce((sum, item) => {
    const qty = Math.max(0, Math.floor(Number(item.quantity) || 0));
    const unit = Math.max(0, Number(item.price) || 0);
    return sum + unit * qty;
  }, 0);

  const tax = Math.round(subtotal * POS_TAX_RATE);
  const totalWithTax = Math.round(subtotal + tax);

  return {
    subtotal: Math.round(subtotal),
    tax,
    totalWithTax,
  };
}

export function getCustomerInitials(name: string): string {
  const parts = String(name || '')
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  if (parts.length === 0) return 'GU';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

export function nextOrderStatus(
  current: 'In Progress' | 'Ready' | 'Completed',
): 'In Progress' | 'Ready' | 'Completed' {
  if (current === 'In Progress') return 'Ready';
  if (current === 'Ready') return 'Completed';
  return 'Completed';
}
