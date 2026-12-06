import React, { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Compass, Filter, RotateCcw, Search, SlidersHorizontal } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { ProductCard } from '../components/ProductCard';
import { ManufacturerBrandLogo } from '../components/ManufacturerBrandLogo';
import { ApplianceAdvisor } from '../components/ApplianceAdvisor';
import { triggerStoreLoader } from '../components/FirstVisitSplash';
import { ScrollReveal } from '../components/ScrollReveal';
import { formatPkr } from '../utils/format';

export const ShopPage: React.FC = () => {
  const { data } = useStore();
  const [searchParams, setSearchParams] = useSearchParams();

  const initialCategory = searchParams.get('category') || 'ALL';
  const initialBrand = searchParams.get('brand') || '';
  const initialQuery = searchParams.get('q') || '';
  const initialSale = searchParams.get('sale') === '1';

  const [selectedCategory, setSelectedCategory] = useState(initialCategory);
  const [selectedBrands, setSelectedBrands] = useState<string[]>(initialBrand ? [initialBrand] : []);
  const [searchQuery, setSearchQuery] = useState(initialQuery);
  const [maxPrice, setMaxPrice] = useState(1000000);
  const [inStockOnly, setInStockOnly] = useState(false);
  const [saleOnly, setSaleOnly] = useState(initialSale);
  const [sortBy, setSortBy] = useState<'popularity' | 'rating' | 'latest' | 'price_asc' | 'price_desc'>('popularity');
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);
  const [advisorOpen, setAdvisorOpen] = useState(false);

  const products = data?.products || [];
  const categories = data?.categories || [];
  const brands = data?.brands || [];

  // Keep filter state synchronized when navigating between categories from Header/Home
  useEffect(() => {
    const urlCat = searchParams.get('category') || 'ALL';
    const urlBrand = searchParams.get('brand') || '';
    const urlQ = searchParams.get('q') || '';
    const urlSale = searchParams.get('sale') === '1';
    const t = window.setTimeout(() => {
      setSelectedCategory(urlCat);
      setSelectedBrands(urlBrand ? [urlBrand] : []);
      setSearchQuery(urlQ);
      setSaleOnly(urlSale);
    }, 0);
    return () => window.clearTimeout(t);
  }, [searchParams]);

  const handleSelectCategory = (catName: string) => {
    triggerStoreLoader('category');
    setSelectedCategory(catName);
    const next = new URLSearchParams(searchParams);
    if (catName === 'ALL') {
      next.delete('category');
    } else {
      next.set('category', catName);
    }
    setSearchParams(next);
  };

  const toggleBrand = (brandName: string) => {
    setSelectedBrands((prev) =>
      prev.includes(brandName) ? prev.filter((b) => b !== brandName) : [...prev, brandName]
    );
  };

  const resetFilters = () => {
    setSelectedCategory('ALL');
    setSelectedBrands([]);
    setSearchQuery('');
    setMaxPrice(1000000);
    setInStockOnly(false);
    setSaleOnly(false);
    setSortBy('popularity');
    setSearchParams({});
  };

  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const list = products.filter((p) => {
      if (selectedCategory !== 'ALL' && p.category !== selectedCategory) return false;
      if (selectedBrands.length > 0 && !selectedBrands.includes(p.brand)) return false;
      if (p.salePrice > maxPrice) return false;
      if (inStockOnly && p.stockStatus !== 'In Stock') return false;
      if (saleOnly && p.discountPercent <= 0) return false;
      if (q) {
        const hay = `${p.title} ${p.sku} ${p.brand} ${p.category} ${p.subcategory}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    const sorted = [...list];
    if (sortBy === 'price_asc') sorted.sort((a, b) => a.salePrice - b.salePrice);
    else if (sortBy === 'price_desc') sorted.sort((a, b) => b.salePrice - a.salePrice);
    else if (sortBy === 'rating') sorted.sort((a, b) => b.rating - a.rating);
    else if (sortBy === 'latest') sorted.reverse();
    else sorted.sort((a, b) => b.discountPercent - a.discountPercent);
    return sorted;
  }, [products, selectedCategory, selectedBrands, maxPrice, inStockOnly, saleOnly, searchQuery, sortBy]);

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-6 border-b border-slate-200">
        <div>
          {selectedBrands.length === 1 && (
            <div className="mb-2">
              <ManufacturerBrandLogo brand={selectedBrands[0]} size="lg" showTagline />
            </div>
          )}
          <h1 className="font-display font-extrabold text-2xl sm:text-3xl text-slate-900">
            {saleOnly
              ? '11.11 Mega Electronics Sale'
              : selectedCategory !== 'ALL'
              ? selectedCategory
              : selectedBrands.length === 1
              ? `${selectedBrands[0]} Official Appliances`
              : 'Shop All Appliances'}
          </h1>
          <p className="text-sm text-slate-500 mt-1 tabular-nums">
            Showing {filteredProducts.length} genuine appliances with official warranty &amp; easy installments.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={() => setAdvisorOpen((v) => !v)}
            aria-expanded={advisorOpen}
            className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-lg border text-xs font-semibold transition-colors ${
              advisorOpen
                ? 'bg-[#2F55FF] text-white border-[#2F55FF]'
                : 'bg-white/75 backdrop-blur-xs border-white/85 text-slate-800 hover:border-[#2F55FF]'
            }`}
          >
            <Compass className="w-4 h-4" />
            <span>Room Sizing Advisor</span>
          </button>

          <button
            type="button"
            onClick={() => setMobileFiltersOpen((v) => !v)}
            className="lg:hidden inline-flex items-center gap-2 px-3.5 py-2 rounded-lg bg-white/65 backdrop-blur-xs border border-white/80 text-xs font-semibold text-slate-800"
          >
            <SlidersHorizontal className="w-4 h-4" />
            Filters
          </button>

          <select
            aria-label="Sort products"
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as typeof sortBy)}
            className="px-3.5 py-2 rounded-lg bg-white/65 backdrop-blur-xs border border-white/80 text-xs font-semibold text-slate-800 focus:border-[#2563EB] focus:outline-none"
          >
            <option value="popularity">Sort: Popularity</option>
            <option value="rating">Sort: Highest Rated</option>
            <option value="latest">Sort: Latest Arrivals</option>
            <option value="price_asc">Price: Low to High</option>
            <option value="price_desc">Price: High to Low</option>
          </select>
        </div>
      </div>

      {advisorOpen && (
        <div className="mt-5">
          <ApplianceAdvisor
            onApplyRecommendation={({ category, query }) => {
              setSelectedCategory(category);
              setSearchQuery(query || '');
              const next = new URLSearchParams();
              next.set('category', category);
              if (query) next.set('q', query);
              setSearchParams(next);
            }}
          />
        </div>
      )}

      <div className="mt-6 grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Sidebar Filters */}
        <aside
          className={`lg:col-span-3 bg-white/58 backdrop-blur-sm rounded-xl border border-white/80 shadow-xs p-5 space-y-6 ${
            mobileFiltersOpen ? 'block' : 'hidden lg:block'
          }`}
        >
          <div className="flex items-center justify-between">
            <h2 className="font-display font-bold text-sm text-slate-900 flex items-center gap-2">
              <Filter className="w-4 h-4 text-[#D32F2F]" />
              Filter Catalog
            </h2>
            <button
              type="button"
              onClick={resetFilters}
              className="text-xs font-semibold text-[#2563EB] hover:underline flex items-center gap-1"
            >
              <RotateCcw className="w-3 h-3" />
              Reset
            </button>
          </div>

          {/* Search inside catalog */}
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1.5">Search Model / SKU</label>
            <div className="relative">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="e.g., HSU-18HFCS, Dawlance"
                className="w-full pl-9 pr-3 py-2 rounded-lg border border-slate-300 text-xs focus:border-[#2563EB] focus:outline-none"
              />
            </div>
          </div>

          {/* Price Range Slider (₨ 0 – ₨ 1,000,000) */}
          <div>
            <div className="flex items-center justify-between text-xs mb-1.5">
              <span className="font-semibold text-slate-600">Max Price</span>
              <span className="font-mono font-bold text-[#D32F2F] tabular-nums">{formatPkr(maxPrice)}</span>
            </div>
            <input
              type="range"
              min={10000}
              max={1000000}
              step={10000}
              value={maxPrice}
              onChange={(e) => setMaxPrice(Number(e.target.value))}
              className="w-full accent-[#D32F2F]"
            />
            <div className="flex justify-between text-[11px] font-mono text-slate-400 mt-1">
              <span>PKR 0</span>
              <span>PKR 1,000,000</span>
            </div>
          </div>

          {/* Quick Toggles */}
          <div className="space-y-2 border-t border-slate-100 pt-4">
            <label className="flex items-center gap-2 text-xs font-medium text-slate-700 cursor-pointer">
              <input
                type="checkbox"
                checked={inStockOnly}
                onChange={(e) => setInStockOnly(e.target.checked)}
                className="rounded border-slate-300 text-[#D32F2F]"
              />
              In Stock Only
            </label>
            <label className="flex items-center gap-2 text-xs font-medium text-slate-700 cursor-pointer">
              <input
                type="checkbox"
                checked={saleOnly}
                onChange={(e) => setSaleOnly(e.target.checked)}
                className="rounded border-slate-300 text-[#D32F2F]"
              />
              11.11 Sale &amp; Discounted Deals
            </label>
          </div>

          {/* Category Filter */}
          <div className="border-t border-slate-100 pt-4">
            <div className="text-xs font-semibold text-slate-600 mb-2">Categories</div>
            <div className="space-y-1 max-h-56 overflow-y-auto pr-1">
              <button
                type="button"
                onClick={() => handleSelectCategory('ALL')}
                className={`w-full text-left px-2.5 py-1.5 rounded-md text-xs transition-colors ${
                  selectedCategory === 'ALL'
                    ? 'bg-[#0F172A] text-white font-semibold'
                    : 'text-slate-700 hover:bg-slate-100'
                }`}
              >
                All Categories ({products.length})
              </button>
              {categories.map((cat) => (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => handleSelectCategory(cat.name)}
                  className={`w-full text-left px-2.5 py-1.5 rounded-md text-xs transition-colors flex items-center justify-between ${
                    selectedCategory === cat.name
                      ? 'bg-[#D32F2F] text-white font-semibold'
                      : 'text-slate-700 hover:bg-slate-100'
                  }`}
                >
                  <span className="truncate">{cat.name}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Brand Checkboxes with Real Brand Marks */}
          <div className="border-t border-slate-100 pt-4">
            <div className="text-xs font-semibold text-slate-600 mb-2">Brands ({brands.length})</div>
            <div className="grid grid-cols-1 gap-1.5 max-h-60 overflow-y-auto pr-1">
              {brands.map((brand) => (
                <label
                  key={brand.id}
                  className="flex items-center gap-2 text-xs text-slate-700 cursor-pointer hover:text-slate-900 py-0.5"
                >
                  <input
                    type="checkbox"
                    checked={selectedBrands.includes(brand.name)}
                    onChange={() => toggleBrand(brand.name)}
                    className="rounded border-slate-300 text-[#2563EB] shrink-0"
                  />
                  <ManufacturerBrandLogo brand={brand.name} size="xs" />
                </label>
              ))}
            </div>
          </div>
        </aside>

        {/* Product Grid */}
        <div className="lg:col-span-9">
          {filteredProducts.length === 0 ? (
            <ScrollReveal variant="zoom">
              <div className="bg-white/60 backdrop-blur-sm rounded-xl border border-white/80 p-12 text-center space-y-3 shadow-xs">
                <p className="font-display font-bold text-slate-900">No appliances matched your filters</p>
                <p className="text-sm text-slate-600">Try widening your price range or clearing selected brand filters.</p>
                <button
                  type="button"
                  onClick={resetFilters}
                  className="btn-sheen px-4 py-2 rounded-lg bg-[#0F172A] text-white text-xs font-semibold"
                >
                  Reset All Filters
                </button>
              </div>
            </ScrollReveal>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-5">
              {filteredProducts.map((p) => (
                <ProductCard key={p.id} product={p} />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
