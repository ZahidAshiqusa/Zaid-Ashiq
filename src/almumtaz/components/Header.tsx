import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  ChevronDown,
  ChevronRight,
  GitCompareArrows,
  Heart,
  LayoutGrid,
  MapPin,
  Menu,
  PackageSearch,
  Phone,
  Search,
  ShoppingCart,
  Sparkles,
  Tag,
  X,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { formatPkr } from '../utils/format';
import { triggerStoreLoader } from './FirstVisitSplash';
import { CategoryIcon } from './CategoryIcon';
import { ProductArtwork } from './ProductArtwork';
import { BrandLogo } from './BrandLogo';

export const Header: React.FC = () => {
  const {
    data,
    cartCount,
    cartSubtotal,
    wishlist,
    compareIds,
    setCartDrawerOpen,
    setWishlistDrawerOpen,
    setCompareDrawerOpen,
  } = useStore();

  const navigate = useNavigate();
  const location = useLocation();
  const [searchQuery, setSearchQuery] = useState('');
  const [searchCategory, setSearchCategory] = useState('ALL');
  const [searchFocused, setSearchFocused] = useState(false);
  const [megaOpen, setMegaOpen] = useState(false);
  const [hoveredCatId, setHoveredCatId] = useState<string | null>(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const searchWrapRef = useRef<HTMLDivElement>(null);
  const megaWrapRef = useRef<HTMLDivElement>(null);
  const megaCloseTimerRef = useRef<number | null>(null);
  const megaHoverOpenedAtRef = useRef<number>(0);

  // Close menus whenever route changes
  useEffect(() => {
    const t = window.setTimeout(() => {
      setMobileMenuOpen(false);
      setMegaOpen(false);
      setSearchFocused(false);
    }, 0);
    return () => window.clearTimeout(t);
  }, [location.pathname, location.search]);

  // Lock body scroll while mobile menu drawer is open
  useEffect(() => {
    if (!mobileMenuOpen) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prev;
    };
  }, [mobileMenuOpen]);

  // Close mobile drawer or mega menu on Escape key or outside click
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setMobileMenuOpen(false);
        setMegaOpen(false);
        setSearchFocused(false);
      }
    };
    const handlePointerDown = (e: MouseEvent) => {
      if (megaWrapRef.current && !megaWrapRef.current.contains(e.target as Node)) {
        setMegaOpen(false);
      }
    };
    document.addEventListener('keydown', handleKeyDown);
    document.addEventListener('mousedown', handlePointerDown);
    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      document.removeEventListener('mousedown', handlePointerDown);
      if (megaCloseTimerRef.current) window.clearTimeout(megaCloseTimerRef.current);
    };
  }, []);

  const openMegaMenu = (fromHover = false) => {
    if (megaCloseTimerRef.current) {
      window.clearTimeout(megaCloseTimerRef.current);
      megaCloseTimerRef.current = null;
    }
    if (fromHover && !megaOpen) {
      megaHoverOpenedAtRef.current = Date.now();
    }
    setMegaOpen(true);
    if (!hoveredCatId && categories[0]) setHoveredCatId(categories[0].id);
  };

  const scheduleCloseMegaMenu = () => {
    if (megaCloseTimerRef.current) window.clearTimeout(megaCloseTimerRef.current);
    megaCloseTimerRef.current = window.setTimeout(() => {
      setMegaOpen(false);
    }, 150);
  };

  const settings = data?.settings;
  const categories = data?.categories || [];
  const products = data?.products || [];
  const topCoupon = data?.featuredCoupons?.[0];

  const activeHoveredCat = useMemo(() => {
    if (!categories.length) return null;
    return categories.find((c) => c.id === hoveredCatId) || categories[0];
  }, [categories, hoveredCatId]);

  const instantSuggestions = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return [];
    return products
      .filter((p) => {
        if (searchCategory !== 'ALL' && p.category !== searchCategory) return false;
        return (
          p.title.toLowerCase().includes(q) ||
          p.brand.toLowerCase().includes(q) ||
          p.sku.toLowerCase().includes(q) ||
          p.category.toLowerCase().includes(q)
        );
      })
      .slice(0, 6);
  }, [products, searchQuery, searchCategory]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (searchQuery.trim()) params.set('q', searchQuery.trim());
    if (searchCategory !== 'ALL') params.set('category', searchCategory);
    setSearchFocused(false);
    navigate(`/shop?${params.toString()}`);
  };

  const tickerText =
    settings?.tickerText ||
    '11.11 MEGA SALE LIVE | Easy Monthly Installments (Min. 25% Down Payment) | Official Manufacturer Warranty | Helpline: +92 329 9931199';

  return (
    <>
    <header className="sticky top-0 z-40 bg-white/74 backdrop-blur-md border-b border-slate-200/70">
      {/* Compact Top Announcement Strip */}
      <div className="bg-[#0F172A]/92 text-white text-[11px]">
        <div className="max-w-7xl mx-auto px-4 flex items-center justify-between gap-4 h-8">
          <div className="overflow-hidden flex-1 min-w-0">
            <div className="animate-marquee whitespace-nowrap flex items-center gap-12 font-medium text-slate-200">
              <span>{tickerText}</span>
              <span aria-hidden="true">{tickerText}</span>
            </div>
          </div>
          <div className="hidden lg:flex items-center gap-4 shrink-0 text-slate-300 border-l border-slate-700/80 pl-4">
            {topCoupon && (
              <span className="inline-flex items-center gap-1.5 text-amber-300 font-semibold whitespace-nowrap">
                <Tag className="w-3 h-3" />
                Use Code <strong className="font-mono text-white">{topCoupon.code}</strong>
              </span>
            )}
            <Link to="/branches" className="hover:text-white transition-colors whitespace-nowrap">
              50+ Showrooms
            </Link>
            <a
              href={`https://wa.me/${settings?.whatsappSupport || '923299931199'}`}
              target="_blank"
              rel="noreferrer"
              className="text-emerald-400 hover:text-white font-semibold flex items-center gap-1 whitespace-nowrap"
            >
              <Phone className="w-3 h-3" />
              {settings?.helplineDisplay || '+92 329 9931199'}
            </a>
          </div>
        </div>
      </div>

      {/* Main Airy Marketplace Header */}
      <div className="max-w-7xl mx-auto px-4 py-3 flex items-center justify-between gap-3 sm:gap-5">
        {/* Left: Brand Wordmark */}
        <div className="flex items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={() => setMobileMenuOpen((v) => !v)}
            aria-label="Open navigation menu"
            aria-expanded={mobileMenuOpen}
            className="lg:hidden min-w-[44px] min-h-[44px] flex items-center justify-center rounded-xl text-slate-700 hover:bg-slate-100 active:bg-slate-200 transition-colors"
          >
            <Menu className="w-5 h-5" />
          </button>
          <Link to="/" className="flex items-center gap-2.5 shrink-0 group">
            <BrandLogo className="w-10 h-10 shrink-0 transition-transform duration-200 group-hover:scale-105" />
            <div className="flex flex-col leading-none">
              <span className="font-display font-extrabold text-lg tracking-tight text-slate-900 whitespace-nowrap">
                al<span className="text-[#2F55FF]">mumtaz</span>
              </span>
              <span className="text-[10px] font-medium text-slate-400 tracking-wide uppercase">
                Electronics PK
              </span>
            </div>
          </Link>
        </div>

        {/* Center: Modern Pill Search Bar */}
        <div ref={searchWrapRef} className="hidden md:block flex-1 max-w-2xl relative">
          <form
            onSubmit={handleSearchSubmit}
            className="flex items-center bg-white/65 border border-slate-200/80 rounded-full pl-3.5 pr-1.5 py-1 focus-within:border-[#2F55FF] focus-within:bg-white/95 focus-within:shadow-sm transition-all"
          >
            <select
              aria-label="Filter search by category"
              value={searchCategory}
              onChange={(e) => setSearchCategory(e.target.value)}
              className="bg-transparent text-xs font-semibold text-slate-600 pr-2 border-r border-slate-200 focus:outline-none max-w-[140px] truncate"
            >
              <option value="ALL">All Items</option>
              {categories.map((cat) => (
                <option key={cat.id} value={cat.name}>
                  {cat.name}
                </option>
              ))}
            </select>
            <input
              type="text"
              value={searchQuery}
              onFocus={() => setSearchFocused(true)}
              onBlur={() => setTimeout(() => setSearchFocused(false), 180)}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search for any appliance, brand, or model (Haier AC, Dawlance, QLED TV)..."
              className="flex-1 bg-transparent px-3.5 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none"
            />
            <button
              type="submit"
              aria-label="Search products"
              className="w-9 h-9 rounded-full bg-[#2F55FF] hover:bg-[#1E40AF] text-white flex items-center justify-center transition-colors shrink-0 shadow-sm shadow-blue-600/20"
            >
              <Search className="w-4 h-4" />
            </button>
          </form>

          {searchFocused && instantSuggestions.length > 0 && (
            <div className="absolute left-0 right-0 top-full mt-2 bg-white border border-slate-200 rounded-2xl shadow-2xl z-50 overflow-hidden">
              <div className="px-4 py-2.5 bg-[#F8FAFC] border-b border-slate-100 text-xs font-semibold text-slate-500 flex items-center justify-between">
                <span>Instant Matches</span>
                <span>{instantSuggestions.length} results</span>
              </div>
              <div className="divide-y divide-slate-100">
                {instantSuggestions.map((p) => (
                  <button
                    key={p.id}
                    type="button"
                    onMouseDown={() => {
                      setSearchFocused(false);
                      navigate(`/product/${p.slug}`);
                    }}
                    className="w-full px-4 py-2.5 flex items-center gap-3 hover:bg-[#F4F6FB] text-left transition-colors"
                  >
                    <div className="w-12 h-10 rounded-lg overflow-hidden border border-slate-200 shrink-0">
                      <ProductArtwork category={p.category} brand={p.brand} title={p.title} imageUrl={p.images[0]} />
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="text-sm font-semibold text-slate-900 truncate">{p.title}</div>
                      <div className="text-xs text-slate-500 flex items-center gap-1.5">
                        <span>{p.brand}</span>
                        <span aria-hidden="true">·</span>
                        <span className="font-mono">{p.sku}</span>
                      </div>
                    </div>
                    <div className="text-right shrink-0">
                      <div className="text-sm font-bold font-mono tabular-nums text-slate-900">
                        {formatPkr(p.salePrice)}
                      </div>
                      {p.discountPercent > 0 && (
                        <div className="text-[11px] line-through text-slate-400 font-mono tabular-nums">
                          {formatPkr(p.regularPrice)}
                        </div>
                      )}
                    </div>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Right: Location + Utility Actions */}
        <div className="flex items-center gap-1.5 sm:gap-2.5 shrink-0">
          <Link
            to="/branches"
            className="hidden xl:flex items-center gap-2 px-3 py-1.5 rounded-xl hover:bg-[#F4F6FB] transition-colors text-left"
          >
            <MapPin className="w-4 h-4 text-[#2F55FF] shrink-0" />
            <div className="leading-tight">
              <div className="text-[10px] text-slate-400 font-medium">Delivering Nationwide</div>
              <div className="text-xs font-bold text-slate-800">50+ PK Showrooms</div>
            </div>
          </Link>

          <Link
            to="/track-order"
            className="hidden lg:flex items-center gap-1.5 px-3 py-2 rounded-full bg-[#EEF2FF] hover:bg-[#E0E7FF] text-[#2F55FF] text-xs font-semibold transition-colors whitespace-nowrap"
          >
            <PackageSearch className="w-3.5 h-3.5" />
            <span>Track Order</span>
          </Link>

          <button
            type="button"
            onClick={() => setCompareDrawerOpen(true)}
            aria-label="Compare appliances"
            className="relative p-2 rounded-full text-slate-700 hover:bg-[#F3F5FA] transition-colors"
          >
            <GitCompareArrows className="w-5 h-5" />
            {compareIds.length > 0 && (
              <span className="absolute -top-0.5 -right-0.5 min-w-[18px] h-[18px] px-1 rounded-full bg-[#2F55FF] text-white text-[10px] font-bold flex items-center justify-center tabular-nums">
                {compareIds.length}
              </span>
            )}
          </button>

          <button
            type="button"
            onClick={() => setWishlistDrawerOpen(true)}
            aria-label="Saved wishlist"
            className="relative p-2 rounded-full text-slate-700 hover:bg-[#F3F5FA] transition-colors"
          >
            <Heart className="w-5 h-5" />
            {wishlist.length > 0 && (
              <span className="absolute -top-0.5 -right-0.5 min-w-[18px] h-[18px] px-1 rounded-full bg-[#E11D48] text-white text-[10px] font-bold flex items-center justify-center tabular-nums">
                {wishlist.length}
              </span>
            )}
          </button>

          <button
            type="button"
            onClick={() => setCartDrawerOpen(true)}
            className="flex items-center gap-2 px-3.5 py-2 rounded-full bg-[#0F172A] hover:bg-[#1E293B] text-white transition-colors shrink-0 shadow-sm"
          >
            <div className="relative">
              <ShoppingCart className="w-4 h-4" />
              {cartCount > 0 && (
                <span className="absolute -top-2 -right-2 min-w-[16px] h-4 px-1 rounded-full bg-[#2F55FF] text-white text-[10px] font-bold flex items-center justify-center tabular-nums">
                  {cartCount}
                </span>
              )}
            </div>
            <div className="hidden sm:flex flex-col items-start leading-tight">
              <span className="text-[10px] text-slate-300 tabular-nums">{cartCount} items</span>
              <span className="text-xs font-bold font-mono tabular-nums">{formatPkr(cartSubtotal)}</span>
            </div>
          </button>
        </div>
      </div>

      {/* Secondary Clean Category Navigation Strip */}
      <div className="hidden lg:block bg-white/55 border-t border-slate-200/60">
        <div className="max-w-7xl mx-auto px-4 flex items-center justify-between gap-4 h-11 relative">
          <div className="flex items-center gap-5 min-w-0">
            {/* All Categories Mega-Menu Trigger */}
            <div
              ref={megaWrapRef}
              className="relative h-full flex items-center"
              onMouseEnter={() => openMegaMenu(true)}
              onMouseLeave={scheduleCloseMegaMenu}
            >
              <button
                type="button"
                aria-expanded={megaOpen}
                aria-haspopup="menu"
                onClick={() => {
                  if (megaOpen && Date.now() - megaHoverOpenedAtRef.current > 250) {
                    setMegaOpen(false);
                  } else {
                    openMegaMenu(false);
                  }
                }}
                className="flex items-center gap-2 text-slate-900 hover:text-[#2F55FF] text-xs font-bold transition-colors whitespace-nowrap pr-4 border-r border-slate-200 cursor-pointer"
              >
                <LayoutGrid className="w-4 h-4 text-[#2F55FF]" />
                <span>All Categories</span>
                <ChevronDown className={`w-3.5 h-3.5 text-slate-400 transition-transform duration-150 ${megaOpen ? 'rotate-180 text-[#2F55FF]' : ''}`} />
              </button>

              {megaOpen && (
                <div
                  className="absolute left-0 top-full pt-2 z-50"
                  onMouseEnter={() => openMegaMenu(false)}
                  onMouseLeave={scheduleCloseMegaMenu}
                >
                <div className="w-[860px] max-w-[calc(100vw-2rem)] bg-white border border-slate-200 rounded-2xl shadow-2xl grid grid-cols-12 overflow-hidden">
                  <div className="col-span-5 bg-[#F8FAFC] border-r border-slate-100 py-2 max-h-[470px] overflow-y-auto">
                    {categories.map((cat) => {
                      const isActive = activeHoveredCat?.id === cat.id;
                      return (
                        <button
                          key={cat.id}
                          type="button"
                          onMouseEnter={() => setHoveredCatId(cat.id)}
                          onClick={() => {
                            setMegaOpen(false);
                            triggerStoreLoader('category');
                            navigate(`/shop?category=${encodeURIComponent(cat.name)}`);
                          }}
                          className={`w-full px-4 py-2.5 flex items-center justify-between text-left text-xs font-medium transition-colors ${
                            isActive
                              ? 'bg-white text-[#2F55FF] font-bold shadow-xs'
                              : 'text-slate-700 hover:bg-white'
                          }`}
                        >
                          <span className="flex items-center gap-2.5 min-w-0">
                            <CategoryIcon name={cat.icon} className="w-4 h-4 shrink-0 text-slate-400" />
                            <span className="truncate">{cat.name}</span>
                          </span>
                          <span className="flex items-center gap-1.5 shrink-0">
                            {cat.promoBadge && (
                              <span
                                className={`text-[10px] font-bold uppercase ${
                                  cat.promoBadge === 'New'
                                    ? 'text-emerald-600'
                                    : cat.promoBadge === 'Top Seller'
                                    ? 'text-[#2F55FF]'
                                    : 'text-[#E11D48]'
                                }`}
                              >
                                {cat.promoBadge}
                              </span>
                            )}
                            <ChevronRight className="w-3.5 h-3.5 text-slate-400" />
                          </span>
                        </button>
                      );
                    })}
                  </div>

                  <div className="col-span-7 p-6 flex flex-col justify-between bg-white">
                    {activeHoveredCat && (
                      <div className="space-y-5">
                        <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                          <div>
                            <h3 className="font-display font-bold text-base text-slate-900">
                              {activeHoveredCat.name}
                            </h3>
                            <p className="text-xs text-slate-500 mt-0.5">
                              {activeHoveredCat.displayCount}+ official warranty items available
                            </p>
                          </div>
                          <button
                            type="button"
                            onClick={() => {
                              setMegaOpen(false);
                              triggerStoreLoader('category');
                              navigate(`/shop?category=${encodeURIComponent(activeHoveredCat.name)}`);
                            }}
                            className="text-xs font-semibold text-[#2F55FF] hover:underline"
                          >
                            View All
                          </button>
                        </div>

                        <div>
                          <div className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2.5">
                            Subcategories
                          </div>
                          <div className="grid grid-cols-2 gap-2">
                            {activeHoveredCat.subcategories.map((sub) => (
                              <button
                                key={sub}
                                type="button"
                                onClick={() => {
                                  setMegaOpen(false);
                                  triggerStoreLoader('category');
                                  navigate(
                                    `/shop?category=${encodeURIComponent(activeHoveredCat.name)}&q=${encodeURIComponent(sub.split(' ')[0])}`
                                  );
                                }}
                                className="text-left text-xs text-slate-700 hover:text-[#2F55FF] py-1 transition-colors truncate"
                              >
                                {sub}
                              </button>
                            ))}
                          </div>
                        </div>

                        <div>
                          <div className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2.5">
                            Official Brand Stores
                          </div>
                          <div className="flex flex-wrap gap-2">
                            {activeHoveredCat.brands.map((brand) => (
                              <button
                                key={brand}
                                type="button"
                                onClick={() => {
                                  setMegaOpen(false);
                                  triggerStoreLoader('category');
                                  navigate(
                                    `/shop?category=${encodeURIComponent(activeHoveredCat.name)}&brand=${encodeURIComponent(brand)}`
                                  );
                                }}
                                className="px-3 py-1.5 text-xs font-semibold text-slate-700 bg-[#F3F5FA] hover:bg-[#2F55FF] hover:text-white rounded-full transition-colors"
                              >
                                {brand}
                              </button>
                            ))}
                          </div>
                        </div>
                      </div>
                    )}

                    <div className="pt-4 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
                      <span>Official Brand Warranty · Cash &amp; Easy EMI at Checkout</span>
                      <Link
                        to="/shop"
                        onClick={() => setMegaOpen(false)}
                        className="font-semibold text-[#2F55FF] hover:underline"
                      >
                        Browse All
                      </Link>
                    </div>
                  </div>
                </div>
                </div>
              )}
            </div>

            <nav className="flex items-center gap-5 overflow-x-auto no-scrollbar text-[13px] font-medium text-slate-600">
              <Link to="/" className="hover:text-[#2F55FF] transition-colors whitespace-nowrap shrink-0">
                Home
              </Link>
              <Link to="/shop" className="hover:text-[#2F55FF] transition-colors whitespace-nowrap shrink-0">
                Shop All
              </Link>
              <Link
                to="/shop?category=Air%20Conditioners"
                onClick={() => triggerStoreLoader('category')}
                className="hover:text-[#2F55FF] transition-colors whitespace-nowrap shrink-0"
              >
                Inverter ACs
              </Link>
              <Link
                to="/shop?category=Refrigerators%20%26%20Deep%20Freezers"
                onClick={() => triggerStoreLoader('category')}
                className="hover:text-[#2F55FF] transition-colors whitespace-nowrap shrink-0"
              >
                Refrigerators
              </Link>
              <Link
                to="/shop?category=LED%20TVs%20%26%20Audio"
                onClick={() => triggerStoreLoader('category')}
                className="hover:text-[#2F55FF] transition-colors whitespace-nowrap shrink-0"
              >
                4K QLED TVs
              </Link>
              <Link
                to="/shop?category=Vehicles%20%2F%20Electric%20Scooters"
                onClick={() => triggerStoreLoader('category')}
                className="hover:text-[#2F55FF] transition-colors whitespace-nowrap shrink-0"
              >
                E-Scooters
              </Link>
              <Link to="/branches" className="hover:text-[#2F55FF] transition-colors whitespace-nowrap shrink-0">
                Branches
              </Link>
              <Link to="/careers" className="hover:text-[#2F55FF] transition-colors whitespace-nowrap shrink-0">
                Careers
              </Link>
              <Link to="/contact" className="hover:text-[#2F55FF] transition-colors whitespace-nowrap shrink-0">
                Contact Us
              </Link>
            </nav>
          </div>

          {/* Right Highlight Links */}
          <div className="flex items-center gap-3 shrink-0">
            <Link
              to="/shop?sale=1"
              className="inline-flex items-center gap-1 text-xs font-bold text-[#E11D48] hover:underline whitespace-nowrap"
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>Best Deals</span>
            </Link>
          </div>
        </div>
      </div>

      {/* Mobile Pill Search Bar */}
      <div className="md:hidden px-4 pb-3">
        <form
          onSubmit={handleSearchSubmit}
          className="flex items-center bg-[#F3F5FA] border border-slate-200 rounded-full pl-3.5 pr-1 py-1"
        >
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search ACs, Fridges, QLED TVs, Scooters..."
            className="flex-1 bg-transparent py-1.5 text-sm text-slate-900 focus:outline-none"
          />
          <button
            type="submit"
            aria-label="Search catalog"
            className="w-8 h-8 rounded-full bg-[#2F55FF] text-white flex items-center justify-center"
          >
            <Search className="w-4 h-4" />
          </button>
        </form>
      </div>
    </header>

      {/* Mobile Navigation Drawer — Rendered Outside <header> so backdrop-blur never clips fixed positioning */}
      {mobileMenuOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Navigation menu"
          className="fixed inset-0 z-[70] lg:hidden flex h-[100dvh] w-screen"
        >
          <div
            className="fixed inset-0 bg-slate-950/55 backdrop-blur-[2px]"
            onClick={() => setMobileMenuOpen(false)}
          />
          <div className="relative w-80 max-w-[85vw] bg-white h-full shadow-2xl flex flex-col z-10 overflow-hidden">
            <div className="p-4 border-b border-slate-100 flex items-center justify-between shrink-0">
              <div className="flex items-center gap-2">
                <BrandLogo className="w-8 h-8 shrink-0" />
                <span className="font-display font-extrabold text-base text-slate-900">
                  al<span className="text-[#2F55FF]">mumtaz</span> Electronics
                </span>
              </div>
              <button
                type="button"
                onClick={() => setMobileMenuOpen(false)}
                aria-label="Close navigation menu"
                className="min-w-[40px] min-h-[40px] flex items-center justify-center rounded-xl text-slate-500 hover:bg-slate-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto overscroll-contain p-4 space-y-5">
              <div className="space-y-1">
                {[
                  { label: 'Best Deals & 11.11 Sale', to: '/shop?sale=1', highlight: 'text-[#E11D48] font-bold' },
                  { label: 'Home', to: '/' },
                  { label: 'Shop All Appliances', to: '/shop' },
                  { label: 'Track Order', to: '/track-order' },
                  { label: 'Our Branches (50+ Showrooms)', to: '/branches' },
                  { label: 'Careers (Apply Online)', to: '/careers' },
                  { label: 'Customer Feedback', to: '/feedback' },
                  { label: "FAQ's", to: '/faq' },
                  { label: 'About Us', to: '/about' },
                  { label: 'Contact Us', to: '/contact' },
                ].map((link) => (
                  <Link
                    key={link.to}
                    to={link.to}
                    onClick={() => setMobileMenuOpen(false)}
                    className={`block px-3 py-2.5 rounded-xl text-sm hover:bg-[#F3F5FA] ${link.highlight || 'text-slate-800 font-medium'}`}
                  >
                    {link.label}
                  </Link>
                ))}
              </div>
              <div className="border-t border-slate-100 pt-4">
                <div className="px-3 text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">
                  All Categories
                </div>
                <div className="space-y-1">
                  {categories.map((cat) => (
                    <Link
                      key={cat.id}
                      to={`/shop?category=${encodeURIComponent(cat.name)}`}
                      onClick={() => {
                        setMobileMenuOpen(false);
                        triggerStoreLoader('category');
                      }}
                      className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-sm text-slate-700 hover:bg-[#F3F5FA]"
                    >
                      <CategoryIcon name={cat.icon} className="w-4 h-4 text-[#2F55FF]" />
                      <span className="truncate">{cat.name}</span>
                    </Link>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
