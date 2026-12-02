import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { apiRequest } from '../../utils/api';
import { CategoryTileSkeleton } from '../common/SkeletonLoader';

export default function CategoryGrid() {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchCats = async () => {
      try {
        const res = await apiRequest('/categories');
        if (res.success && res.data) {
          setCategories(res.data);
        }
      } catch (e) {
        console.warn('Could not load categories in grid', e);
      } finally {
        setLoading(false);
      }
    };
    fetchCats();
  }, []);

  return (
    <section className="py-20 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
      {/* Section Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between mb-12 gap-4">
        <div>
          <span className="text-xs uppercase tracking-[0.25em] text-wood-600 font-semibold">
            Showroom Collections
          </span>
          <h2 className="font-serif text-3xl sm:text-4xl font-bold text-charcoal-950 mt-1">
            Shop by Living Domain
          </h2>
        </div>
        <Link
          to="/shop"
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-wood-700 hover:text-wood-900 group"
        >
          <span>View All Categories</span>
          <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
        </Link>
      </div>

      {/* Grid of Categories */}
      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {[...Array(6)].map((_, i) => (
            <CategoryTileSkeleton key={i} />
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {categories.map((cat, index) => (
            <Link
              key={cat.id}
              to={`/shop?category=${cat.slug}`}
              className="group relative h-80 rounded-2xl overflow-hidden shadow-soft hover:shadow-hover transition-all duration-500 flex flex-col justify-end p-6 border border-wood-200/40"
            >
              {/* Background Image with Zoom on Hover */}
              <img
                src={cat.imageUrl}
                alt={cat.name}
                loading="lazy"
                className="absolute inset-0 w-full h-full object-cover object-center group-hover:scale-108 transition-transform duration-700 ease-out"
              />

              {/* Gradient Scrim */}
              <div className="absolute inset-0 bg-gradient-to-t from-charcoal-950/90 via-charcoal-950/30 to-transparent group-hover:from-charcoal-950/95 transition-colors duration-500" />

              {/* Floating Content */}
              <div className="relative z-10">
                <span className="text-[11px] font-semibold uppercase tracking-widest text-brass-300">
                  {cat._count?.products || 6}+ Curated Items
                </span>
                <h3 className="font-serif text-2xl font-bold text-white mt-1 group-hover:text-cream-100 transition-colors">
                  {cat.name}
                </h3>
                <p className="text-xs text-cream-200/80 line-clamp-2 mt-1.5 max-w-xs font-light">
                  {cat.description}
                </p>

                <div className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-wood-300 group-hover:text-white transition-colors">
                  <span>Explore Series</span>
                  <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1.5 transition-transform" />
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}
    </section>
  );
}
