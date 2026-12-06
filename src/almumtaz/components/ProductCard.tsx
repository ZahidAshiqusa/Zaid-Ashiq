import React, { useRef } from 'react';
import { Link } from 'react-router-dom';
import { Eye, GitCompareArrows, Heart, ShoppingCart, Star, Zap } from 'lucide-react';
import type { Product } from '../types';
import { useStore } from '../context/StoreContext';
import { formatPkr } from '../utils/format';
import { ProductArtwork } from './ProductArtwork';
import { ManufacturerBrandLogo } from './ManufacturerBrandLogo';
import { extractVariantCornerTag, resolveVariantImage } from '../utils/variantCorner';

interface ProductCardProps {
  product: Product;
}

export const ProductCard: React.FC<ProductCardProps> = ({ product }) => {
  const {
    addToCart,
    buyNow,
    wishlist,
    toggleWishlist,
    compareIds,
    toggleCompare,
    setQuickViewProduct,
  } = useStore();

  const cardRef = useRef<HTMLElement | null>(null);
  const glareRef = useRef<HTMLDivElement | null>(null);

  const isWishlisted = wishlist.includes(product.id);
  const isCompared = compareIds.includes(product.id);
  const isSoldOut = product.stockStatus === 'Sold Out';
  const defaultVariant = product.variants[0]?.options[0] || '';
  const cornerSpecTag = extractVariantCornerTag(product);
  const primaryImage = resolveVariantImage(product);

  const handlePointerMove = (e: React.PointerEvent<HTMLElement>) => {
    if (e.pointerType !== 'mouse') return;
    const card = cardRef.current;
    if (!card) return;
    const rect = card.getBoundingClientRect();
    const px = (e.clientX - rect.left) / Math.max(1, rect.width);
    const py = (e.clientY - rect.top) / Math.max(1, rect.height);
    const rotY = (px - 0.5) * 6.5;
    const rotX = (0.5 - py) * 5.5;
    card.style.transform = `perspective(850px) rotateX(${rotX.toFixed(2)}deg) rotateY(${rotY.toFixed(2)}deg) translate3d(0, -3px, 0)`;
    if (glareRef.current) {
      glareRef.current.style.opacity = '1';
      glareRef.current.style.background = `radial-gradient(circle at ${(px * 100).toFixed(1)}% ${(py * 100).toFixed(1)}%, rgba(47,85,255,0.09) 0%, rgba(255,255,255,0) 62%)`;
    }
  };

  const handlePointerLeave = () => {
    if (cardRef.current) {
      cardRef.current.style.transform = 'perspective(850px) rotateX(0deg) rotateY(0deg) translate3d(0, 0, 0)';
    }
    if (glareRef.current) {
      glareRef.current.style.opacity = '0';
    }
  };

  return (
    <article
      ref={cardRef}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      className="group relative bg-white/86 rounded-xl border border-white/90 shadow-xs hover:bg-white hover:border-[#2F55FF]/40 hover:shadow-lg hover:shadow-blue-950/10 transition-[transform,box-shadow,border-color,background-color] duration-200 ease-out flex flex-col p-2"
    >
      {/* Subtle Pointer-Tracked Specular Glare */}
      <div
        ref={glareRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 rounded-xl opacity-0 transition-opacity duration-200 z-0"
      />

      {/* Compact Translucent Product Image Canvas */}
      <div className="relative z-10 aspect-[4/3] rounded-lg bg-white/40 overflow-hidden">
        <Link
          to={`/product/${product.slug}`}
          className="block w-full h-full transition-transform duration-300 ease-out group-hover:scale-[1.06]"
        >
          <ProductArtwork
            category={product.category}
            brand={product.brand}
            title={product.title}
            imageUrl={primaryImage}
            variantBadge={cornerSpecTag}
            showBrandCorner
          />
        </Link>

        {/* Top-Left Compact Deal Tag */}
        <div className="absolute top-1.5 left-1.5 z-20 flex items-center gap-1">
          {isSoldOut ? (
            <span className="px-2 py-0.5 rounded-full bg-slate-900 text-white text-[9px] font-bold">
              Sold out
            </span>
          ) : product.discountPercent > 0 ? (
            <span className="px-2 py-0.5 rounded-full bg-[#E11D48] text-white text-[9px] font-bold font-mono tabular-nums shadow-xs">
              -{product.discountPercent}%
            </span>
          ) : product.badges[0] ? (
            <span className="px-2 py-0.5 rounded-full bg-[#2F55FF] text-white text-[9px] font-bold shadow-xs">
              {product.badges[0]}
            </span>
          ) : null}
        </div>

        {/* Floating Compact Action Icons */}
        <div className="absolute top-1.5 right-1.5 z-20 flex flex-col gap-1">
          <button
            type="button"
            onClick={() => toggleWishlist(product.id)}
            aria-label="Toggle wishlist"
            className={`w-6 h-6 sm:w-7 sm:h-7 rounded-full flex items-center justify-center shadow-xs transition-all active:scale-90 ${
              isWishlisted
                ? 'bg-[#E11D48] text-white'
                : 'bg-white/95 text-slate-600 hover:text-[#E11D48] hover:scale-110'
            }`}
          >
            <Heart className="w-3 h-3" fill={isWishlisted ? 'currentColor' : 'none'} />
          </button>
          <button
            type="button"
            onClick={() => toggleCompare(product.id)}
            aria-label="Compare product"
            className={`w-6 h-6 sm:w-7 sm:h-7 rounded-full flex items-center justify-center shadow-xs transition-all active:scale-90 opacity-100 sm:opacity-0 sm:group-hover:opacity-100 ${
              isCompared
                ? 'bg-[#2F55FF] text-white'
                : 'bg-white/95 text-slate-600 hover:text-[#2F55FF] hover:scale-110'
            }`}
          >
            <GitCompareArrows className="w-3 h-3" />
          </button>
          <button
            type="button"
            onClick={() => setQuickViewProduct(product)}
            aria-label="Quick view product"
            className="w-6 h-6 sm:w-7 sm:h-7 rounded-full bg-white/95 text-slate-600 hover:text-slate-900 hover:scale-110 flex items-center justify-center shadow-xs transition-all active:scale-90 opacity-100 sm:opacity-0 sm:group-hover:opacity-100"
          >
            <Eye className="w-3 h-3" />
          </button>
        </div>
      </div>

      {/* Product Details */}
      <div className="relative z-10 pt-2 px-1 pb-0.5 flex flex-col flex-1 justify-between gap-2">
        <div className="space-y-1">
          <Link
            to={`/product/${product.slug}`}
            className="block font-display font-semibold text-[11.5px] sm:text-[12px] text-slate-900 group-hover:text-[#2F55FF] line-clamp-2 leading-snug min-h-[2rem] transition-colors"
          >
            {product.title}
          </Link>

          {/* Rating & Real Brand Logo Row */}
          <div className="flex items-center justify-between gap-1.5 text-[10px] text-slate-500">
            <div className="flex items-center gap-0.5 shrink-0">
              <div className="flex items-center text-[#2F55FF]">
                {Array.from({ length: 5 }).map((_, i) => (
                  <Star
                    key={i}
                    className={`w-2.5 h-2.5 ${i < Math.round(product.rating) ? 'fill-current' : 'text-slate-200'}`}
                  />
                ))}
              </div>
              <span className="font-semibold text-slate-600 tabular-nums ml-0.5">{product.rating.toFixed(1)}</span>
            </div>
            <ManufacturerBrandLogo brand={product.brand} size="xs" />
          </div>
        </div>

        <div className="space-y-1.5 pt-0.5">
          {product.callForPrice ? (
            <div className="text-[11px] font-bold text-[#E11D48]">Call for Live Price</div>
          ) : (
            <div className="flex items-baseline gap-1.5 flex-wrap">
              <span className="font-mono font-extrabold text-[12.5px] sm:text-[13px] text-slate-900 tabular-nums">
                {product.priceRangeText ? product.priceRangeText.replace(/₨/g, 'PKR') : formatPkr(product.salePrice)}
              </span>
              {product.discountPercent > 0 && (
                <span className="font-mono text-[10px] text-slate-400 line-through tabular-nums">
                  {formatPkr(product.regularPrice)}
                </span>
              )}
            </div>
          )}

          <div className="grid grid-cols-2 gap-1 pt-0.5">
            <button
              type="button"
              disabled={isSoldOut}
              onClick={() => addToCart(product, defaultVariant)}
              className="flex items-center justify-center gap-1 px-1.5 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 active:scale-[0.96] disabled:bg-slate-200 text-slate-800 text-[10px] font-semibold transition-all whitespace-nowrap disabled:opacity-50"
            >
              <ShoppingCart className="w-3 h-3" />
              <span>{isSoldOut ? 'Sold Out' : 'Add'}</span>
            </button>
            <button
              type="button"
              disabled={isSoldOut}
              onClick={() => buyNow(product, defaultVariant, 'checkout')}
              className="btn-sheen flex items-center justify-center gap-1 px-1.5 py-1.5 rounded-lg bg-[#2F55FF] hover:bg-[#1E40AF] active:scale-[0.96] text-white text-[10px] font-semibold transition-all whitespace-nowrap disabled:opacity-50"
            >
              <Zap className="w-3 h-3" />
              <span>Buy Now</span>
            </button>
          </div>
        </div>
      </div>
    </article>
  );
};
