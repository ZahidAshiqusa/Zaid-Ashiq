import React, { useEffect, useMemo, useState } from 'react';
import { ChevronLeft, ChevronRight, Maximize2, X, ZoomIn } from 'lucide-react';
import type { Product } from '../types';
import { ManufacturerBrandLogo } from './ManufacturerBrandLogo';
import { resolveCategoryPhoto } from './ProductArtwork';

interface StudioImageGalleryProps {
  product: Product;
  activeImageUrl: string;
  cornerTag: string;
  selectedVariants: Record<string, string>;
  onSelectVariantOption: (label: string, option: string) => void;
}

export const StudioImageGallery: React.FC<StudioImageGalleryProps> = ({
  product,
  activeImageUrl,
  cornerTag,
  selectedVariants,
  onSelectVariantOption,
}) => {
  const [zoomActive, setZoomActive] = useState(false);
  const [zoomOrigin, setZoomOrigin] = useState({ x: 50, y: 50 });
  const [lightboxOpen, setLightboxOpen] = useState(false);

  const gallerySlides = useMemo(() => {
    const entries: Array<{ label: string; url: string; variantOpt?: string }> = [];
    const seenUrls = new Set<string>();

    if (activeImageUrl) {
      seenUrls.add(activeImageUrl);
      entries.push({ label: cornerTag || product.title, url: activeImageUrl });
    }

    for (const [opt, url] of Object.entries(product.variantImages || {})) {
      if (url && !seenUrls.has(url)) {
        seenUrls.add(url);
        entries.push({
          label: opt.replace(/\s*\(PKR[^)]+\)/i, ''),
          url,
          variantOpt: opt,
        });
      }
    }

    for (const imgUrl of product.images || []) {
      if (imgUrl && !seenUrls.has(imgUrl)) {
        seenUrls.add(imgUrl);
        entries.push({ label: product.title, url: imgUrl });
      }
    }

    if (entries.length === 0) {
      const fallback = resolveCategoryPhoto(product.category, product.title);
      if (fallback) entries.push({ label: product.title, url: fallback });
    }

    return entries;
  }, [activeImageUrl, cornerTag, product]);

  const [lightboxIdx, setLightboxIdx] = useState(0);

  useEffect(() => {
    const t = window.setTimeout(() => setLightboxIdx(0), 0);
    return () => window.clearTimeout(t);
  }, [product.id, activeImageUrl]);

  useEffect(() => {
    if (!lightboxOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setLightboxOpen(false);
      if (e.key === 'ArrowRight' && gallerySlides.length > 1) {
        setLightboxIdx((i) => (i + 1) % gallerySlides.length);
      }
      if (e.key === 'ArrowLeft' && gallerySlides.length > 1) {
        setLightboxIdx((i) => (i - 1 + gallerySlides.length) % gallerySlides.length);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [lightboxOpen, gallerySlides.length]);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = Math.max(0, Math.min(100, ((e.clientX - rect.left) / Math.max(1, rect.width)) * 100));
    const y = Math.max(0, Math.min(100, ((e.clientY - rect.top) / Math.max(1, rect.height)) * 100));
    setZoomOrigin({ x, y });
  };

  const mainUrl = gallerySlides[0]?.url || activeImageUrl || resolveCategoryPhoto(product.category, product.title) || '';
  const variantThumbnailEntries = Object.entries(product.variantImages || {});
  const lightboxSlide = gallerySlides[lightboxIdx] || gallerySlides[0];

  return (
    <>
      <div className="space-y-4">
        <div
          className="relative aspect-[4/3] rounded-xl overflow-hidden bg-white/55 border border-slate-200/70 group cursor-zoom-in select-none"
          onMouseEnter={() => setZoomActive(true)}
          onMouseLeave={() => setZoomActive(false)}
          onMouseMove={handleMouseMove}
          onClick={() => {
            setLightboxIdx(0);
            setLightboxOpen(true);
          }}
        >
          {mainUrl && (
            <img
              src={mainUrl}
              alt={product.title}
              referrerPolicy="no-referrer"
              style={{
                transformOrigin: `${zoomOrigin.x.toFixed(1)}% ${zoomOrigin.y.toFixed(1)}%`,
                transform: zoomActive ? 'scale(1.65)' : 'scale(1)',
              }}
              className="w-full h-full object-cover object-center transition-transform duration-150 ease-out"
            />
          )}

          {/* Subtle Bottom Contrast Scrim */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-slate-950/60 via-slate-950/20 to-transparent"
          />

          {/* Top-Left Live Variant Stamp */}
          {cornerTag && (
            <div className="pointer-events-none absolute bottom-3 left-3 z-10 px-3 py-1.5 rounded-lg bg-slate-950/88 text-white font-mono font-extrabold text-xs tracking-wide border border-white/25 shadow-md">
              {cornerTag}
            </div>
          )}

          {/* Opposite-Corner Brand Emblem */}
          {product.brand && (
            <div className="pointer-events-none absolute bottom-3 right-3 z-10 px-2.5 py-1 rounded-lg bg-white/95 border border-white shadow-sm">
              <ManufacturerBrandLogo brand={product.brand} size="sm" />
            </div>
          )}

          {/* Top-Right Magnify / Fullscreen Action Button */}
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              setLightboxIdx(0);
              setLightboxOpen(true);
            }}
            aria-label="Open full-screen studio photo zoom"
            className="absolute top-3 right-3 z-10 inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-white/92 hover:bg-white text-slate-800 text-[11px] font-semibold border border-slate-200/80 shadow-xs transition-colors"
          >
            <ZoomIn className="w-3.5 h-3.5 text-[#2F55FF]" />
            <span className="hidden sm:inline">Hover to Zoom · Expand</span>
            <Maximize2 className="w-3 h-3 sm:hidden" />
          </button>
        </div>

        {/* Variant Photo Strip */}
        {variantThumbnailEntries.length > 0 && product.variants[0] && (
          <div className="flex items-center gap-2.5 overflow-x-auto pb-1">
            {variantThumbnailEntries.map(([optLabel, imgUrl]) => {
              const variantGroup = product.variants[0];
              const isSelected = (selectedVariants[variantGroup.label] || variantGroup.options[0]) === optLabel;
              return (
                <button
                  key={optLabel}
                  type="button"
                  onClick={() => onSelectVariantOption(variantGroup.label, optLabel)}
                  className={`group shrink-0 flex items-center gap-2 p-1.5 pr-3 rounded-xl border transition-all ${
                    isSelected
                      ? 'bg-[#EEF2FF] border-[#2F55FF] shadow-xs'
                      : 'bg-white/80 border-slate-200 hover:border-slate-400'
                  }`}
                >
                  <img
                    src={imgUrl}
                    alt={optLabel}
                    referrerPolicy="no-referrer"
                    className="w-11 h-9 rounded-lg object-cover border border-slate-200/80"
                  />
                  <span className="text-[11px] font-semibold text-slate-800 whitespace-nowrap max-w-[150px] truncate">
                    {optLabel.replace(/\s*\(PKR[^)]+\)/i, '')}
                  </span>
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* Full-Screen High-Resolution Studio Lightbox */}
      {lightboxOpen && lightboxSlide && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`Studio photograph viewer for ${product.title}`}
          className="fixed inset-0 z-50 bg-slate-950/88 flex flex-col items-center justify-center p-4 sm:p-8"
          onClick={() => setLightboxOpen(false)}
        >
          <div
            className="w-full max-w-4xl bg-white rounded-2xl overflow-hidden shadow-2xl border border-slate-200"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-5 py-3.5 bg-[#0F172A] text-white flex items-center justify-between gap-4">
              <div className="min-w-0">
                <div className="font-display font-bold text-sm truncate">{product.title}</div>
                <div className="text-[11px] text-slate-300 font-mono truncate">
                  {product.brand} · {product.sku} · {lightboxSlide.label}
                </div>
              </div>
              <button
                type="button"
                onClick={() => setLightboxOpen(false)}
                aria-label="Close studio lightbox"
                className="p-1.5 rounded-lg hover:bg-slate-800 text-slate-200"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="relative bg-slate-100 aspect-[16/10] flex items-center justify-center">
              <img
                src={lightboxSlide.url}
                alt={lightboxSlide.label}
                referrerPolicy="no-referrer"
                className="w-full h-full object-contain"
              />
              {gallerySlides.length > 1 && (
                <>
                  <button
                    type="button"
                    aria-label="Previous photo"
                    onClick={() => setLightboxIdx((i) => (i - 1 + gallerySlides.length) % gallerySlides.length)}
                    className="absolute left-3 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-white/95 hover:bg-white text-slate-900 shadow-lg flex items-center justify-center"
                  >
                    <ChevronLeft className="w-5 h-5" />
                  </button>
                  <button
                    type="button"
                    aria-label="Next photo"
                    onClick={() => setLightboxIdx((i) => (i + 1) % gallerySlides.length)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-white/95 hover:bg-white text-slate-900 shadow-lg flex items-center justify-center"
                  >
                    <ChevronRight className="w-5 h-5" />
                  </button>
                </>
              )}
            </div>

            {gallerySlides.length > 1 && (
              <div className="px-5 py-3 bg-white border-t border-slate-200 flex items-center gap-2 overflow-x-auto">
                {gallerySlides.map((slide, idx) => (
                  <button
                    key={`${slide.url}-${idx}`}
                    type="button"
                    onClick={() => setLightboxIdx(idx)}
                    className={`shrink-0 flex items-center gap-2 p-1.5 pr-3 rounded-lg border text-xs font-medium ${
                      idx === lightboxIdx
                        ? 'border-[#2F55FF] bg-[#EEF2FF] text-[#2F55FF]'
                        : 'border-slate-200 text-slate-700 hover:border-slate-400'
                    }`}
                  >
                    <img
                      src={slide.url}
                      alt={slide.label}
                      referrerPolicy="no-referrer"
                      className="w-10 h-8 rounded object-cover"
                    />
                    <span className="max-w-[120px] truncate">{slide.label}</span>
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </>
  );
};
