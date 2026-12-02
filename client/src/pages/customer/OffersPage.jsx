import React, { useState, useEffect } from 'react';
import { Sparkles, Tag, Clock } from 'lucide-react';
import { apiRequest } from '../../utils/api';
import { useSettings } from '../../context/SettingsContext';
import { formatDiscountLabel } from '../../utils/formatters';
import ProductCard from '../../components/product/ProductCard';
import { ProductCardSkeleton } from '../../components/common/SkeletonLoader';

export default function OffersPage() {
  const { settings } = useSettings();
  const [discounts, setDiscounts] = useState([]);
  const [discountedProducts, setDiscountedProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchOffers = async () => {
      try {
        const [discRes, prodRes] = await Promise.all([
          apiRequest('/discounts/active'),
          apiRequest('/discounts/offers-catalog'),
        ]);

        if (discRes.success) setDiscounts(discRes.data);
        if (prodRes.success) setDiscountedProducts(prodRes.data);
      } catch (err) {
        console.warn('Could not load offers', err);
      } finally {
        setLoading(false);
      }
    };
    fetchOffers();
  }, []);

  return (
    <div className="py-12 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto space-y-12">
      {/* Title */}
      <div className="text-center max-w-2xl mx-auto space-y-2">
        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider bg-terracotta-100 text-terracotta-700">
          <Tag className="w-3.5 h-3.5 fill-current" />
          Showroom Seasonal Privileges
        </span>
        <h1 className="font-serif text-3xl sm:text-5xl font-bold text-charcoal-950">
          Current Special Offers & Reductions
        </h1>
        <p className="text-xs sm:text-sm text-charcoal-600 font-light">
          Enjoy celebratory showroom savings on solid teak living room and bedroom masterworks.
        </p>
      </div>

      {/* Active Promotion Banners */}
      {discounts.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {discounts.map((d) => (
            <div
              key={d.id}
              className="relative rounded-3xl p-8 bg-gradient-to-br from-wood-900 to-charcoal-950 text-white overflow-hidden shadow-xl border border-wood-800 flex flex-col justify-between"
            >
              <div className="space-y-3">
                <span className="px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider bg-terracotta-500 text-white inline-block">
                  Limited Time
                </span>
                <h3 className="font-serif text-2xl font-bold text-white">{d.title}</h3>
                <p className="text-xs text-cream-200/80 font-light leading-relaxed">
                  {d.bannerText || 'Exclusive pricing applied automatically in cart & showroom checkout.'}
                </p>
              </div>

              <div className="mt-6 pt-4 border-t border-white/10 flex items-center justify-between">
                <div className="text-3xl font-serif font-bold text-brass-300">
                  {formatDiscountLabel(d.value, d.discountType, settings.currency_symbol)}
                </div>
                <div className="flex items-center gap-1.5 text-xs text-cream-300/60">
                  <Clock className="w-3.5 h-3.5" />
                  <span>Valid until {new Date(d.endDate).toLocaleDateString()}</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Discounted Product Catalog */}
      <div className="space-y-6">
        <div>
          <span className="text-xs uppercase tracking-widest text-wood-600 font-semibold">
            Promotional Catalog
          </span>
          <h2 className="font-serif text-2xl sm:text-3xl font-bold text-charcoal-950 mt-1">
            Eligible Furniture Pieces
          </h2>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {[...Array(4)].map((_, i) => (
              <ProductCardSkeleton key={i} />
            ))}
          </div>
        ) : discountedProducts.length === 0 ? (
          <div className="text-center py-16 bg-white rounded-2xl border border-wood-200 p-8">
            <Sparkles className="w-8 h-8 text-wood-400 mx-auto mb-2" />
            <p className="font-serif text-lg text-charcoal-800">Check back soon for upcoming showroom privileges</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {discountedProducts.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
