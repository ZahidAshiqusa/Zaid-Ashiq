'use client';

import React, { useCallback, useEffect, useMemo, useState } from 'react';
import Image from 'next/image';
import {
  Activity,
  Banknote,
  CakeSlice,
  CheckCircle2,
  ChefHat,
  Clock,
  Coffee,
  CreditCard,
  Flame,
  LayoutDashboard,
  Minus,
  Pizza,
  Plus,
  Printer,
  Receipt,
  Salad,
  Search,
  ShoppingBag,
  Soup,
  Sparkles,
  Trash2,
  Users,
  Utensils,
  UtensilsCrossed,
  X,
} from 'lucide-react';
import { GamingAppShell } from '@/components/GamingAppShell';
import { beginServiceLoad, finishServiceLoad } from '@/components/SitePreloader';
import { playGameSound } from '@/lib/gamingSound';
import { DEVELOPER_CONTACT, DEVELOPER_NAME } from '@/lib/envProfile';
import {
  calculateOrderBills,
  formatPosPkr,
  getCustomerInitials,
  nextOrderStatus,
  type PosOrderLineItem,
} from '@/lib/pos/billing';
import type {
  PosMenuCategory,
  PosMenuItem,
  PosOrderRecord,
  PosTableRecord,
} from '@/lib/pos/seedData';

type PosTab = 'home' | 'orders' | 'tables' | 'menu' | 'dashboard';

interface PosDataState {
  categories: PosMenuCategory[];
  items: PosMenuItem[];
  tables: PosTableRecord[];
  orders: PosOrderRecord[];
}

function renderCategoryIcon(name: string, className = 'h-4 w-4') {
  switch (name) {
    case 'Flame':
      return <Flame className={className} aria-hidden="true" />;
    case 'Coffee':
      return <Coffee className={className} aria-hidden="true" />;
    case 'Soup':
      return <Soup className={className} aria-hidden="true" />;
    case 'CakeSlice':
      return <CakeSlice className={className} aria-hidden="true" />;
    case 'Pizza':
      return <Pizza className={className} aria-hidden="true" />;
    case 'Sparkles':
      return <Sparkles className={className} aria-hidden="true" />;
    case 'Salad':
      return <Salad className={className} aria-hidden="true" />;
    case 'Utensils':
    default:
      return <Utensils className={className} aria-hidden="true" />;
  }
}

export function PosApp() {
  const [activeTab, setActiveTab] = useState<PosTab>('home');
  const [data, setData] = useState<PosDataState | null>(null);
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState<{ text: string; tone: 'ok' | 'err' } | null>(null);

  // Active customer & table session for billing
  const [customerName, setCustomerName] = useState('Walk-In Guest');
  const [customerPhone, setCustomerPhone] = useState('03001234567');
  const [guests, setGuests] = useState(2);
  const [selectedTableId, setSelectedTableId] = useState<string | null>(null);

  // Filters
  const [selectedCategoryId, setSelectedCategoryId] = useState<string>('ALL');
  const [menuSearch, setMenuSearch] = useState('');
  const [orderStatusFilter, setOrderStatusFilter] = useState<
    'ALL' | 'In Progress' | 'Ready' | 'Completed'
  >('ALL');
  const [tableFilter, setTableFilter] = useState<'ALL' | 'Available' | 'Booked'>('ALL');

  // Billing Cart
  const [cart, setCart] = useState<PosOrderLineItem[]>([]);
  const [paymentMethod, setPaymentMethod] = useState<'Cash' | 'Card / Raast'>('Cash');
  const [submittingOrder, setSubmittingOrder] = useState(false);

  // Modals
  const [takeOrderModalOpen, setTakeOrderModalOpen] = useState(false);
  const [activeReceipt, setActiveReceipt] = useState<PosOrderRecord | null>(null);
  const [adminModal, setAdminModal] = useState<'table' | 'category' | 'item' | null>(
    null,
  );

  // Add entity form inputs
  const [newTableNo, setNewTableNo] = useState('13');
  const [newTableSeats, setNewTableSeats] = useState('4');
  const [newCategoryName, setNewCategoryName] = useState('');
  const [newCategoryIcon, setNewCategoryIcon] = useState('Flame');
  const [newDishName, setNewDishName] = useState('');
  const [newDishPrice, setNewDishPrice] = useState('950');
  const [newDishCategoryId, setNewDishCategoryId] = useState('cat-main');
  const [newDishDiet, setNewDishDiet] = useState<PosMenuItem['dietType']>('Non-Veg');

  const notify = useCallback((text: string, tone: 'ok' | 'err' = 'ok') => {
    setToast({ text, tone });
    window.setTimeout(() => setToast(null), 3500);
  }, []);

  const loadPosState = useCallback(async () => {
    try {
      const res = await fetch('/api/pos', { cache: 'no-store' });
      const json = (await res.json()) as { ok: boolean; data?: PosDataState };
      if (json.ok && json.data) {
        setData(json.data);
      }
    } catch {
      notify('Unable to load POS data from server.', 'err');
    } finally {
      setLoading(false);
      finishServiceLoad('pos-service');
    }
  }, [notify]);

  useEffect(() => {
    beginServiceLoad('pos-service', 'Loading POS Service...');
    const t = window.setTimeout(() => {
      void loadPosState();
    }, 0);
    return () => {
      window.clearTimeout(t);
      finishServiceLoad('pos-service');
    };
  }, [loadPosState]);

  const categories = useMemo(() => data?.categories ?? [], [data]);
  const items = useMemo(() => data?.items ?? [], [data]);
  const tables = useMemo(() => data?.tables ?? [], [data]);
  const orders = useMemo(() => data?.orders ?? [], [data]);

  const filteredMenuItems = useMemo(() => {
    const q = menuSearch.trim().toLowerCase();
    return items.filter((it) => {
      if (selectedCategoryId !== 'ALL' && it.categoryId !== selectedCategoryId) {
        return false;
      }
      if (!q) return true;
      return it.name.toLowerCase().includes(q);
    });
  }, [items, selectedCategoryId, menuSearch]);

  const filteredOrders = useMemo(() => {
    if (orderStatusFilter === 'ALL') return orders;
    return orders.filter((o) => o.orderStatus === orderStatusFilter);
  }, [orders, orderStatusFilter]);

  const filteredTables = useMemo(() => {
    if (tableFilter === 'ALL') return tables;
    return tables.filter((t) => t.status === tableFilter);
  }, [tables, tableFilter]);

  const metrics = useMemo(() => {
    const totalRevenue = orders.reduce((acc, o) => acc + o.totalWithTax, 0);
    const inProgressCount = orders.filter((o) => o.orderStatus === 'In Progress').length;
    const readyCount = orders.filter((o) => o.orderStatus === 'Ready').length;
    const bookedTables = tables.filter((t) => t.status === 'Booked').length;
    return { totalRevenue, inProgressCount, readyCount, bookedTables };
  }, [orders, tables]);

  const popularDishes = useMemo(() => {
    return [...items].sort((a, b) => b.orderCount - a.orderCount).slice(0, 6);
  }, [items]);

  const bills = useMemo(() => calculateOrderBills(cart), [cart]);

  const selectedTable = useMemo(
    () => tables.find((t) => t.id === selectedTableId) ?? null,
    [tables, selectedTableId],
  );

  const adjustCart = (item: PosMenuItem, delta: number) => {
    playGameSound('click');
    setCart((prev) => {
      const idx = prev.findIndex((c) => c.itemId === item.id);
      if (idx === -1) {
        if (delta <= 0) return prev;
        return [
          ...prev,
          { itemId: item.id, name: item.name, price: item.price, quantity: 1 },
        ];
      }
      const nextQty = prev[idx].quantity + delta;
      if (nextQty <= 0) {
        return prev.filter((c) => c.itemId !== item.id);
      }
      return prev.map((c) =>
        c.itemId === item.id ? { ...c, quantity: nextQty } : c,
      );
    });
  };

  const getQtyInCart = (itemId: string) =>
    cart.find((c) => c.itemId === itemId)?.quantity ?? 0;

  const handlePlaceOrder = async () => {
    if (cart.length === 0) {
      playGameSound('error');
      notify('Add at least one dish to place order.', 'err');
      return;
    }

    setSubmittingOrder(true);
    try {
      const res = await fetch('/api/pos/order', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          customerName: customerName.trim() || 'Walk-In Guest',
          customerPhone,
          guests,
          tableId: selectedTableId,
          paymentMethod,
          items: cart,
        }),
      });
      const json = (await res.json()) as {
        ok: boolean;
        order?: PosOrderRecord;
        error?: string;
      };

      if (!json.ok || !json.order) {
        playGameSound('error');
        notify(json.error || 'Failed to submit order.', 'err');
        return;
      }

      playGameSound('success');
      setCart([]);
      setSelectedTableId(null);
      setActiveReceipt(json.order);
      notify(`Order ${json.order.orderCode} dispatched to kitchen.`);
      await loadPosState();
    } catch {
      playGameSound('error');
      notify('Network error while creating order.', 'err');
    } finally {
      setSubmittingOrder(false);
    }
  };

  const handleAdvanceStatus = async (order: PosOrderRecord) => {
    const next = nextOrderStatus(order.orderStatus);
    if (next === order.orderStatus) return;

    playGameSound('sector');
    try {
      const res = await fetch(`/api/pos/order/${encodeURIComponent(order.id)}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ orderStatus: next }),
      });
      if (res.ok) {
        playGameSound('success');
        notify(`Order ${order.orderCode} marked as ${next}.`);
        await loadPosState();
      } else {
        playGameSound('error');
        notify('Could not update order status.', 'err');
      }
    } catch {
      playGameSound('error');
      notify('Network error updating order.', 'err');
    }
  };

  const handleCreateEntity = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!adminModal) return;

    try {
      let endpoint = '/api/pos/table';
      let payload: Record<string, unknown> = {};

      if (adminModal === 'table') {
        endpoint = '/api/pos/table';
        payload = { tableNo: Number(newTableNo), seats: Number(newTableSeats) };
      } else if (adminModal === 'category') {
        endpoint = '/api/pos/category';
        payload = {
          name: newCategoryName,
          icon: newCategoryIcon,
          accentColor: '#06b6d4',
        };
      } else {
        endpoint = '/api/pos/item';
        payload = {
          categoryId: newDishCategoryId,
          name: newDishName,
          price: Number(newDishPrice),
          dietType: newDishDiet,
          image: '/pos-assets/images/hyderabadibiryani.jpg',
        };
      }

      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const json = (await res.json()) as { ok: boolean; error?: string };

      if (!json.ok) {
        playGameSound('error');
        notify(json.error || 'Operation failed.', 'err');
        return;
      }

      playGameSound('success');
      setAdminModal(null);
      setNewCategoryName('');
      setNewDishName('');
      notify('POS configuration updated.');
      await loadPosState();
    } catch {
      playGameSound('error');
      notify('Failed to save configuration.', 'err');
    }
  };

  const switchTab = (tab: PosTab) => {
    playGameSound('sector');
    setActiveTab(tab);
  };

  return (
    <GamingAppShell
      activeModule="pos"
      moduleCode="POS // SECTOR 03"
      moduleTitle="Restaurant POS Command Deck"
    >
      <div className="mx-auto w-full max-w-[1440px] flex-1 px-3 py-5 sm:px-6 space-y-5">
        {/* Hero Header & POS Sub-Navigation */}
        <section className="glass-panel clip-game-card p-4 sm:p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="flex items-center gap-3.5 min-w-0">
            <div className="clip-game-btn h-12 w-12 shrink-0 border border-rose-400/50 bg-rose-500/15 flex items-center justify-center text-rose-300">
              <UtensilsCrossed className="h-6 w-6" aria-hidden="true" />
            </div>
            <div className="min-w-0">
              <p className="font-mono text-[11px] uppercase tracking-widest text-rose-300">
                Hospitality Terminal // PKR Billing &amp; Kitchen Sync
              </p>
              <h1 className="font-gaming text-lg sm:text-2xl font-bold uppercase tracking-wide text-white truncate">
                Restaurant POS System
              </h1>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {(
              [
                { id: 'home', label: 'Command', icon: Activity },
                { id: 'orders', label: 'Orders', icon: Clock },
                { id: 'tables', label: 'Tables', icon: Users },
                { id: 'menu', label: 'Menu & Bill', icon: ShoppingBag },
                { id: 'dashboard', label: 'Manage Ops', icon: LayoutDashboard },
              ] as const
            ).map((tab) => {
              const Icon = tab.icon;
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => switchTab(tab.id)}
                  className={`game-btn-sheen clip-game-btn inline-flex items-center gap-1.5 border px-3 py-2 font-gaming text-xs font-bold uppercase tracking-wider transition-colors whitespace-nowrap ${
                    active
                      ? 'border-rose-400/70 bg-rose-500/20 text-white shadow-lg shadow-rose-950/40'
                      : 'border-white/12 bg-white/[0.03] text-slate-300 hover:border-cyan-400/45 hover:text-white'
                  }`}
                >
                  <Icon className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{tab.label}</span>
                </button>
              );
            })}

            <button
              type="button"
              onClick={() => {
                playGameSound('modalOpen');
                setTakeOrderModalOpen(true);
              }}
              className="game-btn-sheen clip-game-btn inline-flex items-center gap-1.5 bg-cyan-400 px-3.5 py-2 font-gaming text-xs font-bold uppercase tracking-wider text-slate-950 hover:bg-cyan-300 transition-colors whitespace-nowrap"
            >
              <Plus className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Take Order</span>
            </button>
          </div>
        </section>

        {/* Live KPI Strip */}
        <section className="grid grid-cols-2 lg:grid-cols-4 gap-3">
          <div className="glass-panel clip-game-btn p-4 border-cyan-400/30">
            <p className="font-mono text-[10px] uppercase tracking-widest text-slate-400">
              Total Revenue (PKR)
            </p>
            <p className="mt-1 font-gaming text-lg sm:text-xl font-bold text-cyan-300 tabular-nums">
              {formatPosPkr(metrics.totalRevenue)}
            </p>
          </div>
          <div className="glass-panel clip-game-btn p-4 border-amber-400/30">
            <p className="font-mono text-[10px] uppercase tracking-widest text-slate-400">
              Kitchen In Progress
            </p>
            <p className="mt-1 font-gaming text-lg sm:text-xl font-bold text-amber-300 tabular-nums">
              {metrics.inProgressCount} Orders
            </p>
          </div>
          <div className="glass-panel clip-game-btn p-4 border-emerald-400/30">
            <p className="font-mono text-[10px] uppercase tracking-widest text-slate-400">
              Ready To Serve
            </p>
            <p className="mt-1 font-gaming text-lg sm:text-xl font-bold text-emerald-300 tabular-nums">
              {metrics.readyCount} Orders
            </p>
          </div>
          <div className="glass-panel clip-game-btn p-4 border-rose-400/30">
            <p className="font-mono text-[10px] uppercase tracking-widest text-slate-400">
              Booked Tables
            </p>
            <p className="mt-1 font-gaming text-lg sm:text-xl font-bold text-rose-300 tabular-nums">
              {metrics.bookedTables} / {tables.length}
            </p>
          </div>
        </section>

        {loading ? (
          <div className="glass-panel clip-game-card p-12 text-center font-mono text-sm text-cyan-300">
            Initializing Restaurant POS Database...
          </div>
        ) : (
          <>
            {/* TAB 1: HOME COMMAND OVERVIEW */}
            {activeTab === 'home' && (
              <div className="grid gap-5 lg:grid-cols-12 animate-game-dashboard">
                <div className="lg:col-span-7 space-y-5">
                  {/* Recent Orders Panel */}
                  <div className="glass-panel clip-game-card p-5 space-y-4">
                    <div className="flex items-center justify-between gap-2">
                      <div>
                        <p className="font-mono text-[10px] uppercase tracking-widest text-cyan-300">
                          Live Feed
                        </p>
                        <h2 className="font-gaming text-base sm:text-lg font-bold uppercase tracking-wide text-white">
                          Recent Active Orders
                        </h2>
                      </div>
                      <button
                        type="button"
                        onClick={() => switchTab('orders')}
                        className="font-mono text-xs uppercase text-cyan-300 hover:underline"
                      >
                        View All
                      </button>
                    </div>

                    <div className="space-y-2.5">
                      {orders.slice(0, 5).map((ord) => (
                        <div
                          key={ord.id}
                          className="clip-game-btn flex flex-wrap items-center justify-between gap-3 border border-white/10 bg-white/[0.03] px-3.5 py-3"
                        >
                          <div className="flex items-center gap-3 min-w-0">
                            <span className="clip-game-btn flex h-10 w-10 shrink-0 items-center justify-center bg-cyan-500/20 border border-cyan-400/40 font-gaming text-xs font-bold text-cyan-200">
                              {getCustomerInitials(ord.customerName)}
                            </span>
                            <div className="min-w-0">
                              <p className="font-gaming text-xs sm:text-sm font-bold text-white truncate">
                                {ord.customerName}
                              </p>
                              <p className="font-mono text-[11px] text-slate-400">
                                {ord.orderCode} ·{' '}
                                {ord.tableNo ? `Table ${ord.tableNo}` : 'Takeaway'} ·{' '}
                                {ord.items.length} items
                              </p>
                            </div>
                          </div>

                          <div className="flex items-center gap-2.5 shrink-0">
                            <span className="font-mono text-xs sm:text-sm font-bold text-cyan-200 tabular-nums">
                              {formatPosPkr(ord.totalWithTax)}
                            </span>
                            <span
                              className={`clip-game-btn px-2.5 py-1 font-mono text-[10px] uppercase tracking-wider border ${
                                ord.orderStatus === 'Completed'
                                  ? 'border-emerald-400/45 bg-emerald-500/15 text-emerald-200'
                                  : ord.orderStatus === 'Ready'
                                    ? 'border-cyan-400/45 bg-cyan-500/15 text-cyan-200'
                                    : 'border-amber-400/45 bg-amber-500/15 text-amber-200'
                              }`}
                            >
                              {ord.orderStatus}
                            </span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Popular Dishes */}
                <div className="lg:col-span-5 glass-panel clip-game-card p-5 space-y-4">
                  <div className="flex items-center justify-between gap-2">
                    <div>
                      <p className="font-mono text-[10px] uppercase tracking-widest text-rose-300">
                        Top Performers
                      </p>
                      <h2 className="font-gaming text-base sm:text-lg font-bold uppercase tracking-wide text-white">
                        Popular Dishes
                      </h2>
                    </div>
                    <button
                      type="button"
                      onClick={() => switchTab('menu')}
                      className="font-mono text-xs uppercase text-cyan-300 hover:underline"
                    >
                      Open Menu
                    </button>
                  </div>

                  <div className="space-y-2.5">
                    {popularDishes.map((dish, idx) => (
                      <button
                        key={dish.id}
                        type="button"
                        onClick={() => {
                          adjustCart(dish, 1);
                          switchTab('menu');
                        }}
                        className="game-btn-sheen clip-game-btn flex w-full items-center justify-between gap-3 border border-white/10 bg-white/[0.03] px-3 py-2.5 text-left hover:border-cyan-400/45 hover:bg-white/[0.06] transition-colors"
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <span className="font-mono text-xs text-slate-400 w-5 shrink-0">
                            0{idx + 1}
                          </span>
                          <div className="relative h-11 w-11 shrink-0 overflow-hidden clip-game-btn border border-white/15">
                            <Image
                              src={dish.image}
                              alt={dish.name}
                              fill
                              sizes="60px"
                              referrerPolicy="no-referrer"
                              className="object-cover"
                            />
                          </div>
                          <div className="min-w-0">
                            <p className="font-gaming text-xs font-bold text-white truncate">
                              {dish.name}
                            </p>
                            <p className="font-mono text-[11px] text-slate-400">
                              Orders: {dish.orderCount}
                            </p>
                          </div>
                        </div>
                        <span className="font-mono text-xs font-bold text-cyan-300 shrink-0 tabular-nums">
                          {formatPosPkr(dish.price)}
                        </span>
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* TAB 2: ORDERS QUEUE */}
            {activeTab === 'orders' && (
              <div className="glass-panel clip-game-card p-5 space-y-4 animate-game-dashboard">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <h2 className="font-gaming text-lg font-bold uppercase tracking-wide text-white">
                    Kitchen &amp; Billing Orders
                  </h2>
                  <div className="flex flex-wrap gap-1.5">
                    {(['ALL', 'In Progress', 'Ready', 'Completed'] as const).map(
                      (status) => (
                        <button
                          key={status}
                          type="button"
                          onClick={() => {
                            playGameSound('click');
                            setOrderStatusFilter(status);
                          }}
                          className={`clip-game-btn border px-3 py-1.5 font-mono text-xs uppercase transition-colors ${
                            orderStatusFilter === status
                              ? 'border-cyan-400/65 bg-cyan-500/20 text-cyan-100'
                              : 'border-white/10 bg-white/[0.03] text-slate-400 hover:text-white'
                          }`}
                        >
                          {status}
                        </button>
                      ),
                    )}
                  </div>
                </div>

                <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
                  {filteredOrders.map((ord) => (
                    <div
                      key={ord.id}
                      className="clip-game-btn border border-white/12 bg-white/[0.03] p-4 flex flex-col justify-between gap-4"
                    >
                      <div className="space-y-3">
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <p className="font-mono text-[11px] text-cyan-300">
                              {ord.orderCode} ·{' '}
                              {ord.tableNo ? `Table ${ord.tableNo}` : 'Takeaway'}
                            </p>
                            <h3 className="font-gaming text-sm font-bold text-white">
                              {ord.customerName}
                            </h3>
                            <p className="font-mono text-[11px] text-slate-400">
                              {ord.guests} Guests · {ord.paymentMethod}
                            </p>
                          </div>
                          <span
                            className={`clip-game-btn px-2.5 py-1 font-mono text-[10px] uppercase border ${
                              ord.orderStatus === 'Completed'
                                ? 'border-emerald-400/45 bg-emerald-500/15 text-emerald-200'
                                : ord.orderStatus === 'Ready'
                                  ? 'border-cyan-400/45 bg-cyan-500/15 text-cyan-200'
                                  : 'border-amber-400/45 bg-amber-500/15 text-amber-200'
                            }`}
                          >
                            {ord.orderStatus}
                          </span>
                        </div>

                        <div className="border-t border-white/10 pt-2.5 space-y-1 text-xs text-slate-300">
                          {ord.items.map((it, idx) => (
                            <div
                              key={`${it.itemId}-${idx}`}
                              className="flex justify-between gap-2 font-mono text-[11px]"
                            >
                              <span className="truncate">
                                {it.quantity}x {it.name}
                              </span>
                              <span className="shrink-0 text-slate-200">
                                {formatPosPkr(it.price * it.quantity)}
                              </span>
                            </div>
                          ))}
                        </div>
                      </div>

                      <div className="border-t border-white/10 pt-3 flex items-center justify-between gap-2">
                        <div>
                          <p className="font-mono text-[10px] uppercase text-slate-400">
                            Total (incl. GST)
                          </p>
                          <p className="font-gaming text-sm font-bold text-cyan-300 tabular-nums">
                            {formatPosPkr(ord.totalWithTax)}
                          </p>
                        </div>

                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => {
                              playGameSound('modalOpen');
                              setActiveReceipt(ord);
                            }}
                            className="clip-game-btn border border-white/15 bg-white/5 px-2.5 py-1.5 font-mono text-[11px] uppercase text-slate-200 hover:border-cyan-400/50 hover:text-white"
                          >
                            <Receipt className="h-3.5 w-3.5 inline mr-1" aria-hidden="true" />
                            Bill
                          </button>
                          {ord.orderStatus !== 'Completed' && (
                            <button
                              type="button"
                              onClick={() => handleAdvanceStatus(ord)}
                              className="clip-game-btn bg-emerald-500/20 border border-emerald-400/50 px-2.5 py-1.5 font-mono text-[11px] uppercase text-emerald-200 hover:bg-emerald-500/30"
                            >
                              Mark {nextOrderStatus(ord.orderStatus)}
                            </button>
                          )}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* TAB 3: FLOOR TABLES */}
            {activeTab === 'tables' && (
              <div className="glass-panel clip-game-card p-5 space-y-4 animate-game-dashboard">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h2 className="font-gaming text-lg font-bold uppercase tracking-wide text-white">
                      Dining Floor Tables ({tables.length})
                    </h2>
                    <p className="font-mono text-xs text-slate-400">
                      Select an available table to assign {customerName} ({guests} Guests) and launch Menu Billing.
                    </p>
                  </div>
                  <div className="flex gap-1.5">
                    {(['ALL', 'Available', 'Booked'] as const).map((status) => (
                      <button
                        key={status}
                        type="button"
                        onClick={() => {
                          playGameSound('click');
                          setTableFilter(status);
                        }}
                        className={`clip-game-btn border px-3 py-1.5 font-mono text-xs uppercase ${
                          tableFilter === status
                            ? 'border-cyan-400/65 bg-cyan-500/20 text-cyan-100'
                            : 'border-white/10 bg-white/[0.03] text-slate-400 hover:text-white'
                        }`}
                      >
                        {status}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="grid gap-3 grid-cols-2 sm:grid-cols-3 md:grid-cols-4 xl:grid-cols-6">
                  {filteredTables.map((tbl) => {
                    const isBooked = tbl.status === 'Booked';
                    const isSelected = selectedTableId === tbl.id;
                    return (
                      <button
                        key={tbl.id}
                        type="button"
                        disabled={isBooked}
                        onClick={() => {
                          playGameSound('sector');
                          setSelectedTableId(tbl.id);
                          setActiveTab('menu');
                          notify(`Table ${tbl.tableNo} locked for billing.`);
                        }}
                        className={`clip-game-btn border p-4 text-left transition-all ${
                          isBooked
                            ? 'border-rose-400/35 bg-rose-500/10 opacity-75 cursor-not-allowed'
                            : isSelected
                              ? 'border-cyan-400 bg-cyan-500/20'
                              : 'border-white/12 bg-white/[0.03] hover:border-emerald-400/60 hover:bg-emerald-500/10'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-gaming text-sm font-bold text-white">
                            T-{tbl.tableNo}
                          </span>
                          <span
                            className={`font-mono text-[10px] uppercase px-2 py-0.5 border ${
                              isBooked
                                ? 'border-rose-400/45 text-rose-200'
                                : 'border-emerald-400/45 text-emerald-200'
                            }`}
                          >
                            {tbl.status}
                          </span>
                        </div>
                        <div className="my-3 flex justify-center">
                          <span className="clip-game-btn flex h-12 w-12 items-center justify-center border border-white/15 bg-slate-900/90 font-gaming text-sm font-bold text-cyan-200">
                            {tbl.customerInitials}
                          </span>
                        </div>
                        <p className="font-mono text-[11px] text-slate-400 text-center">
                          Seats: {tbl.seats}
                        </p>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* TAB 4: MENU & BILLING COUNTER */}
            {activeTab === 'menu' && (
              <div className="grid gap-5 lg:grid-cols-12 animate-game-dashboard">
                <div className="lg:col-span-8 space-y-4">
                  {/* Category Selector */}
                  <div className="glass-panel clip-game-card p-4 space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <h2 className="font-gaming text-base font-bold uppercase tracking-wide text-white">
                        Menu Categories
                      </h2>
                      <div className="relative w-full sm:w-64">
                        <Search
                          className="h-4 w-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2"
                          aria-hidden="true"
                        />
                        <input
                          type="text"
                          value={menuSearch}
                          onChange={(e) => setMenuSearch(e.target.value)}
                          placeholder="Filter dish name..."
                          className="w-full clip-game-btn border border-white/15 bg-slate-950/90 pl-9 pr-3 py-1.5 text-xs text-white placeholder:text-slate-500 focus:border-cyan-400/60 focus:outline-none"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          playGameSound('click');
                          setSelectedCategoryId('ALL');
                        }}
                        className={`clip-game-btn flex items-center gap-2 border px-3 py-2.5 text-left font-mono text-xs transition-colors ${
                          selectedCategoryId === 'ALL'
                            ? 'border-cyan-400/65 bg-cyan-500/20 text-white'
                            : 'border-white/10 bg-white/[0.03] text-slate-300 hover:border-cyan-400/35'
                        }`}
                      >
                        <ChefHat className="h-4 w-4 text-cyan-300 shrink-0" aria-hidden="true" />
                        <span className="truncate">All Items</span>
                      </button>

                      {categories.map((cat) => (
                        <button
                          key={cat.id}
                          type="button"
                          onClick={() => {
                            playGameSound('click');
                            setSelectedCategoryId(cat.id);
                          }}
                          className={`clip-game-btn flex items-center gap-2 border px-3 py-2.5 text-left font-mono text-xs transition-colors ${
                            selectedCategoryId === cat.id
                              ? 'border-cyan-400/65 bg-cyan-500/20 text-white'
                              : 'border-white/10 bg-white/[0.03] text-slate-300 hover:border-cyan-400/35'
                          }`}
                        >
                          <span className="text-cyan-300 shrink-0">
                            {renderCategoryIcon(cat.icon)}
                          </span>
                          <span className="truncate">{cat.name}</span>
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Menu Items Grid */}
                  <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
                    {filteredMenuItems.map((item) => {
                      const qty = getQtyInCart(item.id);
                      return (
                        <div
                          key={item.id}
                          className={`glass-panel clip-game-btn p-3.5 flex flex-col justify-between gap-3 border transition-colors ${
                            qty > 0
                              ? 'border-cyan-400/65 bg-cyan-500/10'
                              : 'border-white/12'
                          }`}
                        >
                          <div className="flex items-start gap-3">
                            <div className="relative h-14 w-14 shrink-0 overflow-hidden clip-game-btn border border-white/15">
                              <Image
                                src={item.image}
                                alt={item.name}
                                fill
                                sizes="80px"
                                referrerPolicy="no-referrer"
                                className="object-cover"
                              />
                            </div>
                            <div className="min-w-0 flex-1">
                              <span className="font-mono text-[10px] uppercase text-cyan-300">
                                {item.dietType}
                              </span>
                              <h3 className="font-gaming text-xs sm:text-sm font-bold text-white leading-snug">
                                {item.name}
                              </h3>
                              <p className="mt-1 font-mono text-xs font-bold text-emerald-300 tabular-nums">
                                {formatPosPkr(item.price)}
                              </p>
                            </div>
                          </div>

                          <div className="flex items-center justify-between border-t border-white/10 pt-2.5">
                            <span className="font-mono text-[11px] text-slate-400">
                              Qty: {qty}
                            </span>
                            <div className="flex items-center gap-1.5">
                              <button
                                type="button"
                                onClick={() => adjustCart(item, -1)}
                                aria-label={`Decrease quantity for ${item.name}`}
                                className="clip-game-btn h-7 w-7 flex items-center justify-center border border-white/15 bg-white/5 text-slate-200 hover:bg-white/15"
                              >
                                <Minus className="h-3.5 w-3.5" aria-hidden="true" />
                              </button>
                              <button
                                type="button"
                                onClick={() => adjustCart(item, 1)}
                                aria-label={`Add ${item.name} to bill`}
                                className="clip-game-btn h-7 w-7 flex items-center justify-center bg-cyan-400 text-slate-950 hover:bg-cyan-300 font-bold"
                              >
                                <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                              </button>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Right-Hand Billing & Invoice Terminal */}
                <aside className="lg:col-span-4 glass-panel clip-game-card p-5 flex flex-col justify-between gap-4 h-fit lg:sticky lg:top-16">
                  <div className="space-y-4">
                    <div className="flex items-center justify-between border-b border-white/10 pb-3">
                      <div>
                        <p className="font-mono text-[10px] uppercase tracking-widest text-cyan-300">
                          Customer &amp; Table
                        </p>
                        <h3 className="font-gaming text-base font-bold text-white">
                          {customerName}
                        </h3>
                        <p className="font-mono text-[11px] text-slate-400">
                          {selectedTable ? `Table #${selectedTable.tableNo}` : 'Takeaway / Quick Counter'} · {guests} Guests
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          playGameSound('modalOpen');
                          setTakeOrderModalOpen(true);
                        }}
                        className="clip-game-btn border border-cyan-400/40 bg-cyan-500/15 px-2.5 py-1.5 font-mono text-[11px] text-cyan-200 hover:bg-cyan-500/25"
                      >
                        Edit Guest
                      </button>
                    </div>

                    {/* Cart Items */}
                    <div className="max-h-64 overflow-y-auto studio-scroll space-y-2">
                      {cart.length === 0 ? (
                        <div className="border border-dashed border-white/15 p-6 text-center font-mono text-xs text-slate-400">
                          Cart is empty. Tap + on any dish to begin billing.
                        </div>
                      ) : (
                        cart.map((line) => (
                          <div
                            key={line.itemId}
                            className="clip-game-btn flex items-center justify-between gap-2 border border-white/10 bg-white/[0.03] px-3 py-2"
                          >
                            <div className="min-w-0">
                              <p className="font-gaming text-xs font-bold text-white truncate">
                                {line.name}
                              </p>
                              <p className="font-mono text-[11px] text-slate-400">
                                {line.quantity} x {formatPosPkr(line.price)}
                              </p>
                            </div>
                            <div className="flex items-center gap-2 shrink-0">
                              <span className="font-mono text-xs font-bold text-cyan-200 tabular-nums">
                                {formatPosPkr(line.price * line.quantity)}
                              </span>
                              <button
                                type="button"
                                onClick={() =>
                                  setCart((prev) =>
                                    prev.filter((c) => c.itemId !== line.itemId),
                                  )
                                }
                                aria-label={`Remove ${line.name}`}
                                className="text-rose-400 hover:text-rose-300"
                              >
                                <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                              </button>
                            </div>
                          </div>
                        ))
                      )}
                    </div>

                    {/* PKR Tax Breakdown */}
                    <div className="border-t border-white/10 pt-3 space-y-1.5 font-mono text-xs">
                      <div className="flex justify-between text-slate-300">
                        <span>Subtotal</span>
                        <span className="tabular-nums">{formatPosPkr(bills.subtotal)}</span>
                      </div>
                      <div className="flex justify-between text-slate-300">
                        <span>GST / Service (5.25%)</span>
                        <span className="tabular-nums">{formatPosPkr(bills.tax)}</span>
                      </div>
                      <div className="flex justify-between border-t border-white/10 pt-2 font-gaming text-sm font-bold text-cyan-300">
                        <span>Total Payable</span>
                        <span className="tabular-nums">{formatPosPkr(bills.totalWithTax)}</span>
                      </div>
                    </div>

                    {/* Payment Selector */}
                    <div className="grid grid-cols-2 gap-2">
                      {(['Cash', 'Card / Raast'] as const).map((method) => (
                        <button
                          key={method}
                          type="button"
                          onClick={() => {
                            playGameSound('click');
                            setPaymentMethod(method);
                          }}
                          className={`clip-game-btn flex items-center justify-center gap-1.5 border py-2 font-mono text-xs uppercase ${
                            paymentMethod === method
                              ? 'border-emerald-400/70 bg-emerald-500/20 text-emerald-200'
                              : 'border-white/12 bg-white/[0.03] text-slate-300'
                          }`}
                        >
                          {method === 'Cash' ? (
                            <Banknote className="h-3.5 w-3.5" aria-hidden="true" />
                          ) : (
                            <CreditCard className="h-3.5 w-3.5" aria-hidden="true" />
                          )}
                          <span>{method}</span>
                        </button>
                      ))}
                    </div>

                    <button
                      type="button"
                      disabled={submittingOrder || cart.length === 0}
                      onClick={handlePlaceOrder}
                      className="game-btn-sheen clip-game-btn w-full bg-rose-500 py-3 font-gaming text-xs font-bold uppercase tracking-wider text-white hover:bg-rose-400 disabled:opacity-45 transition-colors"
                    >
                      {submittingOrder ? 'Dispatching Order...' : 'Place Order & Print Bill'}
                    </button>
                  </div>
                </aside>
              </div>
            )}

            {/* TAB 5: MANAGEMENT OPS DASHBOARD */}
            {activeTab === 'dashboard' && (
              <div className="glass-panel clip-game-card p-5 space-y-5 animate-game-dashboard">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <p className="font-mono text-[10px] uppercase tracking-widest text-cyan-300">
                      Operations Control
                    </p>
                    <h2 className="font-gaming text-lg font-bold uppercase tracking-wide text-white">
                      Catalog, Categories &amp; Floor Management
                    </h2>
                  </div>

                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        playGameSound('modalOpen');
                        setAdminModal('table');
                      }}
                      className="clip-game-btn border border-cyan-400/50 bg-cyan-500/15 px-3 py-2 font-mono text-xs uppercase text-cyan-200 hover:bg-cyan-500/25"
                    >
                      + Add Table
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        playGameSound('modalOpen');
                        setAdminModal('category');
                      }}
                      className="clip-game-btn border border-violet-400/50 bg-violet-500/15 px-3 py-2 font-mono text-xs uppercase text-violet-200 hover:bg-violet-500/25"
                    >
                      + Add Category
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        playGameSound('modalOpen');
                        setAdminModal('item');
                      }}
                      className="clip-game-btn border border-rose-400/50 bg-rose-500/15 px-3 py-2 font-mono text-xs uppercase text-rose-200 hover:bg-rose-500/25"
                    >
                      + Add Dish
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  <div className="clip-game-btn border border-white/10 bg-white/[0.03] p-4">
                    <p className="font-mono text-[11px] uppercase text-slate-400">
                      Categories
                    </p>
                    <p className="mt-1 font-gaming text-xl font-bold text-white">
                      {categories.length}
                    </p>
                  </div>
                  <div className="clip-game-btn border border-white/10 bg-white/[0.03] p-4">
                    <p className="font-mono text-[11px] uppercase text-slate-400">
                      Menu Dishes
                    </p>
                    <p className="mt-1 font-gaming text-xl font-bold text-white">
                      {items.length}
                    </p>
                  </div>
                  <div className="clip-game-btn border border-white/10 bg-white/[0.03] p-4">
                    <p className="font-mono text-[11px] uppercase text-slate-400">
                      Total Tables
                    </p>
                    <p className="mt-1 font-gaming text-xl font-bold text-white">
                      {tables.length}
                    </p>
                  </div>
                  <div className="clip-game-btn border border-white/10 bg-white/[0.03] p-4">
                    <p className="font-mono text-[11px] uppercase text-slate-400">
                      Recorded Orders
                    </p>
                    <p className="mt-1 font-gaming text-xl font-bold text-white">
                      {orders.length}
                    </p>
                  </div>
                </div>
              </div>
            )}
          </>
        )}
      </div>

      {/* TAKE ORDER CUSTOMER MODAL */}
      {takeOrderModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4"
          onClick={() => setTakeOrderModalOpen(false)}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Create Guest Order"
            onClick={(e) => e.stopPropagation()}
            className="glass-panel clip-game-card w-full max-w-md p-6 space-y-4"
          >
            <div className="flex items-center justify-between">
              <h3 className="font-gaming text-base font-bold uppercase text-white">
                Guest &amp; Table Setup
              </h3>
              <button
                type="button"
                onClick={() => setTakeOrderModalOpen(false)}
                aria-label="Close modal"
                className="text-slate-400 hover:text-white"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            <div className="space-y-3">
              <div>
                <label className="block font-mono text-[11px] uppercase text-slate-300 mb-1">
                  Customer Name
                </label>
                <input
                  type="text"
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  className="w-full clip-game-btn border border-white/15 bg-slate-950 px-3 py-2 text-sm text-white focus:border-cyan-400 focus:outline-none"
                />
              </div>
              <div>
                <label className="block font-mono text-[11px] uppercase text-slate-300 mb-1">
                  Phone Number (03XX)
                </label>
                <input
                  type="tel"
                  value={customerPhone}
                  onChange={(e) => setCustomerPhone(e.target.value)}
                  className="w-full clip-game-btn border border-white/15 bg-slate-950 px-3 py-2 text-sm text-white focus:border-cyan-400 focus:outline-none"
                />
              </div>
              <div>
                <label className="block font-mono text-[11px] uppercase text-slate-300 mb-1">
                  Guests Count
                </label>
                <div className="flex items-center justify-between border border-white/15 bg-slate-950 px-3 py-2 clip-game-btn">
                  <button
                    type="button"
                    onClick={() => {
                      playGameSound('click');
                      setGuests((g) => Math.max(1, g - 1));
                    }}
                    className="text-cyan-300 font-bold px-2"
                  >
                    -
                  </button>
                  <span className="font-gaming text-sm font-bold text-white">
                    {guests} Guests
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      playGameSound('click');
                      setGuests((g) => Math.min(20, g + 1));
                    }}
                    className="text-cyan-300 font-bold px-2"
                  >
                    +
                  </button>
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={() => {
                playGameSound('sector');
                setTakeOrderModalOpen(false);
                setActiveTab('tables');
              }}
              className="game-btn-sheen clip-game-btn w-full bg-cyan-400 py-2.5 font-gaming text-xs font-bold uppercase tracking-wider text-slate-950 hover:bg-cyan-300"
            >
              Select Table &amp; Start Order
            </button>
          </div>
        </div>
      )}

      {/* ADMIN ADD ENTITY MODAL */}
      {adminModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4"
          onClick={() => setAdminModal(null)}
        >
          <form
            onSubmit={handleCreateEntity}
            onClick={(e) => e.stopPropagation()}
            className="glass-panel clip-game-card w-full max-w-md p-6 space-y-4"
          >
            <div className="flex items-center justify-between">
              <h3 className="font-gaming text-base font-bold uppercase text-white">
                {adminModal === 'table'
                  ? 'Add Floor Table'
                  : adminModal === 'category'
                    ? 'Add Menu Category'
                    : 'Add Menu Dish (PKR)'}
              </h3>
              <button
                type="button"
                onClick={() => setAdminModal(null)}
                aria-label="Close form modal"
                className="text-slate-400 hover:text-white"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            {adminModal === 'table' && (
              <div className="space-y-3">
                <div>
                  <label className="block font-mono text-[11px] uppercase text-slate-300 mb-1">
                    Table Number
                  </label>
                  <input
                    type="number"
                    min={1}
                    required
                    value={newTableNo}
                    onChange={(e) => setNewTableNo(e.target.value)}
                    className="w-full clip-game-btn border border-white/15 bg-slate-950 px-3 py-2 text-sm text-white"
                  />
                </div>
                <div>
                  <label className="block font-mono text-[11px] uppercase text-slate-300 mb-1">
                    Seats
                  </label>
                  <input
                    type="number"
                    min={1}
                    max={20}
                    required
                    value={newTableSeats}
                    onChange={(e) => setNewTableSeats(e.target.value)}
                    className="w-full clip-game-btn border border-white/15 bg-slate-950 px-3 py-2 text-sm text-white"
                  />
                </div>
              </div>
            )}

            {adminModal === 'category' && (
              <div className="space-y-3">
                <div>
                  <label className="block font-mono text-[11px] uppercase text-slate-300 mb-1">
                    Category Name
                  </label>
                  <input
                    type="text"
                    required
                    value={newCategoryName}
                    onChange={(e) => setNewCategoryName(e.target.value)}
                    placeholder="BBQ & Karahi"
                    className="w-full clip-game-btn border border-white/15 bg-slate-950 px-3 py-2 text-sm text-white"
                  />
                </div>
                <div>
                  <label className="block font-mono text-[11px] uppercase text-slate-300 mb-1">
                    Icon Style
                  </label>
                  <select
                    value={newCategoryIcon}
                    onChange={(e) => setNewCategoryIcon(e.target.value)}
                    className="w-full clip-game-btn border border-white/15 bg-slate-950 px-3 py-2 text-sm text-white"
                  >
                    <option value="Flame">Grill / Flame</option>
                    <option value="Utensils">Main Course</option>
                    <option value="Coffee">Beverage</option>
                    <option value="Pizza">Pizza</option>
                    <option value="CakeSlice">Dessert</option>
                  </select>
                </div>
              </div>
            )}

            {adminModal === 'item' && (
              <div className="space-y-3">
                <div>
                  <label className="block font-mono text-[11px] uppercase text-slate-300 mb-1">
                    Category
                  </label>
                  <select
                    value={newDishCategoryId}
                    onChange={(e) => setNewDishCategoryId(e.target.value)}
                    className="w-full clip-game-btn border border-white/15 bg-slate-950 px-3 py-2 text-sm text-white"
                  >
                    {categories.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block font-mono text-[11px] uppercase text-slate-300 mb-1">
                    Dish Name
                  </label>
                  <input
                    type="text"
                    required
                    value={newDishName}
                    onChange={(e) => setNewDishName(e.target.value)}
                    placeholder="Mutton Makhani Karahi"
                    className="w-full clip-game-btn border border-white/15 bg-slate-950 px-3 py-2 text-sm text-white"
                  />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block font-mono text-[11px] uppercase text-slate-300 mb-1">
                      Price (PKR)
                    </label>
                    <input
                      type="number"
                      min={10}
                      required
                      value={newDishPrice}
                      onChange={(e) => setNewDishPrice(e.target.value)}
                      className="w-full clip-game-btn border border-white/15 bg-slate-950 px-3 py-2 text-sm text-white"
                    />
                  </div>
                  <div>
                    <label className="block font-mono text-[11px] uppercase text-slate-300 mb-1">
                      Type
                    </label>
                    <select
                      value={newDishDiet}
                      onChange={(e) =>
                        setNewDishDiet(e.target.value as PosMenuItem['dietType'])
                      }
                      className="w-full clip-game-btn border border-white/15 bg-slate-950 px-3 py-2 text-sm text-white"
                    >
                      <option value="Non-Veg">Non-Veg</option>
                      <option value="Veg">Veg</option>
                      <option value="Hot">Hot</option>
                      <option value="Cold">Cold</option>
                      <option value="Special">Special</option>
                    </select>
                  </div>
                </div>
              </div>
            )}

            <button
              type="submit"
              className="game-btn-sheen clip-game-btn w-full bg-cyan-400 py-2.5 font-gaming text-xs font-bold uppercase tracking-wider text-slate-950 hover:bg-cyan-300"
            >
              Save to POS Database
            </button>
          </form>
        </div>
      )}

      {/* PRINTABLE RECEIPT MODAL */}
      {activeReceipt && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4"
          onClick={() => setActiveReceipt(null)}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Order Receipt"
            onClick={(e) => e.stopPropagation()}
            className="glass-panel clip-game-card w-full max-w-md p-6 space-y-4"
          >
            <div className="flex items-center justify-between border-b border-white/10 pb-3">
              <div className="flex items-center gap-2 text-emerald-300">
                <CheckCircle2 className="h-5 w-5" aria-hidden="true" />
                <h3 className="font-gaming text-base font-bold uppercase text-white">
                  Order Receipt
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setActiveReceipt(null)}
                className="text-slate-400 hover:text-white"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            <div className="space-y-1 font-mono text-xs text-slate-300">
              <p className="font-gaming text-sm font-bold text-white uppercase">
                {DEVELOPER_NAME} Restaurant POS
              </p>
              <p>Contact: {DEVELOPER_CONTACT}</p>
              <p>
                Order ID: <strong className="text-cyan-300">{activeReceipt.orderCode}</strong>
              </p>
              <p>
                Customer: {activeReceipt.customerName} ({activeReceipt.customerPhone})
              </p>
              <p>
                Table:{' '}
                {activeReceipt.tableNo
                  ? `Table #${activeReceipt.tableNo}`
                  : 'Takeaway Counter'}{' '}
                · Payment: {activeReceipt.paymentMethod}
              </p>
            </div>

            <div className="border-y border-white/10 py-3 space-y-1.5 font-mono text-xs">
              {activeReceipt.items.map((it, idx) => (
                <div key={`${it.itemId}-${idx}`} className="flex justify-between">
                  <span className="text-slate-200">
                    {it.quantity}x {it.name}
                  </span>
                  <span className="text-white tabular-nums">
                    {formatPosPkr(it.price * it.quantity)}
                  </span>
                </div>
              ))}
            </div>

            <div className="space-y-1 font-mono text-xs">
              <div className="flex justify-between text-slate-400">
                <span>Subtotal</span>
                <span>{formatPosPkr(activeReceipt.subtotal)}</span>
              </div>
              <div className="flex justify-between text-slate-400">
                <span>GST (5.25%)</span>
                <span>{formatPosPkr(activeReceipt.tax)}</span>
              </div>
              <div className="flex justify-between font-gaming text-sm font-bold text-cyan-300 pt-1">
                <span>Grand Total</span>
                <span>{formatPosPkr(activeReceipt.totalWithTax)}</span>
              </div>
            </div>

            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => {
                  playGameSound('click');
                  window.print();
                }}
                className="flex-1 clip-game-btn border border-cyan-400/50 bg-cyan-500/15 py-2 font-gaming text-xs font-bold uppercase text-cyan-200 hover:bg-cyan-500/25 flex items-center justify-center gap-1.5"
              >
                <Printer className="h-4 w-4" aria-hidden="true" />
                <span>Print Receipt</span>
              </button>
              <button
                type="button"
                onClick={() => setActiveReceipt(null)}
                className="clip-game-btn border border-white/15 bg-white/5 px-4 py-2 font-gaming text-xs uppercase text-slate-200 hover:bg-white/10"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Toast Feedback */}
      {toast && (
        <div
          role="status"
          className={`fixed bottom-16 right-4 z-50 glass-dock clip-game-btn border px-4 py-2.5 font-mono text-xs uppercase tracking-wider ${
            toast.tone === 'err'
              ? 'border-rose-400/60 text-rose-200'
              : 'border-cyan-400/60 text-cyan-100'
          }`}
        >
          {toast.text}
        </div>
      )}
    </GamingAppShell>
  );
}
