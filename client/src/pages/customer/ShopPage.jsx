import React, { useState, useEffect, useCallback } from 'react';
import { useSearchParams } from 'react-router-dom';
import { apiRequest } from '../../utils/api';
import ProductCard from '../../components/product/ProductCard';
import ProductFilter from '../../components/product/ProductFilter';
import { ProductCardSkeleton } from '../../components/common/SkeletonLoader';
import { SlidersHorizontal, ArrowUpDown, X, Search } from 'lucide-react';
import { useSettings } from '../../context/SettingsContext';
import { formatCurrency } from '../../utils/formatters';

const MAX_PRICE_RANGE = 500000;

export default function ShopPage() {
  const { settings } = useSettings();
  const [searchParams, setSearchParams] = useSearchParams();

  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [pagination, setPagination] = useState({ page: 1, total: 0, totalPages: 1 });
  const [mobileFilterOpen, setMobileFilterOpen] = useState(false);

  // Filter states initialized from URL params if present
  const [selectedCategory, setSelectedCategory] = useState(searchParams.get('category') || '');
  const [selectedSubcategory, setSelectedSubcategory] = useState(searchParams.get('subcategory') || '');
  const [searchQuery, setSearchQuery] = useState(searchParams.get('search') || '');
  const [priceRange, setPriceRange] = useState(MAX_PRICE_RANGE);
  const [selectedMaterial, setSelectedMaterial] = useState('');
  const [selectedStyle, setSelectedStyle] = useState('');
  const [selectedRoomSize, setSelectedRoomSize] = useState('');
  const [sortOption, setSortOption] = useState(searchParams.get('sort') || 'newest');

  // Load categories
  useEffect(() => {
    const fetchCats = async () => {
      try {
        const res = await apiRequest('/categories');
        if (res.success) setCategories(res.data);
      } catch (e) {
        console.warn('Categories fetch failed', e);
      }
    };
    fetchCats();
  }, []);

  // Update URL params when category or search changes
  useEffect(() => {
    const cat = searchParams.get('category');
    if (cat !== null) setSelectedCategory(cat);
    const sub = searchParams.get('subcategory');
    if (sub !== null) setSelectedSubcategory(sub);
    const q = searchParams.get('search');
    if (q !== null) setSearchQuery(q);
    const s = searchParams.get('sort');
    if (s !== null) setSortOption(s);
  }, [searchParams]);

  // Fetch products with query
  const fetchProducts = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (selectedCategory) params.append('category', selectedCategory);
      if (selectedSubcategory) params.append('subcategory', selectedSubcategory);
      if (searchQuery) params.append('search', searchQuery);
      if (priceRange < MAX_PRICE_RANGE) params.append('maxPrice', priceRange);
      if (selectedMaterial) params.append('material', selectedMaterial);
      if (selectedStyle) params.append('style', selectedStyle);
      if (selectedRoomSize) params.append('roomSize', selectedRoomSize);
      if (sortOption) params.append('sort', sortOption);
      params.append('limit', 12);
      params.append('page', pagination.page);

      const res = await apiRequest(`/products?${params.toString()}`);
      if (res.success) {
        setProducts(res.data);
        if (res.pagination) {
          setPagination(res.pagination);
        }
      }
    } catch (err) {
      console.warn('Failed to load products', err);
    } finally {
      setLoading(false);
    }
  }, [
    selectedCategory,
    selectedSubcategory,
    searchQuery,
    priceRange,
    selectedMaterial,
    selectedStyle,
    selectedRoomSize,
    sortOption,
    pagination.page,
  ]);

  useEffect(() => {
    fetchProducts();
  }, [fetchProducts]);

  const handleCategoryChange = (catSlug) => {
    setSelectedCategory(catSlug);
    setSelectedSubcategory('');
    setSearchParams((prev) => {
      if (catSlug) prev.set('category', catSlug);
      else prev.delete('category');
      prev.delete('subcategory');
      return prev;
    });
  };

  const handleResetFilters = () => {
    setSelectedCategory('');
    setSelectedSubcategory('');
    setSearchQuery('');
    setPriceRange(MAX_PRICE_RANGE);
    setSelectedMaterial('');
    setSelectedStyle('');
    setSelectedRoomSize('');
    setSortOption('newest');
    setSearchParams({});
  };

  return (
    <div className="py-12 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto space-y-8">
      {/* Page Title & Breadcrumb */}
      <div>
        <span className="text-xs uppercase tracking-[0.25em] text-wood-600 font-semibold">
          Showroom Catalog
        </span>
        <h1 className="font-serif text-3xl sm:text-4xl lg:text-5xl font-bold text-charcoal-950 mt-1">
          {selectedCategory
            ? categories.find((c) => c.slug === selectedCategory)?.name || 'Curated Collection'
            : 'Artisanal Furniture Collection'}
        </h1>
        <p className="text-xs sm:text-sm text-charcoal-700/70 mt-1 font-light max-w-2xl">
          Crafted from seasoned plantation teak, Nadun wood, and Burutha. Fully backed by our 10-year timber guarantee.
        </p>
      </div>

      {/* Control Bar: Filters toggle, Active Chips, & Sorting */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4 p-4 rounded-2xl bg-white border border-wood-200/60 shadow-soft">
        <div className="flex items-center gap-3">
          {/* Mobile Filter Drawer Button */}
          <button
            onClick={() => setMobileFilterOpen(!mobileFilterOpen)}
            className="lg:hidden flex items-center gap-2 px-4 py-2 rounded-xl bg-wood-100 text-charcoal-900 text-xs font-semibold"
          >
            <SlidersHorizontal className="w-4 h-4 text-wood-700" />
            <span>Filter Catalog</span>
          </button>

          {/* Active Results Count */}
          <span className="text-xs text-charcoal-600 font-medium">
            Showing <strong className="text-charcoal-950">{pagination.total}</strong> creation(s)
          </span>
        </div>

        {/* Sorting Dropdown */}
        <div className="flex items-center gap-2 justify-end">
          <ArrowUpDown className="w-4 h-4 text-wood-600" />
          <span className="text-xs text-charcoal-600 font-medium">Sort by:</span>
          <select
            value={sortOption}
            onChange={(e) => setSortOption(e.target.value)}
            className="text-xs font-medium text-charcoal-900 bg-cream-50 border border-wood-200 rounded-lg px-3 py-2 focus:outline-none focus:ring-1 focus:ring-wood-500"
          >
            <option value="newest">Newest Arrivals</option>
            <option value="popular">Best Sellers</option>
            <option value="price-asc">Price: Low to High</option>
            <option value="price-desc">Price: High to Low</option>
            <option value="name-asc">Alphabetical (A-Z)</option>
          </select>
        </div>
      </div>

      {/* Active Filter Chips */}
      {(selectedCategory || searchQuery || selectedMaterial || selectedStyle || selectedRoomSize || priceRange < MAX_PRICE_RANGE) && (
        <div className="flex flex-wrap items-center gap-2 pt-1">
          <span className="text-xs text-wood-700 font-medium mr-1">Active filters:</span>
          {selectedCategory && (
            <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs bg-wood-100 text-wood-800 font-medium">
              Category: {selectedCategory}
              <button onClick={() => handleCategoryChange('')}>
                <X className="w-3 h-3" />
              </button>
            </span>
          )}
          {searchQuery && (
            <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs bg-wood-100 text-wood-800 font-medium">
              Search: "{searchQuery}"
              <button onClick={() => setSearchQuery('')}>
                <X className="w-3 h-3" />
              </button>
            </span>
          )}
          {selectedStyle && (
            <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs bg-wood-100 text-wood-800 font-medium">
              Style: {selectedStyle}
              <button onClick={() => setSelectedStyle('')}>
                <X className="w-3 h-3" />
              </button>
            </span>
          )}
          {selectedMaterial && (
            <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs bg-wood-100 text-wood-800 font-medium">
              Material: {selectedMaterial}
              <button onClick={() => setSelectedMaterial('')}>
                <X className="w-3 h-3" />
              </button>
            </span>
          )}
          {priceRange < MAX_PRICE_RANGE && (
            <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs bg-wood-100 text-wood-800 font-medium">
              Max: {formatCurrency(priceRange, settings.currency_symbol)}
              <button onClick={() => setPriceRange(MAX_PRICE_RANGE)}>
                <X className="w-3 h-3" />
              </button>
            </span>
          )}
          <button
            onClick={handleResetFilters}
            className="text-xs text-terracotta-600 hover:underline font-semibold ml-2"
          >
            Clear all
          </button>
        </div>
      )}

      {/* Main Two-Column Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8 items-start">
        {/* Desktop Filter Sidebar */}
        <div className="hidden lg:block lg:col-span-1 sticky top-28">
          <ProductFilter
            categories={categories}
            selectedCategory={selectedCategory}
            onCategoryChange={handleCategoryChange}
            priceRange={priceRange}
            onPriceChange={setPriceRange}
            selectedMaterial={selectedMaterial}
            onMaterialChange={setSelectedMaterial}
            selectedStyle={selectedStyle}
            onStyleChange={setSelectedStyle}
            selectedRoomSize={selectedRoomSize}
            onRoomSizeChange={setSelectedRoomSize}
            onResetFilters={handleResetFilters}
          />
        </div>

        {/* Mobile Filter Modal */}
        {mobileFilterOpen && (
          <div className="fixed inset-0 z-50 lg:hidden flex">
            <div
              className="fixed inset-0 bg-charcoal-950/60 backdrop-blur-sm"
              onClick={() => setMobileFilterOpen(false)}
            />
            <div className="relative w-full max-w-xs bg-cream-50 p-6 overflow-y-auto shadow-2xl ml-auto flex flex-col justify-between">
              <div className="flex items-center justify-between pb-4 border-b border-wood-200">
                <h3 className="font-serif font-bold text-lg text-charcoal-950">Filters</h3>
                <button onClick={() => setMobileFilterOpen(false)}>
                  <X className="w-6 h-6 text-charcoal-800" />
                </button>
              </div>
              <div className="my-4">
                <ProductFilter
                  categories={categories}
                  selectedCategory={selectedCategory}
                  onCategoryChange={handleCategoryChange}
                  priceRange={priceRange}
                  onPriceChange={setPriceRange}
                  selectedMaterial={selectedMaterial}
                  onMaterialChange={setSelectedMaterial}
                  selectedStyle={selectedStyle}
                  onStyleChange={setSelectedStyle}
                  selectedRoomSize={selectedRoomSize}
                  onRoomSizeChange={setSelectedRoomSize}
                  onResetFilters={handleResetFilters}
                />
              </div>
              <button
                onClick={() => setMobileFilterOpen(false)}
                className="w-full py-3 rounded-xl bg-wood-700 text-white font-semibold text-xs tracking-wider uppercase mt-4"
              >
                Apply Filters
              </button>
            </div>
          </div>
        )}

        {/* Product Grid Area */}
        <div className="lg:col-span-3">
          {loading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {[...Array(6)].map((_, i) => (
                <ProductCardSkeleton key={i} />
              ))}
            </div>
          ) : products.length === 0 ? (
            <div className="text-center py-20 bg-white rounded-2xl border border-wood-200/50 p-12">
              <Search className="w-12 h-12 text-wood-400 mx-auto mb-4" />
              <h3 className="font-serif text-2xl font-bold text-charcoal-900">No furniture matched your filters</h3>
              <p className="text-xs sm:text-sm text-charcoal-600 mt-2 max-w-md mx-auto font-light">
                Try widening your price range or clearing material filters. We also craft custom dimensions to order!
              </p>
              <button
                onClick={handleResetFilters}
                className="mt-6 px-6 py-2.5 rounded-xl bg-wood-700 hover:bg-wood-800 text-white text-xs font-semibold tracking-wider uppercase transition-all shadow-md"
              >
                Reset All Filters
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {products.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
