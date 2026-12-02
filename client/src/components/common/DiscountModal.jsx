import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { X, Sparkles, ArrowRight, Tag } from 'lucide-react';
import { apiRequest } from '../../utils/api';
import { useSettings } from '../../context/SettingsContext';
import { formatDiscountLabel } from '../../utils/formatters';
import { motion, AnimatePresence } from 'framer-motion';

const SESSION_KEY = 'chandra_discount_modal_dismissed';

export default function DiscountModal() {
  const { settings } = useSettings();
  const [isOpen, setIsOpen] = useState(false);
  const [activeDiscount, setActiveDiscount] = useState(null);

  useEffect(() => {
    // Check session storage so modal doesn't show again once dismissed in same session
    const hasSeenModal = sessionStorage.getItem(SESSION_KEY);
    if (hasSeenModal) return;

    // Fetch active discounts
    const fetchDiscount = async () => {
      try {
        const res = await apiRequest('/discounts/active');
        if (res.success && res.data && res.data.length > 0) {
          setActiveDiscount(res.data[0]); // Pick highest/first active promotion
          // Show after 3.5 seconds
          const timer = setTimeout(() => {
            setIsOpen(true);
          }, 3500);
          return () => clearTimeout(timer);
        }
      } catch (err) {
        // Silently skip if error
      }
    };

    fetchDiscount();
  }, []);

  const handleDismiss = () => {
    setIsOpen(false);
    sessionStorage.setItem(SESSION_KEY, 'true');
  };

  if (!activeDiscount) return null;

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          {/* Backdrop overlay */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={handleDismiss}
            className="fixed inset-0 bg-charcoal-950/70 backdrop-blur-sm"
          />

          {/* Modal Container */}
          <motion.div
            initial={{ opacity: 0, scale: 0.9, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9, y: 20 }}
            transition={{ type: 'spring', damping: 25, stiffness: 300 }}
            className="relative w-full max-w-lg overflow-hidden rounded-2xl bg-cream-50 shadow-2xl border border-wood-200 z-10"
          >
            {/* Close Button */}
            <button
              onClick={handleDismiss}
              aria-label="Close promotion banner"
              className="absolute top-4 right-4 z-20 flex h-9 w-9 items-center justify-center rounded-full bg-white/80 text-charcoal-800 hover:bg-white hover:text-charcoal-950 shadow-sm transition-all"
            >
              <X className="w-5 h-5" />
            </button>

            {/* Top Image & Badge Banner */}
            <div className="relative h-44 bg-wood-900 overflow-hidden">
              <img
                src="https://images.unsplash.com/photo-1555041469-a586c61ea9bc?auto=format&fit=crop&w=800&q=80"
                alt="Showroom Special"
                className="w-full h-full object-cover opacity-60 mix-blend-overlay scale-105"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-charcoal-950 via-charcoal-950/40 to-transparent" />
              
              <div className="absolute bottom-4 left-6 right-6">
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold uppercase tracking-wider bg-terracotta-500 text-white shadow-md">
                  <Sparkles className="w-3.5 h-3.5" />
                  Limited Showroom Privilege
                </span>
                <h3 className="mt-2 text-2xl font-serif text-white font-medium">
                  {activeDiscount.title}
                </h3>
              </div>
            </div>

            {/* Content Body */}
            <div className="p-6">
              <div className="flex items-baseline gap-2 mb-3">
                <span className="text-4xl font-serif font-bold text-wood-700">
                  {formatDiscountLabel(activeDiscount.value, activeDiscount.discountType, settings.currency_symbol)}
                </span>
                <span className="text-sm font-medium text-wood-600 uppercase tracking-wider">
                  Storewide Special
                </span>
              </div>

              <p className="text-sm text-charcoal-800/80 leading-relaxed mb-6">
                {activeDiscount.bannerText ||
                  'Experience bespoke Sri Lankan teak wood craftsmanship and Italian leather seating at exclusive limited-time celebratory showroom savings.'}
              </p>

              <div className="flex items-center gap-3">
                <Link
                  to="/offers"
                  onClick={handleDismiss}
                  className="flex-1 flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-wood-700 hover:bg-wood-800 text-white font-medium text-sm tracking-wide transition-all duration-200 shadow-md hover:shadow-lg"
                >
                  <Tag className="w-4 h-4" />
                  Explore Discounted Items
                  <ArrowRight className="w-4 h-4" />
                </Link>
                <button
                  onClick={handleDismiss}
                  className="px-4 py-3 rounded-xl border border-wood-200 text-charcoal-800 hover:bg-wood-100/50 text-sm font-medium transition-all"
                >
                  Maybe Later
                </button>
              </div>

              <div className="mt-4 text-center">
                <span className="text-xs text-wood-600/70">
                  Offer valid until {new Date(activeDiscount.endDate).toLocaleDateString()} • In-store & Online
                </span>
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
