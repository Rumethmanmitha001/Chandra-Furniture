import React from 'react';
import { Link } from 'react-router-dom';
import {
  Phone,
  Mail,
  MapPin,
  Clock,
  ShieldCheck,
  Truck,
  Sparkles,
  ArrowRight,
  MessageCircle,
} from 'lucide-react';
import { useSettings } from '../../context/SettingsContext';
import { buildWhatsAppUrl } from '../../utils/formatters';

export default function Footer() {
  const { settings } = useSettings();

  const whatsappLink = buildWhatsAppUrl(
    settings.whatsapp_number,
    settings.whatsapp_greeting || 'Hello Chandra Furniture! I would like more information.'
  );

  return (
    <footer className="bg-charcoal-950 text-cream-200 border-t border-white/5">
      {/* 1. Value Proposition Banner */}
      <div className="border-b border-white/10 py-10 bg-charcoal-900/60">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 md:grid-cols-3 gap-8">
          <div className="flex items-center gap-4">
            <div className="flex-shrink-0 w-12 h-12 rounded-xl bg-wood-500/10 border border-wood-500/30 flex items-center justify-center text-wood-400">
              <ShieldCheck className="w-6 h-6" />
            </div>
            <div>
              <h4 className="font-serif text-base font-semibold text-white">
                {settings.warranty_years || '10'}-Years Wood and Structure Warranty
              </h4>
              <p className="text-xs text-cream-300/70 mt-0.5">
                Guaranteed kiln-dried Sri Lankan teak furniture built to last in every local home.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-4">
            <div className="flex-shrink-0 w-12 h-12 rounded-xl bg-wood-500/10 border border-wood-500/30 flex items-center justify-center text-wood-400">
              <Truck className="w-6 h-6" />
            </div>
            <div>
              <h4 className="font-serif text-base font-semibold text-white">Home Delivery & After-Sales Service</h4>
              <p className="text-xs text-cream-300/70 mt-0.5">
                Complimentary room placement and assembly by certified showroom technicians.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-4">
            <div className="flex-shrink-0 w-12 h-12 rounded-xl bg-wood-500/10 border border-wood-500/30 flex items-center justify-center text-wood-400">
              <Sparkles className="w-6 h-6" />
            </div>
            <div>
              <h4 className="font-serif text-base font-semibold text-white">Premium teak wood and Finishes</h4>
              <p className="text-xs text-cream-300/70 mt-0.5">
                We craft durable teak furniture, pairing it with custom fabric swatches and wood finishes to match your architectural plans.
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* 2. Main Footer Links & Info */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-10">
          {/* Brand Info */}
          <div className="lg:col-span-2 space-y-4">
            <div className="flex flex-col">
              <span className="font-serif text-3xl font-bold tracking-tight text-white">CHANDRA</span>
              <span className="text-xs uppercase tracking-[0.3em] text-wood-400 font-medium -mt-1">
                Furniture Showroom
              </span>
            </div>
            <p className="text-sm text-cream-300/70 leading-relaxed max-w-sm">
              For more than five decades, Chandra Furniture has brought together timeless teak craftsmanship and refined fabric seating at fair, honest prices. With industry-leading warranties, made-to-order designs, and dedicated after-sales care, we build lasting comfort and confidence into every home.
            </p>

            <div className="pt-2">
              <a
                href={whatsappLink}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold tracking-wider uppercase transition-all shadow-md"
              >
                <MessageCircle className="w-4 h-4 fill-current" />
                <span>Chat with Our Designer</span>
              </a>
            </div>
          </div>

          {/* Quick Links */}
          <div className="space-y-3">
            <h5 className="font-serif text-sm font-semibold text-white tracking-wider uppercase">
              Showroom Catalog
            </h5>
            <ul className="space-y-2 text-xs text-cream-300/70">
              <li>
                <Link to="/shop?category=sofas" className="hover:text-wood-400 transition-colors">
                  Living Room & Sofas
                </Link>
              </li>
              <li>
                <Link to="/shop?category=beds" className="hover:text-wood-400 transition-colors">
                  Solid Teak Beds & Suites
                </Link>
              </li>
              <li>
                <Link to="/shop?category=tables" className="hover:text-wood-400 transition-colors">
                  Dining & Accent Tables
                </Link>
              </li>
              <li>
                <Link to="/shop?category=chairs" className="hover:text-wood-400 transition-colors">
                  Dining & Executive Chairs
                </Link>
              </li>
              <li>
                <Link to="/shop?category=wardrobes-storage" className="hover:text-wood-400 transition-colors">
                  Wardrobes
                </Link>
              </li>
              <li>
                <Link to="/bedroom-builder" className="hover:text-wood-400 text-terracotta-400 font-semibold transition-colors flex items-center gap-1">
                  <Sparkles className="w-3 h-3" /> AI Bedroom Set Builder
                </Link>
              </li>
            </ul>
          </div>

          {/* About & Policies */}
          <div className="space-y-3">
            <h5 className="font-serif text-sm font-semibold text-white tracking-wider uppercase">
              The Heritage
            </h5>
            <ul className="space-y-2 text-xs text-cream-300/70">
              <li>
                <Link to="/about" className="hover:text-wood-400 transition-colors">
                  Our Showroom Story
                </Link>
              </li>
              <li>
                <Link to="/about#timber" className="hover:text-wood-400 transition-colors">
                  Sustainable Teak Sourcing
                </Link>
              </li>
              <li>
                <Link to="/contact" className="hover:text-wood-400 transition-colors">
                  Book a Private Consultation
                </Link>
              </li>
              <li>
                <Link to="/offers" className="hover:text-wood-400 transition-colors">
                  Seasonal Privilege Offers
                </Link>
              </li>
              <li>
                <Link to="/wishlist" className="hover:text-wood-400 transition-colors">
                  Saved Showroom Pieces
                </Link>
              </li>
            </ul>
          </div>

          {/* Showroom Location & Hours */}
          <div className="space-y-3">
            <h5 className="font-serif text-sm font-semibold text-white tracking-wider uppercase">
              Flagship Showroom
            </h5>
            <ul className="space-y-2.5 text-xs text-cream-300/70">
              <li className="flex items-start gap-2">
                <MapPin className="w-4 h-4 text-wood-400 flex-shrink-0 mt-0.5" />
                <span>{settings.address || 'No. 89, Deniyaya Road, Akuressa, Southern Province, Sri Lanka'}</span>
              </li>
              <li className="flex items-start gap-2">
                <Phone className="w-4 h-4 text-wood-400 flex-shrink-0 mt-0.5" />
                <div className="space-y-0.5">
                  <a
                    href={`tel:${(settings.phone_number || '+94 71 518 1850').replace(/\s+/g, '')}`}
                    className="hover:text-white block"
                  >
                    {settings.phone_number || '+94 71 518 1850'}
                  </a>
                  {settings.phone_secondary && (
                    <a
                      href={`tel:${settings.phone_secondary.replace(/\s+/g, '')}`}
                      className="hover:text-white block text-[11px] text-cream-300/70"
                    >
                      {settings.phone_secondary}
                    </a>
                  )}
                </div>
              </li>
              <li className="flex items-center gap-2">
                <Mail className="w-4 h-4 text-wood-400 flex-shrink-0" />
                <a
                  href={`mailto:${settings.email || 'chandrafurniture55@gmail.com'}`}
                  className="hover:text-white truncate"
                >
                  {settings.email || 'chandrafurniture55@gmail.com'}
                </a>
              </li>
              <li className="flex items-start gap-2">
                <Clock className="w-4 h-4 text-wood-400 flex-shrink-0 mt-0.5" />
                <div>
                  <p>{settings.opening_hours || 'Monday - Saturday: 8:00 AM - 6:00 PM | Sunday: 9:00 AM - 5:00 PM'}</p>
                </div>
              </li>
            </ul>

            <div className="pt-2">
              <Link
                to="/contact"
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-wood-400 hover:text-wood-300"
              >
                <span>Showroom Map & Directions</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>
        </div>
      </div>

      {/* 3. Bottom Legal & Copyright Bar */}
      <div className="border-t border-white/5 py-6 bg-charcoal-950">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-cream-400/50">
          <p>© {new Date().getFullYear()} Chandra Furniture Showroom. All rights reserved.</p>
          <div className="flex items-center gap-6">
            <span>Handcrafted in Sri Lanka</span>
            <span>•</span>
            <span>Best Price in Sri Lanka</span>
            <span>•</span>
            <span>Quality Gaurantee</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
