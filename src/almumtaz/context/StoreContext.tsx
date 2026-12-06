import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { beginServiceLoad, finishServiceLoad } from '@/components/SitePreloader';
import type { BootstrapPayload, Product } from '../types';

export interface CartItem {
  product: Product;
  variantSummary: string;
  quantity: number;
  unitPriceOverride?: number;
}

export type CheckoutStep = 'cart' | 'checkout' | 'emi';

const STORAGE_KEYS = {
  cart: 'almumtaz_cart_v1',
  wishlist: 'almumtaz_wishlist_v1',
  compare: 'almumtaz_compare_v1',
  recent: 'almumtaz_recent_v1',
};

function readStorage<T>(key: string, fallback: T): T {
  if (typeof window === 'undefined') return fallback;
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function writeStorage<T>(key: string, value: T): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // ignore quota or privacy mode errors
  }
}

interface StoreContextValue {
  data: BootstrapPayload | null;
  loading: boolean;
  error: string | null;
  refreshStore: () => Promise<void>;
  cart: CartItem[];
  addToCart: (product: Product, variantSummary?: string, qty?: number, unitPriceOverride?: number) => void;
  addBundleToCart: (products: Product[]) => void;
  buyNow: (product: Product, variantSummary?: string, targetStep?: 'checkout' | 'emi', unitPriceOverride?: number) => void;
  updateCartQty: (productId: string, variantSummary: string, qty: number) => void;
  removeFromCart: (productId: string, variantSummary: string) => void;
  clearCart: () => void;
  cartCount: number;
  cartSubtotal: number;
  wishlist: string[];
  toggleWishlist: (productId: string) => void;
  compareIds: string[];
  toggleCompare: (productId: string) => void;
  clearCompare: () => void;
  recentlyViewedIds: string[];
  recordProductView: (productId: string) => void;
  cartDrawerOpen: boolean;
  setCartDrawerOpen: (open: boolean) => void;
  checkoutStep: CheckoutStep;
  setCheckoutStep: (step: CheckoutStep) => void;
  wishlistDrawerOpen: boolean;
  setWishlistDrawerOpen: (open: boolean) => void;
  compareDrawerOpen: boolean;
  setCompareDrawerOpen: (open: boolean) => void;
  quickViewProduct: Product | null;
  setQuickViewProduct: (product: Product | null) => void;
  toastMessage: string | null;
  showToast: (msg: string) => void;
}

const StoreContext = createContext<StoreContextValue | null>(null);

export const StoreProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [data, setData] = useState<BootstrapPayload | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [cart, setCart] = useState<CartItem[]>(() => readStorage<CartItem[]>(STORAGE_KEYS.cart, []));
  const [wishlist, setWishlist] = useState<string[]>(() => readStorage<string[]>(STORAGE_KEYS.wishlist, []));
  const [compareIds, setCompareIds] = useState<string[]>(() => readStorage<string[]>(STORAGE_KEYS.compare, []));
  const [recentlyViewedIds, setRecentlyViewedIds] = useState<string[]>(() =>
    readStorage<string[]>(STORAGE_KEYS.recent, [])
  );
  const [cartDrawerOpen, setCartDrawerOpen] = useState(false);
  const [checkoutStep, setCheckoutStep] = useState<CheckoutStep>('cart');
  const [wishlistDrawerOpen, setWishlistDrawerOpen] = useState(false);
  const [compareDrawerOpen, setCompareDrawerOpen] = useState(false);
  const [quickViewProduct, setQuickViewProduct] = useState<Product | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  useEffect(() => {
    writeStorage(STORAGE_KEYS.cart, cart);
  }, [cart]);

  useEffect(() => {
    writeStorage(STORAGE_KEYS.wishlist, wishlist);
  }, [wishlist]);

  useEffect(() => {
    writeStorage(STORAGE_KEYS.compare, compareIds);
  }, [compareIds]);

  useEffect(() => {
    writeStorage(STORAGE_KEYS.recent, recentlyViewedIds);
  }, [recentlyViewedIds]);

  const showToast = useCallback((msg: string) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage((curr) => (curr === msg ? null : curr));
    }, 3000);
  }, []);

  const refreshStore = useCallback(async () => {
    try {
      setLoading(true);
      const res = await fetch('/api/almumtaz/bootstrap');
      if (!res.ok) throw new Error('Failed to load storefront data.');
      const json = (await res.json()) as BootstrapPayload;
      setData(json);
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to connect to store server.');
    } finally {
      setLoading(false);
      finishServiceLoad('almumtaz-service');
    }
  }, []);

  useEffect(() => {
    beginServiceLoad('almumtaz-service', 'Loading Store Service...');
    const t = window.setTimeout(() => {
      void refreshStore();
    }, 0);
    return () => {
      window.clearTimeout(t);
      finishServiceLoad('almumtaz-service');
    };
  }, [refreshStore]);

  const addToCart = useCallback(
    (product: Product, variantSummary = '', qty = 1, unitPriceOverride?: number) => {
      setCart((prev) => {
        const idx = prev.findIndex(
          (item) => item.product.id === product.id && item.variantSummary === variantSummary
        );
        if (idx >= 0) {
          const next = [...prev];
          next[idx] = {
            ...next[idx],
            quantity: next[idx].quantity + qty,
            unitPriceOverride: unitPriceOverride ?? next[idx].unitPriceOverride,
          };
          return next;
        }
        return [...prev, { product, variantSummary, quantity: qty, unitPriceOverride }];
      });
      showToast(`Added "${product.title}" to cart`);
    },
    [showToast]
  );

  const addBundleToCart = useCallback(
    (productsToAdd: Product[]) => {
      if (!productsToAdd.length) return;
      setCart((prev) => {
        const next = [...prev];
        for (const prod of productsToAdd) {
          const defaultVar = prod.variants[0]
            ? `${prod.variants[0].label}: ${prod.variants[0].options[0]}`
            : '';
          const idx = next.findIndex(
            (item) => item.product.id === prod.id && item.variantSummary === defaultVar
          );
          if (idx >= 0) {
            next[idx] = { ...next[idx], quantity: next[idx].quantity + 1 };
          } else {
            next.push({ product: prod, variantSummary: defaultVar, quantity: 1 });
          }
        }
        return next;
      });
      showToast(`Added ${productsToAdd.length}-appliance package to cart`);
      setCheckoutStep('cart');
      setCartDrawerOpen(true);
    },
    [showToast]
  );

  const buyNow = useCallback(
    (
      product: Product,
      variantSummary = '',
      targetStep: 'checkout' | 'emi' = 'checkout',
      unitPriceOverride?: number
    ) => {
      setCart((prev) => {
        const exists = prev.some(
          (item) => item.product.id === product.id && item.variantSummary === variantSummary
        );
        if (exists) return prev;
        return [...prev, { product, variantSummary, quantity: 1, unitPriceOverride }];
      });
      setCheckoutStep(targetStep);
      setCartDrawerOpen(true);
    },
    []
  );

  const updateCartQty = useCallback((productId: string, variantSummary: string, qty: number) => {
    if (qty <= 0) {
      setCart((prev) =>
        prev.filter((i) => !(i.product.id === productId && i.variantSummary === variantSummary))
      );
      return;
    }
    setCart((prev) =>
      prev.map((i) =>
        i.product.id === productId && i.variantSummary === variantSummary ? { ...i, quantity: qty } : i
      )
    );
  }, []);

  const removeFromCart = useCallback((productId: string, variantSummary: string) => {
    setCart((prev) =>
      prev.filter((i) => !(i.product.id === productId && i.variantSummary === variantSummary))
    );
  }, []);

  const clearCart = useCallback(() => setCart([]), []);

  const toggleWishlist = useCallback(
    (productId: string) => {
      setWishlist((prev) => {
        const exists = prev.includes(productId);
        showToast(exists ? 'Removed from Wishlist' : 'Saved to Wishlist');
        return exists ? prev.filter((id) => id !== productId) : [...prev, productId];
      });
    },
    [showToast]
  );

  const toggleCompare = useCallback(
    (productId: string) => {
      setCompareIds((prev) => {
        if (prev.includes(productId)) {
          showToast('Removed from Compare');
          return prev.filter((id) => id !== productId);
        }
        if (prev.length >= 4) {
          showToast('You can compare up to 4 appliances side by side.');
          return prev;
        }
        showToast('Added to Comparison Drawer');
        return [...prev, productId];
      });
    },
    [showToast]
  );

  const clearCompare = useCallback(() => setCompareIds([]), []);

  const recordProductView = useCallback((productId: string) => {
    setRecentlyViewedIds((prev) => {
      const next = [productId, ...prev.filter((id) => id !== productId)].slice(0, 8);
      return next;
    });
  }, []);

  const cartCount = cart.reduce((sum, item) => sum + item.quantity, 0);
  const cartSubtotal = cart.reduce(
    (sum, item) => sum + (item.unitPriceOverride ?? item.product.salePrice) * item.quantity,
    0
  );

  return (
    <StoreContext.Provider
      value={{
        data,
        loading,
        error,
        refreshStore,
        cart,
        addToCart,
        addBundleToCart,
        buyNow,
        updateCartQty,
        removeFromCart,
        clearCart,
        cartCount,
        cartSubtotal,
        wishlist,
        toggleWishlist,
        compareIds,
        toggleCompare,
        clearCompare,
        recentlyViewedIds,
        recordProductView,
        cartDrawerOpen,
        setCartDrawerOpen,
        checkoutStep,
        setCheckoutStep,
        wishlistDrawerOpen,
        setWishlistDrawerOpen,
        compareDrawerOpen,
        setCompareDrawerOpen,
        quickViewProduct,
        setQuickViewProduct,
        toastMessage,
        showToast,
      }}
    >
      {children}
    </StoreContext.Provider>
  );
};

export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error('useStore must be used inside StoreProvider');
  return ctx;
}
