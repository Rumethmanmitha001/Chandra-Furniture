import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ChevronLeft, ChevronRight, Sparkles, ArrowRight } from 'lucide-react';
import { apiRequest } from '../../utils/api';
import ProductCard from '../product/ProductCard';
import { ProductCardSkeleton } from '../common/SkeletonLoader';

export default function BestSellersCarousel() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [currentIndex, setCurrentIndex] = useState(0);

  useEffect(() => {
    const fetchBestSellers = async () => {
      try {
        const res = await apiRequest('/products/best-sellers');
        if (res.success && res.data) {
          setProducts(res.data);
        }
      } catch (err) {
        console.warn('Could not load best sellers', err);
      } finally {
        setLoading(false);
      }
    };
    fetchBestSellers();
  }, []);

  const itemsPerPage = 4;
  const maxIndex = Math.max(0, products.length - itemsPerPage);

  const prev = () => setCurrentIndex((prev) => Math.max(0, prev - 1));
  const next = () => setCurrentIndex((prev) => Math.min(maxIndex, prev + 1));

  return (
    <section className="py-20 bg-cream-100/60 border-y border-wood-200/50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header with Carousel Navigation */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between mb-12 gap-4">
          <div>
            <span className="inline-flex items-center gap-1.5 text-xs uppercase tracking-[0.25em] text-terracotta-600 font-semibold">
              <Sparkles className="w-3.5 h-3.5 fill-current" />
              Customer Showroom Favorites
            </span>
            <h2 className="font-serif text-3xl sm:text-4xl font-bold text-charcoal-950 mt-1">
              Best-Selling Creations
            </h2>
            <p className="text-xs sm:text-sm text-charcoal-700/70 mt-1 font-light">
              Calculated live from recorded showroom acquisitions and design consultations.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <Link
              to="/shop?sort=popular"
              className="text-xs font-semibold text-wood-700 hover:text-wood-900 mr-2 flex items-center gap-1"
            >
              <span>View All Most Popular</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>

            <button
              onClick={prev}
              disabled={currentIndex === 0}
              aria-label="Previous best sellers"
              className="w-10 h-10 rounded-full bg-white border border-wood-200 flex items-center justify-center text-charcoal-800 disabled:opacity-40 disabled:cursor-not-allowed hover:bg-wood-100 shadow-sm transition-all"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>
            <button
              onClick={next}
              disabled={currentIndex >= maxIndex}
              aria-label="Next best sellers"
              className="w-10 h-10 rounded-full bg-white border border-wood-200 flex items-center justify-center text-charcoal-800 disabled:opacity-40 disabled:cursor-not-allowed hover:bg-wood-100 shadow-sm transition-all"
            >
              <ChevronRight className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Carousel Content */}
        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {[...Array(4)].map((_, i) => (
              <ProductCardSkeleton key={i} />
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {products.slice(currentIndex, currentIndex + itemsPerPage).map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
