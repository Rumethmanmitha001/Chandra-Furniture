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
import './footer.css';

export default function Footer() {
  const { settings } = useSettings();

  const whatsappLink = buildWhatsAppUrl(
    settings.whatsapp_number,
    settings.whatsapp_greeting || 'Hello Chandra Furniture! I would like more information.'
  );

  return (
    <footer className="furniture-footer">
      <div className="furniture-footer__stage" aria-hidden="true">
        <video
          className="furniture-footer__video"
          src="https://videos.pexels.com/video-files/3773486/3773486-hd_1920_1080_30fps.mp4"
          poster="/akuressa-showroom.jpg"
          autoPlay
          muted
          loop
          playsInline
          preload="metadata"
        />
      </div>
      <p className="furniture-footer__wordmark" aria-hidden="true">CHANDRA</p>
      <div className="furniture-footer__mist" aria-hidden="true" />

      {/* 1. Value Proposition Banner */}
      <div className="furniture-footer__benefits">
        <div className="furniture-footer__benefits-grid">
          <div className="flex items-center gap-4">
            <div className="furniture-footer__benefit-icon">
              <ShieldCheck className="w-6 h-6" />
            </div>
            <div>
              <h4 className="furniture-footer__benefit-title">
                {settings.warranty_years || '10'}-Years Wood and Structure Warranty
              </h4>
              <p className="furniture-footer__benefit-copy">
                Guaranteed kiln-dried Sri Lankan teak furniture built to last in every local home.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-4">
            <div className="furniture-footer__benefit-icon">
              <Truck className="w-6 h-6" />
            </div>
            <div>
              <h4 className="furniture-footer__benefit-title">Home Delivery & After-Sales Service</h4>
              <p className="furniture-footer__benefit-copy">
                Complimentary room placement and assembly by certified showroom technicians.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-4">
            <div className="furniture-footer__benefit-icon">
              <Sparkles className="w-6 h-6" />
            </div>
            <div>
              <h4 className="furniture-footer__benefit-title">Premium Teak Wood and Finishes</h4>
              <p className="furniture-footer__benefit-copy">
                We craft durable teak furniture, pairing it with custom fabric swatches and wood finishes to match your architectural plans.
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* 2. Main Footer Links & Info */}
      <div className="furniture-footer__content">
        <div className="furniture-footer__grid">
          {/* Brand Info */}
          <div className="furniture-footer__brand">
            <div className="flex flex-col">
              <span className="furniture-footer__brand-name">CHANDRA</span>
              <span className="furniture-footer__brand-tagline">
                Furniture Showroom
              </span>
            </div>
            <p className="furniture-footer__brand-copy">
              For more than five decades, Chandra Furniture has brought together timeless teak craftsmanship and refined fabric seating at fair, honest prices. With industry-leading warranties, made-to-order designs, and dedicated after-sales care, we build lasting comfort and confidence into every home.
            </p>

            <div className="pt-1">
              <a
                href={whatsappLink}
                target="_blank"
                rel="noopener noreferrer"
                className="furniture-footer__cta"
              >
                <MessageCircle className="w-4 h-4" />
                <span>Chat with Our Designer</span>
              </a>
            </div>
          </div>

          {/* Quick Links */}
          <div className="furniture-footer__column">
            <h5 className="furniture-footer__column-title">
              Showroom Catalog
            </h5>
            <ul className="furniture-footer__links">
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
          <div className="furniture-footer__column">
            <h5 className="furniture-footer__column-title">
              The Heritage
            </h5>
            <ul className="furniture-footer__links">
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
          <div className="furniture-footer__column">
            <h5 className="furniture-footer__column-title">
              Flagship Showroom
            </h5>
            <ul className="furniture-footer__links furniture-footer__contact-list">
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
                      className="block text-[11px]"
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
                className="furniture-footer__directions"
              >
                <span>Showroom Map & Directions</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>
        </div>
      </div>

      {/* 3. Bottom Legal & Copyright Bar */}
      <div className="furniture-footer__legal">
        <div className="furniture-footer__legal-inner">
          <p>© {new Date().getFullYear()} Chandra Furniture Showroom. All rights reserved.</p>
          <div className="flex items-center gap-6">
            <span>Handcrafted in Sri Lanka</span>
            <span>Best Price in Sri Lanka</span>
            <span>Quality Guaranteed</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
