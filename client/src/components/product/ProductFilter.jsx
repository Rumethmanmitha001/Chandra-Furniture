import React from 'react';
import { Filter, RotateCcw } from 'lucide-react';
import { useSettings } from '../../context/SettingsContext';
import { formatCurrency } from '../../utils/formatters';

export default function ProductFilter({
  categories = [],
  selectedCategory,
  onCategoryChange,
  priceRange,
  onPriceChange,
  selectedMaterial,
  onMaterialChange,
  selectedStyle,
  onStyleChange,
  selectedRoomSize,
  onRoomSizeChange,
  onResetFilters,
}) {
  const { settings } = useSettings();
  const materialsList = ['All', 'Teak', 'Oak', 'Leather', 'Bouclé', 'Velvet', 'Mahogany', 'Marble', 'Latex'];
  const stylesList = ['All', 'Modern', 'Classic', 'Minimalist', 'Rustic'];
  const roomSizesList = ['All', 'Small', 'Medium', 'Large'];

  return (
    <aside className="w-full bg-white rounded-2xl border border-wood-200/50 p-6 shadow-soft space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between pb-4 border-b border-wood-100">
        <div className="flex items-center gap-2 text-charcoal-900 font-serif font-bold text-lg">
          <Filter className="w-4 h-4 text-wood-600" />
          <span>Filters</span>
        </div>
        <button
          onClick={onResetFilters}
          className="text-xs text-wood-600 hover:text-wood-900 font-medium flex items-center gap-1 transition-colors"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span>Reset</span>
        </button>
      </div>

      {/* 1. Category Filter */}
      <div className="space-y-3">
        <label className="text-xs font-semibold uppercase tracking-wider text-charcoal-800">
          Category
        </label>
        <div className="space-y-1 max-h-48 overflow-y-auto pr-1">
          <button
            onClick={() => onCategoryChange('')}
            className={`w-full text-left px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
              !selectedCategory
                ? 'bg-wood-700 text-white font-semibold'
                : 'text-charcoal-700 hover:bg-wood-100/60'
            }`}
          >
            All Categories
          </button>
          {categories.map((cat) => (
            <button
              key={cat.id}
              onClick={() => onCategoryChange(cat.slug)}
              className={`w-full text-left px-3 py-1.5 rounded-lg text-xs font-medium transition-colors flex items-center justify-between ${
                selectedCategory === cat.slug
                  ? 'bg-wood-700 text-white font-semibold'
                  : 'text-charcoal-700 hover:bg-wood-100/60'
              }`}
            >
              <span>{cat.name}</span>
              <span className="text-[10px] opacity-70">
                ({cat._count?.products || 0})
              </span>
            </button>
          ))}
        </div>
      </div>

      {/* 2. Price Range Slider */}
      <div className="space-y-3 pt-4 border-t border-wood-100">
        <div className="flex items-center justify-between">
          <label className="text-xs font-semibold uppercase tracking-wider text-charcoal-800">
            Max Budget
          </label>
          <span className="text-xs font-serif font-bold text-wood-700">
            {formatCurrency(priceRange, settings.currency_symbol)}
          </span>
        </div>
        <input
          type="range"
          min="100"
          max="3500"
          step="50"
          value={priceRange}
          onChange={(e) => onPriceChange(Number(e.target.value))}
          className="w-full accent-wood-600 cursor-pointer"
        />
        <div className="flex justify-between text-[11px] text-charcoal-500 font-mono">
          <span>{formatCurrency(100, settings.currency_symbol)}</span>
          <span>{formatCurrency(3500, settings.currency_symbol)}+</span>
        </div>
      </div>

      {/* 3. Style Filter */}
      <div className="space-y-3 pt-4 border-t border-wood-100">
        <label className="text-xs font-semibold uppercase tracking-wider text-charcoal-800">
          Design Style
        </label>
        <div className="flex flex-wrap gap-1.5">
          {stylesList.map((st) => (
            <button
              key={st}
              onClick={() => onStyleChange(st === 'All' ? '' : st)}
              className={`px-3 py-1 rounded-full text-xs font-medium transition-all ${
                (selectedStyle === '' && st === 'All') || selectedStyle === st
                  ? 'bg-wood-700 text-white shadow-sm'
                  : 'bg-cream-100 text-charcoal-700 hover:bg-wood-100'
              }`}
            >
              {st}
            </button>
          ))}
        </div>
      </div>

      {/* 4. Material Filter */}
      <div className="space-y-3 pt-4 border-t border-wood-100">
        <label className="text-xs font-semibold uppercase tracking-wider text-charcoal-800">
          Primary Material
        </label>
        <div className="flex flex-wrap gap-1.5">
          {materialsList.map((mat) => (
            <button
              key={mat}
              onClick={() => onMaterialChange(mat === 'All' ? '' : mat)}
              className={`px-3 py-1 rounded-full text-xs font-medium transition-all ${
                (selectedMaterial === '' && mat === 'All') || selectedMaterial === mat
                  ? 'bg-wood-700 text-white shadow-sm'
                  : 'bg-cream-100 text-charcoal-700 hover:bg-wood-100'
              }`}
            >
              {mat}
            </button>
          ))}
        </div>
      </div>

      {/* 5. Room Size Filter */}
      <div className="space-y-3 pt-4 border-t border-wood-100">
        <label className="text-xs font-semibold uppercase tracking-wider text-charcoal-800">
          Room Size
        </label>
        <div className="flex flex-wrap gap-1.5">
          {roomSizesList.map((rs) => (
            <button
              key={rs}
              onClick={() => onRoomSizeChange(rs === 'All' ? '' : rs)}
              className={`px-3 py-1 rounded-full text-xs font-medium transition-all ${
                (selectedRoomSize === '' && rs === 'All') || selectedRoomSize === rs
                  ? 'bg-wood-700 text-white shadow-sm'
                  : 'bg-cream-100 text-charcoal-700 hover:bg-wood-100'
              }`}
            >
              {rs}
            </button>
          ))}
        </div>
      </div>
    </aside>
  );
}
