import React, { useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  CalendarClock,
  CheckCircle2,
  GitCompareArrows,
  Heart,
  Layers,
  MessageCircle,
  PackagePlus,
  ShieldCheck,
  ShoppingCart,
  Star,
  Truck,
  Zap,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { StudioImageGallery } from '../components/StudioImageGallery';
import { ApplianceAdvisor } from '../components/ApplianceAdvisor';
import { ProductArtwork } from '../components/ProductArtwork';
import { ManufacturerBrandLogo } from '../components/ManufacturerBrandLogo';
import { ProductCard } from '../components/ProductCard';
import { ScrollReveal } from '../components/ScrollReveal';
import { formatPkr } from '../utils/format';
import { extractVariantCornerTag, resolveVariantImage } from '../utils/variantCorner';
import { buildApplianceBundle, resolveVariantPrice } from '../utils/applianceAdvisor';

export const ProductDetailPage: React.FC = () => {
  const { slug } = useParams();
  const {
    data,
    loading,
    addToCart,
    addBundleToCart,
    buyNow,
    wishlist,
    toggleWishlist,
    compareIds,
    toggleCompare,
    recentlyViewedIds,
    recordProductView,
  } = useStore();

  const products = data?.products || [];
  const product = products.find((p) => p.slug === slug || p.id === slug);

  const [selectedVariants, setSelectedVariants] = useState<Record<string, string>>({});

  useEffect(() => {
    const t = window.setTimeout(() => {
      setSelectedVariants({});
      if (product?.id) {
        recordProductView(product.id);
      }
    }, 0);
    return () => window.clearTimeout(t);
  }, [slug, product?.id, recordProductView]);

  // Inverter Electricity Bill Savings Estimator state (for AC & Refrigerators)
  const [dailyHours, setDailyHours] = useState(10);
  const [tariffPkr, setTariffPkr] = useState(55);

  const isInverterCandidate = useMemo(() => {
    if (!product) return false;
    const c = product.category.toLowerCase();
    return c.includes('air conditioner') || c.includes('refrigerator');
  }, [product]);

  const savingsCalc = useMemo(() => {
    if (!product) return null;
    const isAc = product.category.toLowerCase().includes('air conditioner');
    const conventionalWatts = isAc ? 1850 : 280;
    const inverterWatts = isAc ? 740 : 125;
    const monthlyConvKwh = Math.round((conventionalWatts * dailyHours * 30) / 1000);
    const monthlyInvKwh = Math.round((inverterWatts * dailyHours * 30) / 1000);
    const savedKwh = Math.max(0, monthlyConvKwh - monthlyInvKwh);
    const savedPkrMonthly = savedKwh * tariffPkr;
    return { monthlyConvKwh, monthlyInvKwh, savedKwh, savedPkrMonthly, savedPkrYearly: savedPkrMonthly * 12 };
  }, [product, dailyHours, tariffPkr]);

  const bundleSuggestion = useMemo(() => {
    if (!product) return null;
    return buildApplianceBundle(product, products);
  }, [product, products]);

  const recentItems = useMemo(() => {
    if (!product) return [];
    return recentlyViewedIds
      .filter((id) => id !== product.id)
      .map((id) => products.find((p) => p.id === id))
      .filter((p): p is NonNullable<typeof p> => Boolean(p))
      .slice(0, 4);
  }, [recentlyViewedIds, products, product]);

  if (loading || !data) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-12 space-y-6 animate-pulse">
        <div className="h-4 w-56 bg-slate-200 rounded" />
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          <div className="lg:col-span-6 aspect-[4/3] bg-slate-200/80 rounded-2xl" />
          <div className="lg:col-span-6 space-y-4 bg-white/60 rounded-2xl p-6">
            <div className="h-6 w-32 bg-slate-200 rounded" />
            <div className="h-8 w-3/4 bg-slate-200 rounded" />
            <div className="h-20 w-full bg-slate-200/80 rounded-xl" />
            <div className="h-12 w-full bg-slate-200 rounded-xl" />
          </div>
        </div>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-20 text-center space-y-4">
        <h1 className="font-display font-bold text-2xl text-slate-900">Product not found</h1>
        <Link to="/shop" className="inline-block px-5 py-2.5 rounded-lg bg-[#D32F2F] text-white text-sm font-semibold">
          Return to Shop
        </Link>
      </div>
    );
  }

  const variantSummary = product.variants
    .map((v) => `${v.label}: ${selectedVariants[v.label] || v.options[0]}`)
    .join(' · ');

  const activeVariantImage = resolveVariantImage(product, selectedVariants);
  const activeCornerTag = extractVariantCornerTag(product, selectedVariants);
  const liveSalePrice = resolveVariantPrice(product, selectedVariants);
  const hasExplicitVariantPrice = liveSalePrice !== product.salePrice;

  const related = products
    .filter((p) => p.category === product.category && p.id !== product.id)
    .slice(0, 4);

  return (
    <div className="max-w-7xl mx-auto px-4 py-8 space-y-10">
      {/* Breadcrumb */}
      <nav className="text-xs text-slate-500 flex items-center gap-2 flex-wrap">
        <Link to="/" className="hover:text-slate-900">Home</Link>
        <span>/</span>
        <Link to={`/shop?category=${encodeURIComponent(product.category)}`} className="hover:text-slate-900">
          {product.category}
        </Link>
        <span>/</span>
        <span className="text-slate-900 font-medium">{product.title}</span>
      </nav>

      {/* Main Contiguous Purchase Module */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left High-Resolution Studio Gallery with Zoom Loupe & Fullscreen Lightbox */}
        <div className="lg:col-span-6 bg-white/58 backdrop-blur-sm rounded-2xl border border-white/80 p-6 lg:sticky lg:top-28 shadow-xs space-y-4">
          <StudioImageGallery
            product={product}
            activeImageUrl={activeVariantImage}
            cornerTag={activeCornerTag}
            selectedVariants={selectedVariants}
            onSelectVariantOption={(label, option) =>
              setSelectedVariants((prev) => ({
                ...prev,
                [label]: option,
              }))
            }
          />

          <div className="pt-3 border-t border-slate-200/60 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-600">
            <span>SKU: <strong className="font-mono text-slate-900">{product.sku}</strong></span>
            <span className="inline-flex items-center gap-1.5 font-medium text-slate-700">
              <ShieldCheck className="w-4 h-4 text-[#16A34A]" />
              <span>Official Manufacturer Warranty Included</span>
            </span>
          </div>
        </div>

        {/* Right Purchase & Variant Module */}
        <div className="lg:col-span-6 bg-white/58 backdrop-blur-sm rounded-2xl border border-white/80 p-6 space-y-6 shadow-xs">
          <div className="space-y-2">
            <div className="flex items-center justify-between gap-2 text-xs text-slate-600">
              <Link to={`/shop?brand=${encodeURIComponent(product.brand)}`} className="hover:opacity-85 transition-opacity">
                <ManufacturerBrandLogo brand={product.brand} size="md" showTagline />
              </Link>
              <span className="flex items-center gap-1 text-[#F59E0B] font-semibold">
                <Star className="w-3.5 h-3.5 fill-current" />
                {product.rating.toFixed(1)} Verified Rating
              </span>
            </div>
            <h1 className="font-display font-extrabold text-2xl sm:text-3xl text-slate-900 leading-tight">
              {product.title}
            </h1>
            <div className="text-xs text-slate-600 flex items-center gap-2">
              <span>{product.category}</span>
              <span aria-hidden="true">·</span>
              <span className={product.stockStatus === 'In Stock' ? 'text-[#16A34A] font-semibold' : 'text-[#D32F2F] font-semibold'}>
                {product.stockStatus}
              </span>
              <span aria-hidden="true">·</span>
              <span className="text-slate-500">Same-day Punjab dispatch</span>
            </div>
          </div>

          {/* Live PKR Pricing */}
          <div className="p-4 rounded-xl bg-white/65 border border-white/85 flex items-baseline justify-between flex-wrap gap-3">
            <div>
              <div className="text-xs text-slate-500">
                {hasExplicitVariantPrice ? 'Selected Variant Cash / COD Price' : 'Cash / COD Price'}
              </div>
              <div className="flex items-baseline gap-3 mt-0.5">
                <span className="font-mono font-extrabold text-2xl sm:text-3xl text-[#D32F2F] tabular-nums">
                  {!hasExplicitVariantPrice && product.priceRangeText
                    ? product.priceRangeText
                    : formatPkr(liveSalePrice)}
                </span>
                {product.discountPercent > 0 && !hasExplicitVariantPrice && (
                  <span className="font-mono text-sm text-slate-400 line-through tabular-nums">
                    {formatPkr(product.regularPrice)}
                  </span>
                )}
              </div>
            </div>
            {product.discountPercent > 0 && (
              <span className="px-2.5 py-1 rounded-md bg-red-100 text-[#D32F2F] text-xs font-bold font-mono">
                Save {product.discountPercent}%
              </span>
            )}
          </div>

          {/* Interactive Variants */}
          {product.variants.length > 0 && (
            <div className="space-y-3">
              {product.variants.map((variant) => {
                const chosen = selectedVariants[variant.label] || variant.options[0];
                return (
                  <div key={variant.label}>
                    <div className="text-xs font-semibold text-slate-700 mb-2">
                      {variant.label}: <span className="text-slate-900">{chosen}</span>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {variant.options.map((opt) => (
                        <button
                          key={opt}
                          type="button"
                          onClick={() => setSelectedVariants((prev) => ({ ...prev, [variant.label]: opt }))}
                          className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors ${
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

          {/* Direct Purchase Actions */}
          <div className="space-y-3">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <button
                type="button"
                disabled={product.stockStatus === 'Sold Out'}
                onClick={() => buyNow(product, variantSummary, 'checkout', liveSalePrice)}
                className="py-3 px-4 rounded-xl bg-[#2F55FF] hover:bg-[#1E40AF] disabled:bg-slate-300 text-white font-semibold text-sm flex items-center justify-center gap-2 transition-colors"
              >
                <Zap className="w-4 h-4" />
                <span>{product.stockStatus === 'Sold Out' ? 'Sold Out' : 'Buy Now'}</span>
              </button>
              <button
                type="button"
                disabled={product.stockStatus === 'Sold Out'}
                onClick={() => addToCart(product, variantSummary, 1, liveSalePrice)}
                className="py-3 px-4 rounded-xl bg-[#0F172A] hover:bg-slate-800 disabled:bg-slate-300 text-white font-semibold text-sm flex items-center justify-center gap-2 transition-colors"
              >
                <ShoppingCart className="w-4 h-4" />
                <span>Add to Cart</span>
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {product.installmentEligible && (
                <button
                  type="button"
                  disabled={product.stockStatus === 'Sold Out'}
                  onClick={() => buyNow(product, variantSummary, 'emi', liveSalePrice)}
                  className="py-3 px-4 rounded-xl bg-[#EEF2FF] hover:bg-[#2F55FF] text-[#2F55FF] hover:text-white border border-[#2F55FF]/25 disabled:opacity-50 font-semibold text-sm flex items-center justify-center gap-2 transition-colors"
                >
                  <CalendarClock className="w-4 h-4" />
                  <span>Request on EMI</span>
                </button>
              )}
              <a
                href={`https://wa.me/${data?.settings.whatsappSupport || '923299931199'}?text=${encodeURIComponent(
                  `Assalam-o-Alaikum, I want to inquire about ${product.title} (${product.sku}${
                    variantSummary ? ` - ${variantSummary}` : ''
                  }) listed at ${formatPkr(liveSalePrice)}.`
                )}`}
                target="_blank"
                rel="noreferrer"
                className={`py-3 px-4 rounded-xl bg-[#16A34A] hover:bg-[#15803D] text-white font-semibold text-sm flex items-center justify-center gap-2 transition-colors ${
                  product.installmentEligible ? '' : 'sm:col-span-2'
                }`}
              >
                <MessageCircle className="w-4 h-4" />
                <span>WhatsApp Order Inquiry</span>
              </a>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-slate-200/60">
              <div className="flex items-center gap-4">
                <button
                  type="button"
                  onClick={() => toggleWishlist(product.id)}
                  className="flex items-center gap-1.5 text-xs font-medium text-slate-600 hover:text-[#D32F2F]"
                >
                  <Heart className="w-4 h-4" fill={wishlist.includes(product.id) ? 'currentColor' : 'none'} />
                  {wishlist.includes(product.id) ? 'Saved in Wishlist' : 'Save to Wishlist'}
                </button>
                <button
                  type="button"
                  onClick={() => toggleCompare(product.id)}
                  className="flex items-center gap-1.5 text-xs font-medium text-slate-600 hover:text-[#2563EB]"
                >
                  <GitCompareArrows className="w-4 h-4" />
                  {compareIds.includes(product.id) ? 'In Comparison' : 'Add to Compare'}
                </button>
              </div>
              <span className="inline-flex items-center gap-1.5 text-[11px] font-medium text-slate-500">
                <Truck className="w-3.5 h-3.5 text-[#2F55FF]" />
                <span>Cash on Delivery &amp; Branch Pickup</span>
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Frequently Bought Together — Complete Home Package Builder */}
      {bundleSuggestion && (
        <ScrollReveal variant="fade-up" delayMs={40}>
          <section className="bg-white/62 backdrop-blur-sm rounded-2xl border border-white/85 p-5 sm:p-6 shadow-xs space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex items-start gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-emerald-50 text-emerald-700 flex items-center justify-center shrink-0">
                  <PackagePlus className="w-5 h-5" />
                </div>
                <div>
                  <h2 className="font-display font-bold text-base sm:text-lg text-slate-900">
                    Complete Your Home Setup · Frequently Bought Together
                  </h2>
                  <p className="text-xs text-slate-600">
                    Pair factory-sealed complementary appliances and save {bundleSuggestion.bundleDiscountPercent}% on the combined package.
                  </p>
                </div>
              </div>
              <div className="text-right shrink-0">
                <div className="text-[11px] text-slate-500">Package Estimate (Save {formatPkr(bundleSuggestion.bundleDiscountAmount)})</div>
                <div className="flex items-baseline justify-end gap-2">
                  <span className="font-mono font-extrabold text-lg text-[#D32F2F] tabular-nums">
                    {formatPkr(bundleSuggestion.bundleTotal)}
                  </span>
                  <span className="font-mono text-xs text-slate-400 line-through tabular-nums">
                    {formatPkr(bundleSuggestion.individualTotal)}
                  </span>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-center">
              <div className="md:col-span-9 grid grid-cols-1 sm:grid-cols-3 gap-3">
                {bundleSuggestion.items.map((bItem, idx) => (
                  <Link
                    key={bItem.id}
                    to={`/product/${bItem.slug}`}
                    className="group flex items-center gap-3 p-3 rounded-xl bg-white/80 border border-slate-200/80 hover:border-[#2F55FF] transition-colors"
                  >
                    <div className="w-16 h-14 rounded-lg overflow-hidden shrink-0 border border-slate-200/70">
                      <ProductArtwork
                        category={bItem.category}
                        brand={bItem.brand}
                        title={bItem.title}
                        imageUrl={resolveVariantImage(bItem)}
                      />
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="text-[10px] font-semibold text-slate-500">
                        {idx === 0 ? 'Selected Item' : bItem.brand}
                      </div>
                      <div className="text-xs font-bold text-slate-900 group-hover:text-[#2F55FF] line-clamp-2 leading-snug">
                        {bItem.title}
                      </div>
                      <div className="font-mono font-bold text-xs text-slate-800 mt-0.5 tabular-nums">
                        {formatPkr(bItem.salePrice)}
                      </div>
                    </div>
                  </Link>
                ))}
              </div>

              <div className="md:col-span-3 flex flex-col gap-2">
                <button
                  type="button"
                  disabled={product.stockStatus === 'Sold Out'}
                  onClick={() => addBundleToCart(bundleSuggestion.items)}
                  className="w-full py-3 px-4 rounded-xl bg-[#0F172A] hover:bg-[#2F55FF] disabled:bg-slate-300 text-white text-xs font-bold flex items-center justify-center gap-2 transition-colors"
                >
                  <Layers className="w-4 h-4" />
                  <span>Add {bundleSuggestion.items.length}-Item Package</span>
                </button>
                <span className="text-[11px] text-slate-500 text-center">
                  All {bundleSuggestion.items.length} units ship with separate official warranty cards.
                </span>
              </div>
            </div>
          </section>
        </ScrollReveal>
      )}

      {/* Room & Capacity Fit Checker (Tailored for this Product Category) */}
      <ScrollReveal variant="fade-up" delayMs={50}>
        <ApplianceAdvisor product={product} />
      </ScrollReveal>

      {/* Specifications + Inverter Electricity Savings Estimator */}
      <ScrollReveal variant="fade-up" delayMs={60}>
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        <div className={`${isInverterCandidate ? 'lg:col-span-7' : 'lg:col-span-12'} bg-white/58 backdrop-blur-sm rounded-2xl border border-white/80 p-6 shadow-xs`}>
          <h2 className="font-display font-bold text-lg text-slate-900 mb-4">Technical Specifications</h2>
          <dl className="divide-y divide-slate-200/60 text-sm">
            {Object.entries(product.specifications).map(([key, value]) => (
              <div key={key} className="py-3 grid grid-cols-3 gap-4">
                <dt className="text-slate-600 font-medium">{key}</dt>
                <dd className="col-span-2 font-semibold text-slate-900">{value}</dd>
              </div>
            ))}
          </dl>
        </div>

        {isInverterCandidate && savingsCalc && (
          <div className="lg:col-span-5 bg-[#0F172A]/85 backdrop-blur-sm border border-white/15 text-white rounded-2xl p-6 space-y-5 shadow-md">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-lg bg-emerald-500/20 text-[#4ADE80] flex items-center justify-center">
                <Zap className="w-5 h-5" />
              </div>
              <div>
                <h2 className="font-display font-bold text-base">Inverter Electricity Bill Savings Estimator</h2>
                <p className="text-xs text-slate-400">Estimate monthly WAPDA / LESCO KWh &amp; PKR savings</p>
              </div>
            </div>

            <div className="space-y-4">
              <div>
                <div className="flex justify-between text-xs mb-1">
                  <span className="text-slate-300">Daily Usage</span>
                  <span className="font-mono font-bold text-[#4ADE80]">{dailyHours} hours / day</span>
                </div>
                <input
                  type="range"
                  min={2}
                  max={24}
                  value={dailyHours}
                  onChange={(e) => setDailyHours(Number(e.target.value))}
                  className="w-full accent-[#4ADE80]"
                />
              </div>

              <div>
                <div className="flex justify-between text-xs mb-1">
                  <span className="text-slate-300">Electricity Unit Tariff (PKR / KWh)</span>
                  <span className="font-mono font-bold text-[#4ADE80]">PKR {tariffPkr} / unit</span>
                </div>
                <input
                  type="range"
                  min={30}
                  max={85}
                  value={tariffPkr}
                  onChange={(e) => setTariffPkr(Number(e.target.value))}
                  className="w-full accent-[#4ADE80]"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3 pt-2">
              <div className="p-3.5 rounded-xl bg-slate-800/80 border border-slate-700">
                <div className="text-[11px] text-slate-400">Units Saved / Month</div>
                <div className="font-mono font-bold text-xl text-white tabular-nums mt-0.5">
                  {savingsCalc.savedKwh} KWh
                </div>
              </div>
              <div className="p-3.5 rounded-xl bg-emerald-500/15 border border-emerald-500/30">
                <div className="text-[11px] text-emerald-300">Monthly Bill Saved</div>
                <div className="font-mono font-bold text-xl text-[#4ADE80] tabular-nums mt-0.5">
                  {formatPkr(savingsCalc.savedPkrMonthly)}
                </div>
              </div>
            </div>
            <div className="text-xs text-slate-300 flex items-center gap-2 pt-1">
              <CheckCircle2 className="w-4 h-4 text-[#4ADE80] shrink-0" />
              <span>
                Estimated annual electricity savings:{' '}
                <strong className="font-mono text-white">{formatPkr(savingsCalc.savedPkrYearly)}/year</strong>
              </span>
            </div>
          </div>
        )}
      </div>
      </ScrollReveal>

      {/* Related Appliances */}
      {related.length > 0 && (
        <ScrollReveal variant="fade-up" delayMs={60}>
        <section className="space-y-5">
          <h2 className="font-display font-bold text-xl text-slate-900">Similar {product.category}</h2>
          <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
            {related.map((item) => (
              <ProductCard key={item.id} product={item} />
            ))}
          </div>
        </section>
        </ScrollReveal>
      )}

      {/* Recently Viewed Appliances */}
      {recentItems.length > 0 && (
        <ScrollReveal variant="fade-up" delayMs={60}>
          <section className="space-y-4">
            <h2 className="font-display font-bold text-xl text-slate-900">Recently Viewed Appliances</h2>
            <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
              {recentItems.map((item) => (
                <ProductCard key={item.id} product={item} />
              ))}
            </div>
          </section>
        </ScrollReveal>
      )}
    </div>
  );
};
