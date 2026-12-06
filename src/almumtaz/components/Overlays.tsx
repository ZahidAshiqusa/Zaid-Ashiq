import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  CalendarClock,
  CheckCircle2,
  GitCompareArrows,
  Heart,
  Minus,
  Plus,
  ShoppingBag,
  Trash2,
  X,
  Zap,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { formatPkr } from '../utils/format';
import { ProductArtwork } from './ProductArtwork';
import { ManufacturerBrandLogo } from './ManufacturerBrandLogo';
import { OtpVerificationModal } from './OtpVerificationModal';
import { extractVariantCornerTag, resolveVariantImage } from '../utils/variantCorner';
import { resolveVariantPrice } from '../utils/applianceAdvisor';

const PAKISTAN_CITIES = [
  'Lahore',
  'Okara',
  'Sahiwal',
  'Vehari',
  'Burewala',
  'Faisalabad',
  'Sheikhupura',
  'Kasur',
  'Toba Tek Singh',
  'Other',
];

const EMI_DURATIONS = [3, 6, 9, 12, 18];

export const Overlays: React.FC = () => {
  const {
    data,
    cart,
    cartSubtotal,
    updateCartQty,
    removeFromCart,
    clearCart,
    wishlist,
    toggleWishlist,
    compareIds,
    toggleCompare,
    clearCompare,
    addToCart,
    buyNow,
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
  } = useStore();

  const navigate = useNavigate();

  // COD Checkout State
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [city, setCity] = useState('Lahore');
  const [address, setAddress] = useState('');
  const [paymentMethod, setPaymentMethod] = useState('Cash on Delivery (COD)');
  const [quickViewVariants, setQuickViewVariants] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);
  const [checkoutError, setCheckoutError] = useState<string | null>(null);
  const [couponInput, setCouponInput] = useState('');
  const [couponLoading, setCouponLoading] = useState(false);
  const [couponError, setCouponError] = useState<string | null>(null);
  const [appliedCoupon, setAppliedCoupon] = useState<{
    code: string;
    title: string;
    discountAmount: number;
  } | null>(null);

  // Request on EMI Checkout State (no EMI calculator)
  const minDown = Math.max(25, data?.settings.minDownPaymentPercent || 25);
  const branches = data?.branches || [];
  const [emiProductId, setEmiProductId] = useState('');
  const [emiDownPercent, setEmiDownPercent] = useState(minDown);
  const [emiDuration, setEmiDuration] = useState(6);
  const [emiFatherName, setEmiFatherName] = useState('');
  const [emiCnic, setEmiCnic] = useState('');
  const [emiResidenceType, setEmiResidenceType] = useState('Owned');
  const [emiOccupation, setEmiOccupation] = useState('Salaried');
  const [emiMonthlyIncome, setEmiMonthlyIncome] = useState('');
  const [emiNearestBranch, setEmiNearestBranch] = useState('');
  const [emiGuarantorName, setEmiGuarantorName] = useState('');
  const [emiGuarantorPhone, setEmiGuarantorPhone] = useState('');
  const [emiSubmitting, setEmiSubmitting] = useState(false);
  const [emiError, setEmiError] = useState<string | null>(null);

  const [otpState, setOtpState] = useState<{
    open: boolean;
    referenceId: string;
    customerPhone: string;
    type: 'ORDER' | 'INSTALLMENT';
    whatsappDispatched: boolean;
    previewOtpCode?: string;
  }>({
    open: false,
    referenceId: '',
    customerPhone: '',
    type: 'ORDER',
    whatsappDispatched: false,
  });

  useEffect(() => {
    if (cart.length > 0 && !cart.some((c) => c.product.id === emiProductId)) {
      const t = window.setTimeout(() => setEmiProductId(cart[0].product.id), 0);
      return () => window.clearTimeout(t);
    }
  }, [cart, emiProductId]);

  useEffect(() => {
    if (branches.length > 0 && !emiNearestBranch) {
      const t = window.setTimeout(() => setEmiNearestBranch(branches[0].branchName), 0);
      return () => window.clearTimeout(t);
    }
  }, [branches, emiNearestBranch]);

  useEffect(() => {
    if (emiDownPercent < minDown) {
      const t = window.setTimeout(() => setEmiDownPercent(minDown), 0);
      return () => window.clearTimeout(t);
    }
  }, [minDown, emiDownPercent]);

  useEffect(() => {
    const t = window.setTimeout(() => setQuickViewVariants({}), 0);
    return () => window.clearTimeout(t);
  }, [quickViewProduct?.id]);

  useEffect(() => {
    if (!quickViewProduct && !cartDrawerOpen && !wishlistDrawerOpen && !compareDrawerOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key !== 'Escape' || otpState.open) return;
      if (quickViewProduct) {
        setQuickViewProduct(null);
      } else if (compareDrawerOpen) {
        setCompareDrawerOpen(false);
      } else if (wishlistDrawerOpen) {
        setWishlistDrawerOpen(false);
      } else if (cartDrawerOpen) {
        setCartDrawerOpen(false);
        setCheckoutStep('cart');
        setCheckoutError(null);
        setEmiError(null);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [
    quickViewProduct,
    cartDrawerOpen,
    wishlistDrawerOpen,
    compareDrawerOpen,
    otpState.open,
    setQuickViewProduct,
    setCompareDrawerOpen,
    setWishlistDrawerOpen,
    setCartDrawerOpen,
    setCheckoutStep,
  ]);

  const products = data?.products || [];
  const featuredCoupons = data?.featuredCoupons || [];
  const wishlistProducts = products.filter((p) => wishlist.includes(p.id));
  const compareProducts = products.filter((p) => compareIds.includes(p.id));
  const discountAmount = appliedCoupon ? Math.min(appliedCoupon.discountAmount, cartSubtotal) : 0;
  const finalPayable = Math.max(0, cartSubtotal - discountAmount);

  const selectedEmiCartItem = cart.find((c) => c.product.id === emiProductId) || cart[0];
  const selectedEmiProduct = selectedEmiCartItem?.product;
  const downPaymentPresets = Array.from(new Set([minDown, 35, 50, 65, 80])).filter(
    (pct) => pct >= minDown && pct <= 80
  );
  const selectedDownAmount = selectedEmiProduct
    ? Math.round((selectedEmiProduct.salePrice * emiDownPercent) / 100)
    : 0;

  const closeCartDrawer = () => {
    setCartDrawerOpen(false);
    setCheckoutStep('cart');
    setCheckoutError(null);
    setEmiError(null);
  };

  const handleApplyCoupon = async (overrideCode?: string) => {
    const codeToTry = (overrideCode ?? couponInput).trim().toUpperCase();
    if (!codeToTry) {
      setCouponError('Enter a coupon code.');
      return;
    }
    setCouponError(null);
    try {
      setCouponLoading(true);
      const res = await fetch('/api/almumtaz/coupons/validate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ code: codeToTry, subtotal: cartSubtotal }),
      });
      const json = await res.json();
      if (!res.ok || !json.valid) {
        setAppliedCoupon(null);
        setCouponError(json.message || 'Invalid or expired coupon.');
        return;
      }
      setCouponInput(json.coupon.code);
      setAppliedCoupon({
        code: json.coupon.code,
        title: json.coupon.title,
        discountAmount: json.discountAmount,
      });
    } catch {
      setCouponError('Could not validate coupon right now.');
    } finally {
      setCouponLoading(false);
    }
  };

  const handlePlaceOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    setCheckoutError(null);
    try {
      setSubmitting(true);
      const res = await fetch('/api/almumtaz/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          customerName,
          customerPhone,
          city,
          address,
          paymentMethod,
          couponCode: appliedCoupon?.code || '',
          items: cart.map((c) => ({
            productId: c.product.id,
            sku: c.product.sku,
            title: c.product.title,
            brand: c.product.brand,
            category: c.product.category,
            variantSummary: c.variantSummary,
            unitPrice: c.unitPriceOverride ?? c.product.salePrice,
            quantity: c.quantity,
          })),
        }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || 'Could not place order.');

      setCartDrawerOpen(false);
      setCheckoutStep('cart');
      setAppliedCoupon(null);
      setCouponInput('');
      setOtpState({
        open: true,
        referenceId: json.orderId,
        customerPhone: json.customerPhone,
        type: 'ORDER',
        whatsappDispatched: Boolean(json.whatsappDispatched),
        previewOtpCode: json.previewOtpCode,
      });
    } catch (err) {
      setCheckoutError(err instanceof Error ? err.message : 'Order failed.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleSubmitEmiRequest = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedEmiProduct) return;
    setEmiError(null);
    try {
      setEmiSubmitting(true);
      const res = await fetch('/api/almumtaz/installments/apply', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          productId: selectedEmiProduct.id,
          downPaymentPercent: emiDownPercent,
          tenureMonths: emiDuration,
          applicantName: customerName,
          fatherName: emiFatherName,
          cnic: emiCnic,
          customerPhone,
          city,
          address,
          residenceType: emiResidenceType,
          occupation: emiOccupation,
          monthlyIncome: Number(emiMonthlyIncome) || 0,
          nearestBranch: emiNearestBranch || branches[0]?.branchName || 'Head Office DHA Phase 6',
          guarantorName: emiGuarantorName,
          guarantorPhone: emiGuarantorPhone,
        }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || 'Could not submit EMI request.');

      setCartDrawerOpen(false);
      setCheckoutStep('cart');
      setOtpState({
        open: true,
        referenceId: json.installmentId,
        customerPhone: json.customerPhone,
        type: 'INSTALLMENT',
        whatsappDispatched: Boolean(json.whatsappDispatched),
        previewOtpCode: json.previewOtpCode,
      });
    } catch (err) {
      setEmiError(err instanceof Error ? err.message : 'EMI request failed.');
    } finally {
      setEmiSubmitting(false);
    }
  };

  return (
    <>
      {/* Global Toast */}
      {toastMessage && (
        <div className="fixed bottom-20 right-5 z-50 bg-[#0F172A] text-white px-4 py-2.5 rounded-lg shadow-xl text-sm font-medium flex items-center gap-2 border border-slate-700">
          <CheckCircle2 className="w-4 h-4 text-[#4ADE80]" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Slide-out Shopping Cart, COD Checkout & Request on EMI Drawer */}
      {cartDrawerOpen && (
        <div className="fixed inset-0 z-50 flex justify-end">
          <div className="fixed inset-0 bg-slate-950/60" onClick={closeCartDrawer} />
          <div className="relative w-full max-w-md bg-white h-full shadow-2xl flex flex-col z-10">
            <div className="px-5 py-4 bg-[#0F172A] text-white flex items-center justify-between gap-2 shrink-0">
              <div className="flex items-center gap-2.5 min-w-0">
                {checkoutStep === 'emi' ? (
                  <CalendarClock className="w-5 h-5 text-[#60A5FA] shrink-0" />
                ) : (
                  <ShoppingBag className="w-5 h-5 text-[#D32F2F] shrink-0" />
                )}
                <h2 className="font-display font-bold text-base truncate">
                  {checkoutStep === 'cart'
                    ? 'Shopping Cart'
                    : checkoutStep === 'checkout'
                    ? 'Checkout'
                    : 'Request on EMI'}
                </h2>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                {cart.length > 0 && checkoutStep !== 'emi' && (
                  <button
                    type="button"
                    onClick={() => setCheckoutStep('emi')}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#2F55FF] hover:bg-[#1E40AF] text-white text-xs font-bold shadow-xs transition-colors"
                  >
                    <CalendarClock className="w-3.5 h-3.5" />
                    <span>Request on EMI</span>
                  </button>
                )}
                {cart.length > 0 && checkoutStep === 'emi' && (
                  <button
                    type="button"
                    onClick={() => setCheckoutStep('checkout')}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/15 hover:bg-white/25 text-white text-xs font-semibold transition-colors"
                  >
                    <span>Cash / COD</span>
                  </button>
                )}
                <button
                  type="button"
                  onClick={closeCartDrawer}
                  aria-label="Close cart drawer"
                  className="p-1.5 rounded-lg hover:bg-slate-800"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            {/* Always-Visible Pinned Checkout Mode Bar on Top */}
            {cart.length > 0 && checkoutStep !== 'cart' && (
              <div className="px-5 py-3 bg-white border-b border-slate-200 space-y-2.5 shrink-0">
                <div className="flex items-center justify-between">
                  <button
                    type="button"
                    onClick={() => setCheckoutStep('cart')}
                    className="text-xs font-semibold text-[#2563EB] hover:underline"
                  >
                    Back to Cart Items ({cart.length})
                  </button>
                  <span className="font-mono text-xs font-bold text-slate-700 tabular-nums">
                    {formatPkr(cartSubtotal)}
                  </span>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setCheckoutStep('checkout')}
                    className={`py-2.5 px-3 rounded-xl text-xs font-bold border transition-colors ${
                      checkoutStep === 'checkout'
                        ? 'bg-[#0F172A] text-white border-[#0F172A] shadow-xs'
                        : 'bg-white text-slate-700 border-slate-200 hover:border-slate-400'
                    }`}
                  >
                    Cash / COD
                  </button>
                  <button
                    type="button"
                    onClick={() => setCheckoutStep('emi')}
                    className={`py-2.5 px-3 rounded-xl text-xs font-bold border flex items-center justify-center gap-1.5 transition-colors ${
                      checkoutStep === 'emi'
                        ? 'bg-[#2F55FF] text-white border-[#2F55FF] shadow-xs'
                        : 'bg-[#EEF2FF] text-[#2F55FF] border-[#2F55FF]/40 hover:bg-[#2F55FF] hover:text-white'
                    }`}
                  >
                    <CalendarClock className="w-3.5 h-3.5" />
                    <span>Request on EMI</span>
                  </button>
                </div>
              </div>
            )}

            {cart.length === 0 ? (
              <div className="flex-1 flex flex-col items-center justify-center p-8 text-center space-y-3">
                <ShoppingBag className="w-12 h-12 text-slate-300" />
                <p className="font-display font-semibold text-slate-800">Your cart is currently empty</p>
                <p className="text-sm text-slate-500">
                  Add Air Conditioners, Refrigerators, QLED TVs, or Electric Scooters to check out or request on EMI with WhatsApp OTP verification.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    closeCartDrawer();
                    navigate('/shop');
                  }}
                  className="mt-2 px-5 py-2.5 rounded-lg bg-[#D32F2F] text-white text-sm font-semibold"
                >
                  Browse Appliances
                </button>
              </div>
            ) : checkoutStep === 'cart' ? (
              <>
                <div className="flex-1 overflow-y-auto p-5 divide-y divide-slate-100">
                  {cart.map((item) => (
                    <div key={`${item.product.id}-${item.variantSummary}`} className="py-3.5 flex gap-3.5">
                      <div className="w-16 h-16 rounded-lg overflow-hidden border border-slate-200 shrink-0">
                        <ProductArtwork
                          category={item.product.category}
                          brand={item.product.brand}
                          title={item.product.title}
                          imageUrl={item.product.images[0]}
                        />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="text-sm font-semibold text-slate-900 line-clamp-2">{item.product.title}</div>
                        {item.variantSummary && (
                          <div className="text-xs text-slate-500 mt-0.5">{item.variantSummary}</div>
                        )}
                        <div className="mt-2 flex items-center justify-between">
                          <span className="font-mono font-bold text-sm text-[#D32F2F] tabular-nums">
                            {formatPkr((item.unitPriceOverride ?? item.product.salePrice) * item.quantity)}
                          </span>
                          <div className="flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => updateCartQty(item.product.id, item.variantSummary, item.quantity - 1)}
                              aria-label="Decrease quantity"
                              className="w-7 h-7 rounded border border-slate-200 flex items-center justify-center hover:bg-slate-100"
                            >
                              <Minus className="w-3.5 h-3.5" />
                            </button>
                            <span className="w-6 text-center text-xs font-mono font-semibold tabular-nums">
                              {item.quantity}
                            </span>
                            <button
                              type="button"
                              onClick={() => updateCartQty(item.product.id, item.variantSummary, item.quantity + 1)}
                              aria-label="Increase quantity"
                              className="w-7 h-7 rounded border border-slate-200 flex items-center justify-center hover:bg-slate-100"
                            >
                              <Plus className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => removeFromCart(item.product.id, item.variantSummary)}
                              aria-label="Remove item"
                              className="ml-1 p-1.5 text-slate-400 hover:text-[#D32F2F]"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
                <div className="p-5 bg-slate-50 border-t border-slate-200 space-y-2.5">
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-slate-600">Subtotal</span>
                    <span className="font-mono font-bold text-lg text-slate-900 tabular-nums">
                      {formatPkr(cartSubtotal)}
                    </span>
                  </div>
                  <p className="text-xs text-slate-500">
                    Confirm instantly via 4-Digit WhatsApp OTP or request flexible monthly installments.
                  </p>
                  <button
                    type="button"
                    onClick={() => setCheckoutStep('checkout')}
                    className="w-full py-3 rounded-xl bg-[#D32F2F] hover:bg-[#B91C1C] text-white font-semibold text-sm transition-colors"
                  >
                    Proceed to Checkout
                  </button>
                  <button
                    type="button"
                    onClick={() => setCheckoutStep('emi')}
                    className="w-full py-2.5 rounded-xl bg-[#EEF2FF] hover:bg-[#2F55FF] text-[#2F55FF] hover:text-white border border-[#2F55FF]/20 font-semibold text-sm flex items-center justify-center gap-2 transition-colors"
                  >
                    <CalendarClock className="w-4 h-4" />
                    <span>Request on EMI</span>
                  </button>
                </div>
              </>
            ) : checkoutStep === 'checkout' ? (
              <form onSubmit={handlePlaceOrder} className="flex-1 flex flex-col overflow-y-auto">
                <div className="p-5 space-y-4 flex-1">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">Full Name *</label>
                    <input
                      type="text"
                      required
                      value={customerName}
                      onChange={(e) => setCustomerName(e.target.value)}
                      placeholder="Muhammad Usman"
                      className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm focus:border-[#2563EB] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      WhatsApp / Mobile Number (for 4-Digit OTP) *
                    </label>
                    <input
                      type="tel"
                      required
                      value={customerPhone}
                      onChange={(e) => setCustomerPhone(e.target.value)}
                      placeholder="0300-1234567"
                      className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm font-mono focus:border-[#2563EB] focus:outline-none"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">City *</label>
                      <select
                        value={city}
                        onChange={(e) => setCity(e.target.value)}
                        className="w-full px-3 py-2.5 rounded-lg border border-slate-300 text-sm focus:border-[#2563EB] focus:outline-none bg-white"
                      >
                        {PAKISTAN_CITIES.map((c) => (
                          <option key={c} value={c}>
                            {c}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">Payment Method</label>
                      <select
                        value={paymentMethod}
                        onChange={(e) => setPaymentMethod(e.target.value)}
                        className="w-full px-3 py-2.5 rounded-lg border border-slate-300 text-sm focus:border-[#2563EB] focus:outline-none bg-white"
                      >
                        <option>Cash on Delivery (COD)</option>
                        <option>Bank Transfer / IBFT</option>
                        <option>Showroom Pickup</option>
                      </select>
                    </div>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">Complete Delivery Address *</label>
                    <textarea
                      required
                      rows={3}
                      value={address}
                      onChange={(e) => setAddress(e.target.value)}
                      placeholder="House #, Street, Sector / Mohalla, Landmark"
                      className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm focus:border-[#2563EB] focus:outline-none"
                    />
                  </div>

                  {/* Promo Coupon Code Box */}
                  <div className="pt-2 border-t border-slate-100 space-y-2">
                    <label className="block text-xs font-semibold text-slate-700">
                      Have a Promo / Coupon Code?
                    </label>
                    <div className="flex gap-2">
                      <input
                        type="text"
                        value={couponInput}
                        onChange={(e) => setCouponInput(e.target.value.toUpperCase())}
                        placeholder="Enter code (e.g. MUMTAZ10)"
                        className="flex-1 px-3 py-2 rounded-lg border border-slate-300 text-xs font-mono uppercase focus:border-[#2F55FF] focus:outline-none"
                      />
                      {appliedCoupon ? (
                        <button
                          type="button"
                          onClick={() => {
                            setAppliedCoupon(null);
                            setCouponInput('');
                            setCouponError(null);
                          }}
                          className="px-3 py-2 rounded-lg border border-slate-300 text-xs font-semibold text-slate-700 hover:bg-slate-100"
                        >
                          Remove
                        </button>
                      ) : (
                        <button
                          type="button"
                          disabled={couponLoading}
                          onClick={() => void handleApplyCoupon()}
                          className="px-4 py-2 rounded-lg bg-[#2F55FF] hover:bg-[#1E40AF] text-white text-xs font-semibold disabled:opacity-60"
                        >
                          {couponLoading ? '...' : 'Apply'}
                        </button>
                      )}
                    </div>
                    {featuredCoupons.length > 0 && !appliedCoupon && (
                      <div className="flex flex-wrap gap-1.5">
                        {featuredCoupons.map((fc) => (
                          <button
                            key={fc.code}
                            type="button"
                            onClick={() => void handleApplyCoupon(fc.code)}
                            className="px-2.5 py-1 rounded-full bg-[#EEF2FF] hover:bg-[#2F55FF] text-[#2F55FF] hover:text-white text-[11px] font-mono font-bold transition-colors"
                          >
                            Tap to apply: {fc.code} (
                            {fc.discountType === 'PERCENT' ? `${fc.discountValue}%` : formatPkr(fc.discountValue)} OFF)
                          </button>
                        ))}
                      </div>
                    )}
                    {appliedCoupon && (
                      <div className="text-xs font-semibold text-emerald-700 bg-emerald-50 border border-emerald-200 rounded-lg px-3 py-2">
                        Applied {appliedCoupon.code}: Saved {formatPkr(discountAmount)}!
                      </div>
                    )}
                    {couponError && (
                      <div className="text-xs font-medium text-rose-600">{couponError}</div>
                    )}
                  </div>

                  {checkoutError && (
                    <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-xs font-medium text-[#D32F2F]">
                      {checkoutError}
                    </div>
                  )}
                </div>

                <div className="p-5 bg-slate-50 border-t border-slate-200 space-y-2.5">
                  {discountAmount > 0 && (
                    <>
                      <div className="flex items-center justify-between text-xs text-slate-500">
                        <span>Cart Subtotal</span>
                        <span className="font-mono tabular-nums">{formatPkr(cartSubtotal)}</span>
                      </div>
                      <div className="flex items-center justify-between text-xs font-semibold text-emerald-600">
                        <span>Coupon Discount ({appliedCoupon?.code})</span>
                        <span className="font-mono tabular-nums">- {formatPkr(discountAmount)}</span>
                      </div>
                    </>
                  )}
                  <div className="flex items-center justify-between text-sm pt-1">
                    <span className="text-slate-700 font-semibold">Total Payable</span>
                    <span className="font-mono font-extrabold text-lg text-[#2F55FF] tabular-nums">
                      {formatPkr(finalPayable)}
                    </span>
                  </div>
                  <button
                    type="submit"
                    disabled={submitting}
                    className="w-full py-3 rounded-xl bg-[#16A34A] hover:bg-[#15803D] disabled:opacity-60 text-white font-semibold text-sm transition-colors"
                  >
                    {submitting ? 'Sending WhatsApp OTP...' : 'Place Order & Get 4-Digit WhatsApp OTP'}
                  </button>
                </div>
              </form>
            ) : (
              <form onSubmit={handleSubmitEmiRequest} className="flex-1 flex flex-col overflow-y-auto">
                <div className="p-5 space-y-4 flex-1">

                  {/* Selected Appliance Summary */}
                  {selectedEmiProduct && (
                    <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
                      {cart.length > 1 ? (
                        <div>
                          <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                            Select Item for EMI Request
                          </label>
                          <select
                            value={selectedEmiProduct.id}
                            onChange={(e) => setEmiProductId(e.target.value)}
                            className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs font-medium bg-white focus:border-[#2F55FF] focus:outline-none"
                          >
                            {cart.map((c) => (
                              <option key={`${c.product.id}-${c.variantSummary}`} value={c.product.id}>
                                {c.product.title} — {formatPkr(c.product.salePrice)}
                              </option>
                            ))}
                          </select>
                        </div>
                      ) : (
                        <div className="flex items-center justify-between gap-3">
                          <div className="min-w-0">
                            <div className="text-xs font-bold text-slate-900 line-clamp-1">
                              {selectedEmiProduct.title}
                            </div>
                            <div className="text-[11px] text-slate-500">{selectedEmiProduct.brand}</div>
                          </div>
                          <span className="font-mono font-bold text-xs text-slate-900 shrink-0 tabular-nums">
                            {formatPkr(selectedEmiProduct.salePrice)}
                          </span>
                        </div>
                      )}
                    </div>
                  )}

                  {/* Down Payment Selector (Minimum to Max) */}
                  <div className="p-3.5 rounded-xl bg-[#F8FAFF] border border-[#2F55FF]/20 space-y-3">
                    <div className="flex items-center justify-between text-xs font-semibold">
                      <span className="text-slate-700">Down Payment ({minDown}% – 80%)</span>
                      <span className="font-mono font-bold text-[#2F55FF] tabular-nums">
                        {emiDownPercent}% ({formatPkr(selectedDownAmount)})
                      </span>
                    </div>
                    <input
                      type="range"
                      min={minDown}
                      max={80}
                      step={5}
                      value={emiDownPercent}
                      onChange={(e) => setEmiDownPercent(Number(e.target.value))}
                      className="w-full accent-[#2F55FF]"
                    />
                    <div className="flex items-center justify-between text-[10px] font-medium text-slate-400">
                      <span>Min {minDown}%</span>
                      <span>Max 80%</span>
                    </div>
                    <div className="grid grid-cols-5 gap-1.5">
                      {downPaymentPresets.map((pct) => (
                        <button
                          key={pct}
                          type="button"
                          onClick={() => setEmiDownPercent(pct)}
                          className={`py-1.5 rounded-lg text-[11px] font-bold transition-colors ${
                            emiDownPercent === pct
                              ? 'bg-[#2F55FF] text-white'
                              : 'bg-white text-slate-700 border border-slate-200 hover:border-[#2F55FF]'
                          }`}
                        >
                          {pct}%
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Duration Selector */}
                  <div className="space-y-1.5">
                    <label className="block text-xs font-semibold text-slate-700">
                      Select Duration *
                    </label>
                    <div className="grid grid-cols-5 gap-1.5">
                      {EMI_DURATIONS.map((months) => (
                        <button
                          key={months}
                          type="button"
                          onClick={() => setEmiDuration(months)}
                          className={`py-2 rounded-lg text-xs font-bold transition-colors ${
                            emiDuration === months
                              ? 'bg-[#2F55FF] text-white'
                              : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                          }`}
                        >
                          {months}m
                        </button>
                      ))}
                    </div>
                    <p className="text-[11px] text-slate-500">
                      Selected: <strong className="text-slate-800">{emiDuration} Months</strong> · Our branch team will confirm your final installment details on WhatsApp.
                    </p>
                  </div>

                  {/* Applicant & Guarantor Details */}
                  <div className="space-y-3 pt-2 border-t border-slate-100">
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">Full Name (as on CNIC) *</label>
                      <input
                        type="text"
                        required
                        value={customerName}
                        onChange={(e) => setCustomerName(e.target.value)}
                        placeholder="Muhammad Ali Raza"
                        className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm focus:border-[#2F55FF] focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">Father / Husband Name *</label>
                      <input
                        type="text"
                        required
                        value={emiFatherName}
                        onChange={(e) => setEmiFatherName(e.target.value)}
                        placeholder="Muhammad Ashraf"
                        className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm focus:border-[#2F55FF] focus:outline-none"
                      />
                    </div>
                    <div className="grid grid-cols-2 gap-2.5">
                      <div>
                        <label className="block text-xs font-semibold text-slate-700 mb-1">CNIC Number *</label>
                        <input
                          type="text"
                          required
                          value={emiCnic}
                          onChange={(e) => setEmiCnic(e.target.value)}
                          placeholder="35202-1234567-1"
                          className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs font-mono focus:border-[#2F55FF] focus:outline-none"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-slate-700 mb-1">WhatsApp Number *</label>
                        <input
                          type="tel"
                          required
                          value={customerPhone}
                          onChange={(e) => setCustomerPhone(e.target.value)}
                          placeholder="0300-1234567"
                          className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs font-mono focus:border-[#2F55FF] focus:outline-none"
                        />
                      </div>
                    </div>
                    <div className="grid grid-cols-2 gap-2.5">
                      <div>
                        <label className="block text-xs font-semibold text-slate-700 mb-1">City *</label>
                        <select
                          value={city}
                          onChange={(e) => setCity(e.target.value)}
                          className="w-full px-2.5 py-2 rounded-lg border border-slate-300 text-xs bg-white focus:border-[#2F55FF] focus:outline-none"
                        >
                          {PAKISTAN_CITIES.map((c) => (
                            <option key={c} value={c}>
                              {c}
                            </option>
                          ))}
                        </select>
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-slate-700 mb-1">Nearest Branch *</label>
                        <select
                          value={emiNearestBranch}
                          onChange={(e) => setEmiNearestBranch(e.target.value)}
                          className="w-full px-2.5 py-2 rounded-lg border border-slate-300 text-xs bg-white focus:border-[#2F55FF] focus:outline-none"
                        >
                          {branches.map((b) => (
                            <option key={b.id} value={b.branchName}>
                              {b.branchName} ({b.city})
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">Complete Residential Address *</label>
                      <textarea
                        required
                        rows={2}
                        value={address}
                        onChange={(e) => setAddress(e.target.value)}
                        placeholder="House #, Street, Sector / Mohalla, Landmark"
                        className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm focus:border-[#2F55FF] focus:outline-none"
                      />
                    </div>
                    <div className="grid grid-cols-3 gap-2">
                      <div>
                        <label className="block text-[11px] font-semibold text-slate-700 mb-1">Residence</label>
                        <select
                          value={emiResidenceType}
                          onChange={(e) => setEmiResidenceType(e.target.value)}
                          className="w-full px-2 py-2 rounded-lg border border-slate-300 text-xs bg-white"
                        >
                          <option>Owned</option>
                          <option>Rented</option>
                        </select>
                      </div>
                      <div>
                        <label className="block text-[11px] font-semibold text-slate-700 mb-1">Occupation</label>
                        <select
                          value={emiOccupation}
                          onChange={(e) => setEmiOccupation(e.target.value)}
                          className="w-full px-2 py-2 rounded-lg border border-slate-300 text-xs bg-white"
                        >
                          <option>Salaried</option>
                          <option>Self-Employed</option>
                          <option>Business</option>
                        </select>
                      </div>
                      <div>
                        <label className="block text-[11px] font-semibold text-slate-700 mb-1">Income (PKR) *</label>
                        <input
                          type="number"
                          required
                          min={15000}
                          value={emiMonthlyIncome}
                          onChange={(e) => setEmiMonthlyIncome(e.target.value)}
                          placeholder="80000"
                          className="w-full px-2 py-2 rounded-lg border border-slate-300 text-xs font-mono"
                        />
                      </div>
                    </div>
                    <div className="grid grid-cols-2 gap-2.5 pt-2 border-t border-slate-100">
                      <div>
                        <label className="block text-xs font-semibold text-slate-700 mb-1">Guarantor Name *</label>
                        <input
                          type="text"
                          required
                          value={emiGuarantorName}
                          onChange={(e) => setEmiGuarantorName(e.target.value)}
                          placeholder="Guarantor Name"
                          className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs focus:border-[#2F55FF] focus:outline-none"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-slate-700 mb-1">Guarantor Phone *</label>
                        <input
                          type="tel"
                          required
                          value={emiGuarantorPhone}
                          onChange={(e) => setEmiGuarantorPhone(e.target.value)}
                          placeholder="0301-7654321"
                          className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs font-mono focus:border-[#2F55FF] focus:outline-none"
                        />
                      </div>
                    </div>
                  </div>

                  {emiError && (
                    <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-xs font-medium text-[#D32F2F]">
                      {emiError}
                    </div>
                  )}
                </div>

                <div className="p-5 bg-slate-50 border-t border-slate-200 space-y-2.5">
                  <div className="flex items-center justify-between text-xs text-slate-600">
                    <span>Selected Down Payment ({emiDownPercent}%)</span>
                    <span className="font-mono font-bold text-slate-900 tabular-nums">
                      {formatPkr(selectedDownAmount)}
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-xs text-slate-600">
                    <span>Requested Duration</span>
                    <span className="font-semibold text-[#2F55FF]">{emiDuration} Months</span>
                  </div>
                  <button
                    type="submit"
                    disabled={emiSubmitting || !selectedEmiProduct}
                    className="w-full py-3 rounded-xl bg-[#2F55FF] hover:bg-[#1E40AF] disabled:opacity-60 text-white font-semibold text-sm transition-colors"
                  >
                    {emiSubmitting ? 'Submitting EMI Request...' : 'Submit EMI Request & Verify via WhatsApp'}
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}

      {/* Wishlist Drawer */}
      {wishlistDrawerOpen && (
        <div className="fixed inset-0 z-50 flex justify-end">
          <div className="fixed inset-0 bg-slate-950/60" onClick={() => setWishlistDrawerOpen(false)} />
          <div className="relative w-full max-w-md bg-white h-full shadow-2xl flex flex-col z-10">
            <div className="px-5 py-4 bg-[#0F172A] text-white flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Heart className="w-5 h-5 text-[#D32F2F]" />
                <h2 className="font-display font-bold text-base">Saved Wishlist ({wishlistProducts.length})</h2>
              </div>
              <button type="button" onClick={() => setWishlistDrawerOpen(false)} className="p-1.5 rounded-lg hover:bg-slate-800">
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto p-5 divide-y divide-slate-100">
              {wishlistProducts.length === 0 ? (
                <p className="text-sm text-slate-500 text-center py-12">No saved items in your wishlist yet.</p>
              ) : (
                wishlistProducts.map((p) => (
                  <div key={p.id} className="py-3.5 flex gap-3 items-center">
                    <div className="w-16 h-14 rounded-lg overflow-hidden border border-slate-200 shrink-0">
                      <ProductArtwork category={p.category} brand={p.brand} title={p.title} imageUrl={p.images[0]} />
                    </div>
                    <div className="flex-1 min-w-0">
                      <Link
                        to={`/product/${p.slug}`}
                        onClick={() => setWishlistDrawerOpen(false)}
                        className="text-sm font-semibold text-slate-900 hover:text-[#D32F2F] line-clamp-1"
                      >
                        {p.title}
                      </Link>
                      <div className="font-mono font-bold text-xs text-[#D32F2F] mt-0.5 tabular-nums">
                        {formatPkr(p.salePrice)}
                      </div>
                      <div className="flex items-center gap-2 mt-2">
                        <button
                          type="button"
                          onClick={() => {
                            setWishlistDrawerOpen(false);
                            buyNow(p, p.variants[0]?.options[0] || '', 'checkout');
                          }}
                          className="px-2.5 py-1 rounded bg-[#2F55FF] text-white text-xs font-medium"
                        >
                          Buy Now
                        </button>
                        <button
                          type="button"
                          onClick={() => addToCart(p)}
                          className="px-2.5 py-1 rounded bg-[#0F172A] text-white text-xs font-medium"
                        >
                          Add to Cart
                        </button>
                        <button
                          type="button"
                          onClick={() => toggleWishlist(p.id)}
                          className="text-xs text-slate-500 hover:text-[#D32F2F]"
                        >
                          Remove
                        </button>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}

      {/* Side-by-Side Specification Comparison Drawer (Up to 4 Appliances) */}
      {compareDrawerOpen && (
        <div className="fixed inset-0 z-50 bg-slate-950/65 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-5xl w-full max-h-[88vh] flex flex-col shadow-2xl overflow-hidden">
            <div className="px-6 py-4 bg-[#0F172A] text-white flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <GitCompareArrows className="w-5 h-5 text-blue-400" />
                <h2 className="font-display font-bold text-base">
                  Side-by-Side Appliance Comparison ({compareProducts.length}/4)
                </h2>
              </div>
              <div className="flex items-center gap-3">
                {compareProducts.length > 0 && (
                  <button
                    type="button"
                    onClick={clearCompare}
                    className="text-xs text-slate-300 hover:text-white underline"
                  >
                    Clear All
                  </button>
                )}
                <button type="button" onClick={() => setCompareDrawerOpen(false)} className="p-1 rounded-lg hover:bg-slate-800">
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>
            <div className="flex-1 overflow-auto p-6">
              {compareProducts.length === 0 ? (
                <div className="text-center py-12 space-y-2">
                  <p className="font-display font-semibold text-slate-800">No appliances selected for comparison</p>
                  <p className="text-sm text-slate-500">Click the Compare icon on up to 4 products to compare prices, warranty, and technical specs side by side.</p>
                </div>
              ) : (
                <table className="w-full text-left border-collapse text-sm">
                  <thead>
                    <tr className="border-b border-slate-200">
                      <th className="py-3 pr-4 w-44 text-xs font-semibold text-slate-500 align-top">Feature</th>
                      {compareProducts.map((p) => (
                        <th key={p.id} className="p-3 align-top min-w-[200px]">
                          <div className="relative h-28 rounded-lg overflow-hidden border border-slate-200 mb-2">
                            <ProductArtwork
                              category={p.category}
                              brand={p.brand}
                              title={p.title}
                              imageUrl={resolveVariantImage(p)}
                              variantBadge={extractVariantCornerTag(p)}
                            />
                            <button
                              type="button"
                              onClick={() => toggleCompare(p.id)}
                              className="absolute top-1.5 right-1.5 z-20 p-1 rounded bg-white/90 text-slate-600 hover:text-[#D32F2F]"
                            >
                              <X className="w-3.5 h-3.5" />
                            </button>
                          </div>
                          <Link
                            to={`/product/${p.slug}`}
                            onClick={() => setCompareDrawerOpen(false)}
                            className="font-display font-bold text-xs text-slate-900 hover:text-[#D32F2F] line-clamp-2"
                          >
                            {p.title}
                          </Link>
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    <tr>
                      <td className="py-3 pr-4 font-medium text-slate-600">Sale Price</td>
                      {compareProducts.map((p) => (
                        <td key={p.id} className="p-3 font-mono font-bold text-[#D32F2F] tabular-nums">
                          {formatPkr(p.salePrice)}
                        </td>
                      ))}
                    </tr>
                    <tr>
                      <td className="py-3 pr-4 font-medium text-slate-600">Brand / SKU</td>
                      {compareProducts.map((p) => (
                        <td key={p.id} className="p-3 text-slate-700">
                          {p.brand} · <span className="font-mono text-xs">{p.sku}</span>
                        </td>
                      ))}
                    </tr>
                    <tr>
                      <td className="py-3 pr-4 font-medium text-slate-600">Warranty</td>
                      {compareProducts.map((p) => (
                        <td key={p.id} className="p-3 text-slate-700 text-xs">
                          {p.specifications.Warranty || 'Official Brand Warranty'}
                        </td>
                      ))}
                    </tr>
                    <tr>
                      <td className="py-3 pr-4 font-medium text-slate-600">Variants</td>
                      {compareProducts.map((p) => (
                        <td key={p.id} className="p-3 text-slate-700 text-xs">
                          {p.variants.map((v) => v.options.join(', ')).join(' | ') || 'Standard'}
                        </td>
                      ))}
                    </tr>
                    <tr>
                      <td className="py-3 pr-4 font-medium text-slate-600">Action</td>
                      {compareProducts.map((p) => (
                        <td key={p.id} className="p-3">
                          <button
                            type="button"
                            onClick={() => {
                              setCompareDrawerOpen(false);
                              buyNow(p, p.variants[0]?.options[0] || '', 'checkout');
                            }}
                            className="px-3 py-1.5 rounded-lg bg-[#2F55FF] hover:bg-[#1E40AF] text-white text-xs font-semibold"
                          >
                            Buy Now
                          </button>
                        </td>
                      ))}
                    </tr>
                  </tbody>
                </table>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Quick View Modal with Live Variant Selector */}
      {quickViewProduct && (() => {
        const qvPrice = resolveVariantPrice(quickViewProduct, quickViewVariants);
        const qvImage = resolveVariantImage(quickViewProduct, quickViewVariants);
        const qvCorner = extractVariantCornerTag(quickViewProduct, quickViewVariants);
        const qvVariantSummary = quickViewProduct.variants
          .map((v) => `${v.label}: ${quickViewVariants[v.label] || v.options[0]}`)
          .join(' · ');

        return (
          <div
            role="dialog"
            aria-modal="true"
            aria-label={`Quick view ${quickViewProduct.title}`}
            onClick={() => setQuickViewProduct(null)}
            className="fixed inset-0 z-50 bg-slate-950/65 flex items-center justify-center p-4"
          >
            <div
              onClick={(e) => e.stopPropagation()}
              className="bg-white rounded-2xl max-w-2xl w-full shadow-2xl overflow-hidden border border-slate-200 max-h-[92vh] overflow-y-auto"
            >
              <div className="grid grid-cols-1 md:grid-cols-2">
                <div className="bg-[#F8FAFC] p-6 flex items-center justify-center border-b md:border-b-0 md:border-r border-slate-200">
                  <div className="w-full aspect-[4/3] rounded-xl overflow-hidden">
                    <ProductArtwork
                      category={quickViewProduct.category}
                      brand={quickViewProduct.brand}
                      title={quickViewProduct.title}
                      imageUrl={qvImage}
                      variantBadge={qvCorner}
                      showBrandCorner
                      badgeSize="lg"
                    />
                  </div>
                </div>
                <div className="p-6 flex flex-col justify-between space-y-4">
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <ManufacturerBrandLogo brand={quickViewProduct.brand} size="sm" />
                        <span className="text-[11px] font-mono text-slate-400">{quickViewProduct.sku}</span>
                      </div>
                      <button
                        type="button"
                        onClick={() => setQuickViewProduct(null)}
                        aria-label="Close quick view"
                        className="p-1 rounded-lg hover:bg-slate-100 text-slate-500"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>
                    <h3 className="font-display font-bold text-lg text-slate-900 mt-1">
                      {quickViewProduct.title}
                    </h3>
                    <div className="mt-2.5 flex items-baseline gap-2.5">
                      <span className="font-mono font-bold text-xl text-[#D32F2F] tabular-nums">
                        {formatPkr(qvPrice)}
                      </span>
                      {quickViewProduct.discountPercent > 0 && (
                        <span className="font-mono text-sm text-slate-400 line-through tabular-nums">
                          {formatPkr(quickViewProduct.regularPrice)}
                        </span>
                      )}
                    </div>

                    {quickViewProduct.variants.length > 0 && (
                      <div className="mt-3 space-y-2.5">
                        {quickViewProduct.variants.map((variant) => {
                          const chosen = quickViewVariants[variant.label] || variant.options[0];
                          return (
                            <div key={variant.label}>
                              <div className="text-[11px] font-semibold text-slate-600 mb-1">
                                {variant.label}: <span className="text-slate-900">{chosen}</span>
                              </div>
                              <div className="flex flex-wrap gap-1.5">
                                {variant.options.map((opt) => (
                                  <button
                                    key={opt}
                                    type="button"
                                    onClick={() =>
                                      setQuickViewVariants((prev) => ({ ...prev, [variant.label]: opt }))
                                    }
                                    className={`px-2 py-1 rounded-md text-[11px] font-medium border transition-colors ${
                                      chosen === opt
                                        ? 'bg-[#0F172A] text-white border-[#0F172A]'
                                        : 'bg-white text-slate-700 border-slate-300 hover:border-slate-900'
                                    }`}
                                  >
                                    {opt}
                                  </button>
                                ))}
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    )}

                    <dl className="mt-4 space-y-1.5 text-xs">
                      {Object.entries(quickViewProduct.specifications)
                        .slice(0, 4)
                        .map(([k, v]) => (
                          <div key={k} className="flex justify-between gap-2 border-b border-slate-100 pb-1">
                            <dt className="text-slate-500">{k}</dt>
                            <dd className="font-medium text-slate-800 text-right">{v}</dd>
                          </div>
                        ))}
                    </dl>
                  </div>

                  <div className="space-y-2">
                    <div className="grid grid-cols-2 gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          const p = quickViewProduct;
                          setQuickViewProduct(null);
                          buyNow(p, qvVariantSummary, 'checkout', qvPrice);
                        }}
                        className="py-2.5 rounded-lg bg-[#2F55FF] hover:bg-[#1E40AF] text-white text-sm font-semibold flex items-center justify-center gap-1.5"
                      >
                        <Zap className="w-4 h-4" />
                        <span>Buy Now</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          addToCart(quickViewProduct, qvVariantSummary, 1, qvPrice);
                          setQuickViewProduct(null);
                        }}
                        className="py-2.5 rounded-lg bg-[#0F172A] hover:bg-slate-800 text-white text-sm font-semibold"
                      >
                        Add to Cart
                      </button>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        const slug = quickViewProduct.slug;
                        setQuickViewProduct(null);
                        navigate(`/product/${slug}`);
                      }}
                      className="w-full py-2.5 rounded-lg border border-slate-300 hover:bg-slate-50 text-slate-800 text-sm font-semibold"
                    >
                      View Full Specifications
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        );
      })()}

      {/* 4-Digit WhatsApp OTP Modal for Cash/COD Orders & Checkout EMI Requests */}
      <OtpVerificationModal
        open={otpState.open}
        referenceId={otpState.referenceId}
        customerPhone={otpState.customerPhone}
        type={otpState.type}
        whatsappDispatched={otpState.whatsappDispatched}
        previewOtpCode={otpState.previewOtpCode}
        onClose={() => setOtpState((prev) => ({ ...prev, open: false }))}
        onVerified={() => clearCart()}
      />
    </>
  );
};
