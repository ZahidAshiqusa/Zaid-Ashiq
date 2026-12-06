import React, { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  BadgeCheck,
  Check,
  ChevronLeft,
  ChevronRight,
  Clock,
  Copy,
  MapPin,
  MessageSquare,
  Play,
  RotateCcw,
  Send,
  ShieldCheck,
  Sparkles,
  Tag,
  Truck,
  X,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { CategoryIcon } from '../components/CategoryIcon';
import { ProductArtwork, resolveCategoryPhoto } from '../components/ProductArtwork';
import { ManufacturerBrandLogo } from '../components/ManufacturerBrandLogo';
import { ProductCard } from '../components/ProductCard';
import { ApplianceAdvisor } from '../components/ApplianceAdvisor';
import { formatPkr } from '../utils/format';
import { triggerStoreLoader } from '../components/FirstVisitSplash';
import { ScrollReveal } from '../components/ScrollReveal';
import type { VideoItem } from '../types';

function formatCountdown(isoDate: string): string {
  const diff = new Date(isoDate).getTime() - Date.now();
  if (!Number.isFinite(diff) || diff <= 0) return 'Expired';
  const days = Math.floor(diff / (1000 * 60 * 60 * 24));
  const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
  const mins = Math.floor((diff / (1000 * 60)) % 60);
  if (days > 0) return `${days}d ${hours}h ${mins}m left`;
  return `${hours}h ${mins}m left`;
}

export const HomePage: React.FC = () => {
  const { data, loading, recentlyViewedIds } = useStore();
  const navigate = useNavigate();
  const [slideIdx, setSlideIdx] = useState(0);
  const [activeVideo, setActiveVideo] = useState<VideoItem | null>(null);
  const [activeRowTab, setActiveRowTab] = useState('Top Sellers');
  const [copiedCode, setCopiedCode] = useState<string | null>(null);

  // Quick Contact Us widget state (posts to /api/contact-messages -> Admin Message Center)
  const [contactName, setContactName] = useState('');
  const [contactPhone, setContactPhone] = useState('');
  const [contactCity, setContactCity] = useState('Lahore');
  const [contactMessage, setContactMessage] = useState('');
  const [contactSending, setContactSending] = useState(false);
  const [contactSuccessId, setContactSuccessId] = useState<string | null>(null);
  const [contactError, setContactError] = useState<string | null>(null);

  const slides = data?.settings.heroSlides || [];
  const categories = data?.categories || [];
  const brands = data?.brands || [];
  const products = data?.products || [];
  const videos = data?.settings.videos || [];
  const featuredCoupons = data?.featuredCoupons || [];
  const primaryCoupon = featuredCoupons[0] || null;

  useEffect(() => {
    if (slides.length <= 1) return;
    const timer = setInterval(() => {
      setSlideIdx((prev) => (prev + 1) % slides.length);
    }, 6500);
    return () => clearInterval(timer);
  }, [slides.length]);

  const curatedRows = useMemo(() => {
    return {
      'Top Sellers': products.filter((p) => p.featuredRow === 'Top Sellers' || p.badges.includes('Top Seller')).slice(0, 10),
      'Air Conditioners': products.filter((p) => p.category === 'Air Conditioners').slice(0, 10),
      'Refrigerators & Freezers': products.filter((p) => p.category === 'Refrigerators & Deep Freezers').slice(0, 10),
      'LED TVs': products.filter((p) => p.category === 'LED TVs & Audio').slice(0, 10),
      'Washers & Dryers': products.filter((p) => p.category === 'Washers & Dryers').slice(0, 10),
      'Water Geysers': products.filter((p) => p.category === 'Water Geysers & Heaters').slice(0, 10),
      'Electric Scooters': products.filter((p) => p.category === 'Vehicles / Electric Scooters').slice(0, 10),
    } as Record<string, typeof products>;
  }, [products]);

  const bestDeals = useMemo(() => {
    return [...products]
      .sort((a, b) => b.discountPercent - a.discountPercent || b.rating - a.rating)
      .slice(0, 10);
  }, [products]);

  const recentlyViewedProducts = useMemo(() => {
    return recentlyViewedIds
      .map((id) => products.find((p) => p.id === id))
      .filter((p): p is NonNullable<typeof p> => Boolean(p))
      .slice(0, 5);
  }, [recentlyViewedIds, products]);

  const brandProductCounts = useMemo(() => {
    const counts: Record<string, number> = {};
    for (const p of products) {
      const key = p.brand.toLowerCase();
      counts[key] = (counts[key] || 0) + 1;
    }
    return counts;
  }, [products]);

  const allBrandStores = useMemo(() => {
    const priority = ['Haier', 'Dawlance', 'Gree', 'TCL', 'Samsung', 'LG', 'Orient', 'PEL', 'Hisense', 'Kenwood', 'Canon', 'Yadea', 'United', 'Xiaomi', 'Vivo'];
    return [...brands].sort((a, b) => {
      const ia = priority.findIndex((p) => p.toLowerCase() === a.name.toLowerCase());
      const ib = priority.findIndex((p) => p.toLowerCase() === b.name.toLowerCase());
      if (ia !== -1 && ib !== -1) return ia - ib;
      if (ia !== -1) return -1;
      if (ib !== -1) return 1;
      return a.name.localeCompare(b.name);
    });
  }, [brands]);

  const handleCopyCoupon = (code: string) => {
    navigator.clipboard?.writeText(code).catch(() => {});
    setCopiedCode(code);
    setTimeout(() => setCopiedCode(null), 2400);
  };

  const handleQuickContactSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setContactError(null);
    setContactSuccessId(null);
    try {
      setContactSending(true);
      const res = await fetch('/api/almumtaz/contact-messages', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          customerName: contactName,
          customerPhone: contactPhone,
          city: contactCity,
          subject: 'Homepage Inquiry',
          message: contactMessage,
        }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || 'Could not submit inquiry.');
      setContactSuccessId(json.messageRecord?.id || 'SENT');
      setContactName('');
      setContactPhone('');
      setContactMessage('');
    } catch (err) {
      setContactError(err instanceof Error ? err.message : 'Submission failed.');
    } finally {
      setContactSending(false);
    }
  };

  const currentSlide = slides[slideIdx] || slides[0];
  const rowKeys = Object.keys(curatedRows);

  if (loading && !data) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-16 text-center text-xs text-slate-500">
        Loading Al Mumtaz Group of Electronics catalog...
      </div>
    );
  }

  return (
    <div className="bg-transparent min-h-screen">
      <div className="max-w-7xl mx-auto px-3 sm:px-4 pt-3.5 pb-10 space-y-8">
        {/* 1. Compact Split Hero Bento */}
        {currentSlide && (
          <ScrollReveal variant="fade-up">
          <section>
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-3">
              {/* Main Left 8-Col Hero Carousel Card */}
              <div className="lg:col-span-8 rounded-2xl bg-gradient-to-br from-[#0F1B4C]/90 via-[#1D3B9E]/88 to-[#3B5BFF]/90 text-white p-4 sm:p-6 relative overflow-hidden flex flex-col justify-between min-h-[230px] shadow-md shadow-blue-950/10 border border-white/15">
                <div className="absolute -right-20 -top-20 w-56 h-56 rounded-full bg-white/10 blur-2xl pointer-events-none" />
                <div key={currentSlide.id} className="animate-hero-slide grid grid-cols-1 md:grid-cols-12 gap-4 items-center relative z-10">
                  <div className="md:col-span-7 space-y-2.5">
                    <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-white/15 text-[10px] font-bold tracking-wide text-blue-100">
                      <Sparkles className="w-3 h-3 text-amber-300" />
                      <span>{currentSlide.badgeText}</span>
                      <span aria-hidden="true">·</span>
                      <span>{currentSlide.kicker}</span>
                    </div>
                    <h1 className="font-display font-extrabold text-xl sm:text-2xl lg:text-[26px] leading-[1.15] tracking-tight text-balance">
                      {currentSlide.title}
                    </h1>
                    <p className="text-blue-100/90 text-xs leading-relaxed max-w-md">
                      {currentSlide.subtitle}
                    </p>
                    <div className="flex flex-wrap items-center gap-2 pt-0.5">
                      <Link
                        to={currentSlide.ctaLink}
                        className="btn-sheen inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#0F172A] hover:bg-white hover:text-[#0F172A] text-white font-semibold text-xs transition-all active:scale-95 shadow-sm"
                      >
                        <span>{currentSlide.ctaText}</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </Link>
                      <Link
                        to="/shop"
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-white/15 hover:bg-white/25 text-white font-semibold text-xs transition-colors"
                      >
                        Browse All Appliances
                      </Link>
                    </div>
                  </div>
                  <div className="md:col-span-5">
                    <div className="animate-float-gentle aspect-[16/10] md:aspect-[4/3] rounded-xl overflow-hidden bg-white/85 shadow-xl border border-white/35">
                      <ProductArtwork
                        category={currentSlide.visualCategory}
                        brand="Al Mumtaz"
                        title={currentSlide.title}
                      />
                    </div>
                  </div>
                </div>

                {/* Carousel Controls Inside Bottom */}
                <div className="flex items-center justify-between pt-3.5 relative z-10">
                  <div className="flex items-center gap-1.5">
                    {slides.map((s, idx) => (
                      <button
                        key={s.id}
                        type="button"
                        aria-label={`View slide ${idx + 1}`}
                        onClick={() => setSlideIdx(idx)}
                        className={`h-1.5 rounded-full transition-all ${
                          idx === slideIdx ? 'w-6 bg-white' : 'w-1.5 bg-white/35 hover:bg-white/60'
                        }`}
                      />
                    ))}
                  </div>
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      aria-label="Previous slide"
                      onClick={() => setSlideIdx((i) => (i - 1 + slides.length) % slides.length)}
                      className="w-7 h-7 rounded-full bg-white/15 hover:bg-white/25 text-white flex items-center justify-center transition-colors"
                    >
                      <ChevronLeft className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      aria-label="Next slide"
                      onClick={() => setSlideIdx((i) => (i + 1) % slides.length)}
                      className="w-7 h-7 rounded-full bg-white/15 hover:bg-white/25 text-white flex items-center justify-center transition-colors"
                    >
                      <ChevronRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>

              {/* Right 4-Col Secondary Vibrant Flash Sale Card */}
              <div className="lg:col-span-4 rounded-2xl bg-gradient-to-br from-[#0EA5E9]/90 via-[#0284C7]/90 to-[#1E3A8A]/92 text-white p-4 sm:p-5 flex flex-col justify-between overflow-hidden relative shadow-md shadow-sky-900/10 border border-white/15">
                <div className="space-y-1 relative z-10">
                  <span className="inline-block text-[10px] font-bold uppercase tracking-widest text-sky-100">
                    11.11 MEGA SALE
                  </span>
                  <div className="font-display font-black text-2xl sm:text-[26px] leading-none">
                    UP TO 30% OFF
                  </div>
                  <p className="text-[11px] text-sky-100/90 leading-snug pt-0.5">
                    Factory-sealed ACs, Glass-Door Fridges &amp; Electric Scooters with easy installment options.
                  </p>
                </div>

                <div className="my-2.5 rounded-xl overflow-hidden aspect-[16/9] bg-white/85 shadow-md border border-white/30">
                  <ProductArtwork
                    category="Vehicles / Electric Scooters"
                    brand="Yadea"
                    title="Yadea T5 Electric Scooter Deals"
                    variantBadge="105 KM · 50 Km/h"
                    showBrandCorner
                  />
                </div>

                <div className="flex items-center justify-between gap-2 relative z-10">
                  <Link
                    to="/shop?sale=1"
                    className="btn-sheen inline-flex items-center gap-1 px-3.5 py-1.5 rounded-full bg-white text-[#0F172A] hover:bg-slate-100 text-[11px] font-bold transition-all active:scale-95"
                  >
                    <span>Explore Deals</span>
                    <ArrowRight className="w-3 h-3" />
                  </Link>
                  <Link
                    to="/track-order"
                    className="text-[11px] font-semibold text-white/90 hover:text-white underline"
                  >
                    Track Order
                  </Link>
                </div>
              </div>
            </div>
          </section>
          </ScrollReveal>
        )}

        {/* 2. Explore Popular Categories — Sleek Compact Circular Row */}
        <ScrollReveal variant="fade-up" delayMs={60}>
        <section className="space-y-3.5 rounded-2xl bg-white/72 border border-white/80 p-4 sm:p-5 shadow-xs">
          <div className="flex items-center justify-between gap-4">
            <h2 className="font-display font-bold text-base sm:text-lg text-slate-900 tracking-tight">
              Explore Popular Categories
            </h2>
            <Link
              to="/shop"
              className="text-xs font-semibold text-[#2F55FF] hover:underline flex items-center gap-0.5"
            >
              <span>View All</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="grid grid-cols-4 sm:grid-cols-6 gap-2.5 sm:gap-4">
            {categories.map((cat) => {
              const photo = resolveCategoryPhoto(cat.name);
              return (
                <Link
                  key={cat.id}
                  to={`/shop?category=${encodeURIComponent(cat.name)}`}
                  onClick={() => triggerStoreLoader('category')}
                  className="group flex flex-col items-center text-center gap-1.5 hover:-translate-y-1 transition-transform duration-200"
                >
                  <div className="w-14 h-14 sm:w-16 sm:h-16 rounded-full bg-white/85 border border-white/90 group-hover:border-[#2F55FF] group-hover:shadow-md transition-all overflow-hidden flex items-center justify-center relative">
                    {photo ? (
                      <img
                        src={photo}
                        alt={cat.name}
                        loading="lazy"
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300"
                      />
                    ) : (
                      <div className="text-[#2F55FF] group-hover:scale-110 transition-transform">
                        <CategoryIcon name={cat.icon} className="w-6 h-6" />
                      </div>
                    )}
                  </div>
                  <div className="space-y-0.5">
                    <div className="text-[11px] font-semibold text-slate-800 group-hover:text-[#2F55FF] line-clamp-2 leading-tight transition-colors">
                      {cat.name}
                    </div>
                    <div className="text-[10px] text-slate-400 tabular-nums">{cat.displayCount}+ items</div>
                  </div>
                </Link>
              );
            })}
          </div>
        </section>
        </ScrollReveal>

        {/* 3. Today's Best Deals For You! */}
        <ScrollReveal variant="fade-up" delayMs={80}>
        <section className="space-y-3.5">
          <div className="flex items-center justify-between gap-4">
            <div>
              <h2 className="font-display font-bold text-base sm:text-lg text-slate-900 tracking-tight">
                Today&apos;s Best Deals For You!
              </h2>
              <p className="text-[11px] sm:text-xs text-slate-600 mt-0.5">
                Top discounted official warranty appliances with instant WhatsApp OTP confirmation.
              </p>
            </div>
            <Link
              to="/shop?sale=1"
              className="text-xs font-semibold text-[#2F55FF] hover:underline flex items-center gap-0.5 shrink-0"
            >
              <span>View All</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-2.5 sm:gap-3">
            {bestDeals.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        </section>
        </ScrollReveal>

        {/* 4. 3-Column Compact Promo Bento Strip */}
        <ScrollReveal variant="zoom" delayMs={60}>
        <section className="grid grid-cols-1 md:grid-cols-3 gap-3">
          <div className="rounded-2xl bg-gradient-to-br from-[#BE123C]/90 to-[#E11D48]/90 border border-white/15 text-white p-4 sm:p-5 flex flex-col justify-between min-h-[200px] overflow-hidden relative hover:-translate-y-1 transition-transform duration-300 shadow-sm">
            <div className="space-y-1 relative z-10">
              <span className="text-[10px] font-bold uppercase tracking-wider text-rose-100">
                Up to 65% Bill Saver
              </span>
              <h3 className="font-display font-extrabold text-base sm:text-lg leading-tight">
                T3 DC Inverter Air Conditioners
              </h3>
              <p className="text-[11px] text-rose-100/90">
                Built for 52°C Pakistani summers with 100% pure copper coils.
              </p>
            </div>
            <div className="my-2.5 rounded-xl overflow-hidden aspect-[16/9] bg-white/88 shadow-sm">
              <ProductArtwork
                category="Air Conditioners"
                brand="Haier"
                title="Haier Mirror Black Inverter AC"
                variantBadge="1.5 TON · T3 INV"
                showBrandCorner
              />
            </div>
            <Link
              to="/shop?category=Air%20Conditioners"
              onClick={() => triggerStoreLoader('category')}
              className="btn-sheen inline-flex items-center gap-1 w-fit px-3.5 py-1.5 rounded-full bg-[#0F172A] hover:bg-white hover:text-slate-900 text-white text-[11px] font-bold transition-colors"
            >
              <span>Shop Inverter ACs</span>
              <ArrowRight className="w-3 h-3" />
            </Link>
          </div>

          <div className="rounded-2xl bg-gradient-to-br from-[#0F172A]/95 via-[#1E3A8A]/90 to-[#0EA5E9]/85 border border-cyan-400/30 text-white p-4 sm:p-5 flex flex-col justify-between min-h-[200px] overflow-hidden relative hover:-translate-y-1 transition-transform duration-300 shadow-sm">
            <div className="space-y-1 relative z-10">
              <span className="text-[10px] font-bold uppercase tracking-wider text-cyan-200">
                12 Years Compressor Warranty
              </span>
              <h3 className="font-display font-extrabold text-base sm:text-lg leading-tight text-white">
                Glass Door Refrigerators &amp; Freezers
              </h3>
              <p className="text-[11px] text-sky-100/90">
                Dawlance Avante+, Haier Inverter &amp; upright vertical freezers.
              </p>
            </div>
            <div className="my-2.5 rounded-xl overflow-hidden aspect-[16/9] bg-white/88 shadow-sm">
              <ProductArtwork
                category="Refrigerators & Deep Freezers"
                brand="Dawlance"
                title="Dawlance Glass Door Refrigerators"
                variantBadge="DOUBLE DOOR · INV"
                showBrandCorner
              />
            </div>
            <Link
              to="/shop?category=Refrigerators%20%26%20Deep%20Freezers"
              onClick={() => triggerStoreLoader('category')}
              className="btn-sheen inline-flex items-center gap-1 w-fit px-3.5 py-1.5 rounded-full bg-cyan-400 hover:bg-white text-slate-950 text-[11px] font-bold transition-colors"
            >
              <span>Shop Refrigerators</span>
              <ArrowRight className="w-3 h-3" />
            </Link>
          </div>

          <div className="rounded-2xl bg-gradient-to-br from-[#F97316]/90 to-[#DC2626]/90 border border-white/15 text-white p-4 sm:p-5 flex flex-col justify-between min-h-[200px] overflow-hidden relative hover:-translate-y-1 transition-transform duration-300 shadow-sm">
            <div className="space-y-1 relative z-10">
              <span className="text-[10px] font-bold uppercase tracking-wider text-amber-100">
                Cinema-Grade HDR10 &amp; Atmos
              </span>
              <h3 className="font-display font-extrabold text-base sm:text-lg leading-tight">
                Bezel-Less 4K QLED Google TVs
              </h3>
              <p className="text-[11px] text-amber-50/90">
                32&quot; to 75&quot; Smart LED &amp; QLED screens on Cash or flexible EMI.
              </p>
            </div>
            <div className="my-2.5 rounded-xl overflow-hidden aspect-[16/9] bg-white/88 shadow-sm">
              <ProductArtwork
                category="LED TVs & Audio"
                brand="TCL"
                title='55" to 75" 4K QLED TVs'
                variantBadge='55"–75" · 4K QLED'
                showBrandCorner
              />
            </div>
            <Link
              to="/shop?category=LED%20TVs%20%26%20Audio"
              onClick={() => triggerStoreLoader('category')}
              className="btn-sheen inline-flex items-center gap-1 w-fit px-3.5 py-1.5 rounded-full bg-amber-300 hover:bg-white text-slate-950 text-[11px] font-bold transition-colors"
            >
              <span>Shop QLED TVs</span>
              <ArrowRight className="w-3 h-3" />
            </Link>
          </div>
        </section>
        </ScrollReveal>

        {/* 5. Explore All Real Official Brand Stores */}
        <ScrollReveal variant="fade-up" delayMs={60}>
        <section className="space-y-3.5 rounded-2xl bg-white/72 border border-white/80 p-4 sm:p-5 shadow-xs">
          <div className="flex items-center justify-between gap-4">
            <div>
              <h2 className="font-display font-bold text-base sm:text-lg text-slate-900 tracking-tight">
                Official Brand Stores ({allBrandStores.length} Authorized Brands)
              </h2>
              <p className="text-[11px] text-slate-600">
                Factory-sealed appliances with genuine Pakistani brand warranty cards.
              </p>
            </div>
            <Link
              to="/shop"
              className="text-xs font-semibold text-[#2F55FF] hover:underline flex items-center gap-0.5 shrink-0"
            >
              <span>Browse Catalog</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 lg:grid-cols-7 gap-2">
            {allBrandStores.map((brand) => {
              const count = brandProductCounts[brand.name.toLowerCase()] || 0;
              return (
                <Link
                  key={brand.id}
                  to={`/shop?brand=${encodeURIComponent(brand.name)}`}
                  className="group bg-white/84 hover:bg-white border border-white/90 hover:border-[#2F55FF]/45 rounded-xl p-2.5 flex flex-col justify-between gap-1.5 transition-all hover:-translate-y-0.5 hover:shadow-md"
                >
                  <ManufacturerBrandLogo brand={brand.name} size="sm" showTagline />
                  <div className="text-[9.5px] font-medium text-slate-500 flex items-center justify-between pt-1 border-t border-slate-200/50">
                    <span>{count > 0 ? `${count} Models` : 'Showroom Stock'}</span>
                    <ChevronRight className="w-3 h-3 text-slate-400 group-hover:text-[#2F55FF] group-hover:translate-x-0.5 transition-all" />
                  </div>
                </Link>
              );
            })}
          </div>
        </section>
        </ScrollReveal>

        {/* 6. Full-Width Compact Live Coupon & Mega Offer Banner */}
        {primaryCoupon && (
          <ScrollReveal variant="zoom" delayMs={60}>
          <section className="rounded-2xl bg-gradient-to-r from-[#064E3B]/92 via-[#047857]/90 to-[#0D9488]/92 border border-white/15 text-white p-4 sm:p-6 shadow-md shadow-emerald-950/10 overflow-hidden relative">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-center">
              <div className="lg:col-span-8 space-y-2">
                <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-white/15 text-emerald-100 text-[10px] font-semibold">
                  <Tag className="w-3 h-3 text-amber-300" />
                  <span>Exclusive Storefront Coupon Offer</span>
                  <span aria-hidden="true">·</span>
                  <span className="inline-flex items-center gap-1 text-amber-200 font-mono">
                    <Clock className="w-3 h-3" />
                    {formatCountdown(primaryCoupon.expiresAt)}
                  </span>
                </div>
                <h2 className="font-display font-extrabold text-lg sm:text-xl leading-tight">
                  {primaryCoupon.title}
                </h2>
                <p className="text-xs text-emerald-100/90 max-w-2xl">
                  Save{' '}
                  <strong className="text-white">
                    {primaryCoupon.discountType === 'PERCENT'
                      ? `${primaryCoupon.discountValue}% OFF`
                      : formatPkr(primaryCoupon.discountValue)}
                  </strong>
                  {primaryCoupon.minOrderAmount > 0
                    ? ` on orders above ${formatPkr(primaryCoupon.minOrderAmount)}`
                    : ' on your next cash/COD order'}
                  . Apply the code directly inside Cart Checkout.
                </p>
              </div>
              <div className="lg:col-span-4 flex flex-col sm:flex-row lg:flex-col items-stretch sm:items-center lg:items-end gap-2">
                <button
                  type="button"
                  onClick={() => handleCopyCoupon(primaryCoupon.code)}
                  className="btn-sheen inline-flex items-center justify-center gap-2 px-4 py-2 rounded-xl bg-amber-300 hover:bg-amber-200 active:scale-95 text-slate-950 font-mono font-extrabold text-sm tracking-wider shadow-sm transition-all"
                >
                  <span>{primaryCoupon.code}</span>
                  {copiedCode === primaryCoupon.code ? (
                    <Check className="w-3.5 h-3.5 text-emerald-800" />
                  ) : (
                    <Copy className="w-3.5 h-3.5" />
                  )}
                </button>
                <span className="text-[11px] text-emerald-100">
                  {copiedCode === primaryCoupon.code ? 'Copied! Paste at checkout.' : 'Click code to copy & use at checkout'}
                </span>
              </div>
            </div>
          </section>
          </ScrollReveal>
        )}

        {/* 7. Bestsellers By Department (Compact Dense Grid) */}
        <ScrollReveal variant="fade-up" delayMs={60}>
        <section className="space-y-3.5">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
            <div>
              <h2 className="font-display font-bold text-base sm:text-lg text-slate-900 tracking-tight">
                Bestsellers in Home Appliances
              </h2>
              <p className="text-[11px] sm:text-xs text-slate-600 mt-0.5">
                Live catalog synced with our 50+ showrooms and WhatsApp assistant.
              </p>
            </div>
            <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-1">
              {rowKeys.map((tab) => (
                <button
                  key={tab}
                  type="button"
                  onClick={() => {
                    triggerStoreLoader('category');
                    setActiveRowTab(tab);
                  }}
                  className={`px-3 py-1.5 rounded-full text-[11px] font-semibold whitespace-nowrap transition-all ${
                    activeRowTab === tab
                      ? 'bg-[#2F55FF] text-white shadow-xs'
                      : 'bg-white/82 border border-white/90 text-slate-700 hover:bg-white'
                  }`}
                >
                  {tab}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-2.5 sm:gap-3">
            {(curatedRows[activeRowTab] || []).map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        </section>
        </ScrollReveal>

        {/* 8. Interactive Room & Appliance Sizing Advisor */}
        <ScrollReveal variant="fade-up" delayMs={50}>
          <section>
            <ApplianceAdvisor
              onApplyRecommendation={({ category, query }) => {
                const params = new URLSearchParams();
                params.set('category', category);
                if (query) params.set('q', query);
                navigate(`/shop?${params.toString()}`);
              }}
            />
          </section>
        </ScrollReveal>

        {/* Recently Viewed Appliances (Shown dynamically after visiting product pages) */}
        {recentlyViewedProducts.length > 0 && (
          <ScrollReveal variant="fade-up" delayMs={50}>
            <section className="space-y-3.5">
              <div className="flex items-center justify-between gap-4">
                <div>
                  <h2 className="font-display font-bold text-base sm:text-lg text-slate-900 tracking-tight">
                    Recently Viewed Appliances
                  </h2>
                  <p className="text-[11px] sm:text-xs text-slate-600 mt-0.5">
                    Pick up right where you left off across saved showroom models.
                  </p>
                </div>
                <Link
                  to="/shop"
                  className="text-xs font-semibold text-[#2F55FF] hover:underline flex items-center gap-0.5 shrink-0"
                >
                  <span>Explore Catalog</span>
                  <ChevronRight className="w-3.5 h-3.5" />
                </Link>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-2.5 sm:gap-3">
                {recentlyViewedProducts.map((product) => (
                  <ProductCard key={product.id} product={product} />
                ))}
              </div>
            </section>
          </ScrollReveal>
        )}

        {/* 9. Compact Trust Guarantees Bar */}
        <ScrollReveal variant="fade-up" delayMs={60}>
        <section className="grid grid-cols-2 lg:grid-cols-4 gap-2.5">
          {[
            {
              icon: Truck,
              title: 'Free & Fast Delivery',
              desc: 'Same-day showroom dispatch on orders over PKR 50,000',
              color: 'bg-blue-50/90 text-[#2F55FF]',
            },
            {
              icon: ShieldCheck,
              title: '100% Factory Sealed',
              desc: 'Official Pakistani manufacturer warranty cards',
              color: 'bg-emerald-50/90 text-emerald-600',
            },
            {
              icon: BadgeCheck,
              title: 'Easy Monthly EMI',
              desc: 'Flexible down payment · 3 to 18 month durations',
              color: 'bg-amber-50/90 text-amber-600',
            },
            {
              icon: RotateCcw,
              title: '50+ Physical Branches',
              desc: 'Direct Branch Manager support across Punjab showrooms',
              color: 'bg-rose-50/90 text-[#E11D48]',
            },
          ].map((item) => (
            <div
              key={item.title}
              className="bg-white/80 hover:bg-white/95 border border-white/90 rounded-xl p-3.5 flex items-start gap-2.5 transition-all hover:-translate-y-0.5 hover:shadow-sm"
            >
              <div className={`w-8 h-8 rounded-lg ${item.color} flex items-center justify-center shrink-0`}>
                <item.icon className="w-4 h-4" />
              </div>
              <div className="min-w-0">
                <h3 className="font-display font-bold text-xs text-slate-900">{item.title}</h3>
                <p className="text-[11px] text-slate-600 mt-0.5 leading-snug">{item.desc}</p>
              </div>
            </div>
          ))}
        </section>
        </ScrollReveal>

        {/* 9. Official Video Showcase */}
        {videos.length > 0 && (
          <ScrollReveal variant="fade-up" delayMs={60}>
          <section className="space-y-3.5">
            <div className="flex items-center justify-between gap-4">
              <div>
                <h2 className="font-display font-bold text-base sm:text-lg text-slate-900 tracking-tight">
                  Watch Al Mumtaz Showroom Tours
                </h2>
                <p className="text-[11px] sm:text-xs text-slate-500 mt-0.5">
                  Official store walkthroughs, branch openings, and campaign highlights.
                </p>
              </div>
              <Link
                to="/branches"
                className="text-xs font-semibold text-[#2F55FF] hover:underline flex items-center gap-1 shrink-0"
              >
                <MapPin className="w-3.5 h-3.5" />
                <span>Find Nearest Branch</span>
              </Link>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2.5 sm:gap-3">
              {videos.map((vid) => (
                <button
                  key={vid.id}
                  type="button"
                  onClick={() => setActiveVideo(vid)}
                  className="group bg-white/82 hover:bg-white rounded-xl border border-white/90 overflow-hidden text-left hover:shadow-md hover:-translate-y-0.5 transition-all"
                >
                  <div className="relative aspect-video bg-slate-900 overflow-hidden">
                    <img
                      src={`https://img.youtube.com/vi/${vid.youtubeId}/hqdefault.jpg`}
                      alt={vid.title}
                      loading="lazy"
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300 opacity-90"
                    />
                    <div className="absolute inset-0 bg-slate-950/25 flex items-center justify-center">
                      <span className="w-9 h-9 rounded-full bg-white/95 text-[#E11D48] flex items-center justify-center shadow-md group-hover:scale-110 transition-transform">
                        <Play className="w-3.5 h-3.5 fill-current ml-0.5" />
                      </span>
                    </div>
                    <span className="absolute bottom-1.5 right-1.5 px-1.5 py-0.5 rounded bg-slate-950/80 text-white text-[9px] font-mono">
                      {vid.duration}
                    </span>
                  </div>
                  <div className="p-2.5">
                    <div className="text-[9.5px] font-bold uppercase tracking-wider text-[#2F55FF]">{vid.category}</div>
                    <div className="text-[11px] font-bold text-slate-900 line-clamp-2 mt-0.5 leading-snug">
                      {vid.title}
                    </div>
                  </div>
                </button>
              ))}
            </div>
          </section>
          </ScrollReveal>
        )}

        {/* 10. Compact Direct Customer Contact Us Box */}
        <ScrollReveal variant="fade-up" delayMs={60}>
        <section className="rounded-2xl bg-white/76 border border-white/85 p-4 sm:p-6 shadow-xs">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-center">
            <div className="lg:col-span-5 space-y-2.5">
              <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-white/80 border border-white/90 text-[#2F55FF] text-[10px] font-bold">
                <MessageSquare className="w-3 h-3" />
                <span>Direct Sales &amp; Installment Desk</span>
              </div>
              <h2 className="font-display font-extrabold text-lg sm:text-xl text-slate-900 leading-tight">
                Have a Question? Message Our Team Directly
              </h2>
              <p className="text-xs text-slate-700 leading-relaxed">
                Leave your name, mobile/WhatsApp number, and inquiry. Our head office advisor will reach back out with live showroom stock, best cash price, or installment eligibility.
              </p>
              <div className="flex flex-wrap gap-2 pt-0.5 text-[11px] font-semibold text-slate-800">
                <span className="px-2.5 py-1 rounded-full bg-white/80 border border-white/90">
                  Response within 15 mins
                </span>
                <span className="px-2.5 py-1 rounded-full bg-white/80 border border-white/90">
                  Helpline: {data?.settings.helplineDisplay || '+92 329 9931199'}
                </span>
              </div>
            </div>

            <form
              onSubmit={handleQuickContactSubmit}
              className="lg:col-span-7 bg-white/86 rounded-xl border border-white/90 p-4 shadow-xs space-y-3"
            >
              {contactSuccessId && (
                <div className="p-2.5 rounded-lg bg-emerald-50/90 border border-emerald-200 text-xs font-semibold text-emerald-700 flex items-center gap-2">
                  <BadgeCheck className="w-4 h-4 shrink-0" />
                  <span>
                    Message received (Ref: <span className="font-mono">{contactSuccessId}</span>)! Our team will contact you shortly on WhatsApp/phone.
                  </span>
                </div>
              )}
              {contactError && (
                <div className="p-2.5 rounded-lg bg-rose-50/90 border border-rose-200 text-xs font-semibold text-rose-700">
                  {contactError}
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                <div>
                  <label className="block text-[11px] font-semibold text-slate-800 mb-1">Your Name *</label>
                  <input
                    type="text"
                    required
                    value={contactName}
                    onChange={(e) => setContactName(e.target.value)}
                    placeholder="Muhammad Bilal"
                    className="w-full px-3 py-2 rounded-lg border border-slate-200/80 bg-white/75 focus:bg-white focus:border-[#2F55FF] text-xs focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-slate-800 mb-1">Mobile / WhatsApp *</label>
                  <input
                    type="tel"
                    required
                    value={contactPhone}
                    onChange={(e) => setContactPhone(e.target.value)}
                    placeholder="0300-1234567"
                    className="w-full px-3 py-2 rounded-lg border border-slate-200/80 bg-white/75 focus:bg-white focus:border-[#2F55FF] text-xs font-mono focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-slate-800 mb-1">City</label>
                  <input
                    type="text"
                    value={contactCity}
                    onChange={(e) => setContactCity(e.target.value)}
                    placeholder="Lahore"
                    className="w-full px-3 py-2 rounded-lg border border-slate-200/80 bg-white/75 focus:bg-white focus:border-[#2F55FF] text-xs focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-slate-800 mb-1">Your Message *</label>
                <textarea
                  required
                  rows={2}
                  value={contactMessage}
                  onChange={(e) => setContactMessage(e.target.value)}
                  placeholder="Ask about AC price, installment down payment, nearest showroom stock..."
                  className="w-full px-3 py-2 rounded-lg border border-slate-200/80 bg-white/75 focus:bg-white focus:border-[#2F55FF] text-xs focus:outline-none"
                />
              </div>

              <div className="flex items-center justify-between gap-3">
                <Link to="/contact" className="text-[11px] font-semibold text-[#2F55FF] hover:underline">
                  View Full Contact &amp; Head Office Details
                </Link>
                <button
                  type="submit"
                  disabled={contactSending}
                  className="btn-sheen inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#2F55FF] hover:bg-[#1E40AF] active:scale-95 disabled:opacity-60 text-white text-xs font-semibold transition-all shadow-xs"
                >
                  <Send className="w-3.5 h-3.5" />
                  <span>{contactSending ? 'Sending...' : 'Send Message'}</span>
                </button>
              </div>
            </form>
          </div>
        </section>
        </ScrollReveal>
      </div>

      {/* Video Player Modal */}
      {activeVideo && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-slate-900 rounded-2xl max-w-3xl w-full overflow-hidden border border-slate-700 shadow-2xl">
            <div className="px-5 py-3.5 flex items-center justify-between border-b border-slate-800 text-white">
              <div className="font-display font-bold text-sm truncate pr-4">{activeVideo.title}</div>
              <button
                type="button"
                onClick={() => setActiveVideo(null)}
                aria-label="Close video"
                className="p-1.5 rounded-lg hover:bg-slate-800"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="aspect-video bg-black">
              <iframe
                title={activeVideo.title}
                src={`https://www.youtube.com/embed/${activeVideo.youtubeId}?autoplay=1`}
                className="w-full h-full"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
