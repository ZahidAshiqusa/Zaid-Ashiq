import React from 'react';
import { Link } from 'react-router-dom';
import { Cpu, MapPin, MessageCircle, Phone } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { BrandLogo } from './BrandLogo';
import { DEVELOPER_CONTACT, DEVELOPER_NAME, DEVELOPER_WHATSAPP } from '@/lib/envProfile';

export const Footer: React.FC = () => {
  const { data } = useStore();
  const settings = data?.settings;
  const whatsappNumber = settings?.whatsappSupport || DEVELOPER_WHATSAPP;
  const phoneDisplay = settings?.helplineDisplay || '+92 329 9931199';
  const phoneHref = settings?.helplinePhone || DEVELOPER_CONTACT;

  return (
    <>
      <footer className="bg-[#050811]/95 text-slate-300 mt-14 border-t border-cyan-400/20">
        <div className="max-w-7xl mx-auto px-4 py-8">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 pb-6 border-b border-cyan-400/15">
            {/* Brand & Essential Contact */}
            <div className="space-y-2.5 max-w-md">
              <Link to="/" className="inline-flex items-center gap-2.5 group">
                <BrandLogo className="w-9 h-9 shrink-0 transition-transform duration-200 group-hover:scale-105" />
                <span className="font-gaming font-bold text-base text-white uppercase tracking-wide">
                  Al Mumtaz Group of Electronics
                </span>
              </Link>
              <div className="flex flex-wrap items-center gap-x-5 gap-y-1.5 text-xs text-slate-400 font-mono">
                <a
                  href={`tel:${phoneHref}`}
                  className="inline-flex items-center gap-1.5 text-cyan-300 hover:text-white transition-colors"
                >
                  <Phone className="w-3.5 h-3.5 text-emerald-400 shrink-0" aria-hidden="true" />
                  <span>{phoneDisplay}</span>
                </a>
                <span className="inline-flex items-center gap-1.5">
                  <MapPin className="w-3.5 h-3.5 text-cyan-400 shrink-0" aria-hidden="true" />
                  <span>DHA Phase 6, Lahore · 50+ Branches</span>
                </span>
              </div>
            </div>

            {/* Minimal Necessary Links — Zero /admin links */}
            <nav className="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs font-mono uppercase tracking-wider text-slate-300">
              <Link to="/shop" className="hover:text-cyan-300 transition-colors">
                Shop
              </Link>
              <Link to="/track-order" className="hover:text-cyan-300 transition-colors">
                Track Order
              </Link>
              <Link to="/branches" className="hover:text-cyan-300 transition-colors">
                Branches
              </Link>
              <Link to="/careers" className="hover:text-cyan-300 transition-colors">
                Careers
              </Link>
              <Link to="/contact" className="hover:text-cyan-300 transition-colors">
                Contact
              </Link>
              <Link to="/faq" className="hover:text-cyan-300 transition-colors">
                FAQ
              </Link>
              <Link to="/policies/privacy" className="hover:text-cyan-300 transition-colors">
                Privacy
              </Link>
              <Link to="/policies/terms" className="hover:text-cyan-300 transition-colors">
                Terms
              </Link>
            </nav>
          </div>

          <div className="pt-5 pb-12 sm:pb-0 sm:pr-36 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs font-mono text-slate-400">
            <span className="flex items-center gap-1.5">
              <Cpu className="w-3.5 h-3.5 text-cyan-400" aria-hidden="true" />
              <span>
                Developer: <strong className="text-white">{DEVELOPER_NAME}</strong> ·{' '}
                <a href={`tel:${DEVELOPER_CONTACT}`} className="text-cyan-300 hover:underline">
                  {DEVELOPER_CONTACT}
                </a>
              </span>
            </span>
            <span>Genuine Home Appliances · Cash on Delivery &amp; Easy Installments</span>
          </div>
        </div>
      </footer>

      {/* Floating WhatsApp Support */}
      <a
        href={`https://wa.me/${whatsappNumber}?text=${encodeURIComponent(
          'Assalam-o-Alaikum Al Mumtaz Group of Electronics, I would like assistance with an appliance.'
        )}`}
        target="_blank"
        rel="noreferrer"
        aria-label="Chat on WhatsApp"
        className="clip-game-btn fixed bottom-5 right-5 z-40 flex items-center gap-2 bg-emerald-600 hover:bg-emerald-500 text-white px-4 py-3 shadow-lg border border-emerald-400/50 active:scale-95 transition-all"
      >
        <MessageCircle className="w-5 h-5" aria-hidden="true" />
        <span className="hidden sm:inline font-gaming text-xs uppercase tracking-wider font-bold">
          WhatsApp
        </span>
      </a>
    </>
  );
};
