import React from 'react';

export function ProductCardSkeleton() {
  return (
    <div className="rounded-2xl overflow-hidden bg-white border border-wood-100 shadow-sm flex flex-col h-full animate-pulse">
      <div className="h-64 bg-cream-200 relative skeleton-shimmer" />
      <div className="p-5 flex-1 flex flex-col justify-between">
        <div>
          <div className="h-3 w-20 bg-cream-300 rounded mb-2 skeleton-shimmer" />
          <div className="h-5 w-3/4 bg-cream-300 rounded mb-2 skeleton-shimmer" />
          <div className="h-3 w-1/2 bg-cream-200 rounded skeleton-shimmer" />
        </div>
        <div className="mt-5 flex items-center justify-between pt-3 border-t border-cream-200">
          <div className="h-6 w-24 bg-cream-300 rounded skeleton-shimmer" />
          <div className="h-9 w-24 bg-cream-300 rounded-lg skeleton-shimmer" />
        </div>
      </div>
    </div>
  );
}

export function CategoryTileSkeleton() {
  return (
    <div className="h-72 rounded-2xl bg-cream-200 skeleton-shimmer overflow-hidden relative animate-pulse">
      <div className="absolute inset-0 bg-gradient-to-t from-charcoal-900/60 to-transparent flex items-end p-6">
        <div className="w-full">
          <div className="h-6 w-32 bg-white/40 rounded mb-2" />
          <div className="h-3 w-20 bg-white/20 rounded" />
        </div>
      </div>
    </div>
  );
}
