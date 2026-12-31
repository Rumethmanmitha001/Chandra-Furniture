import React, { useState } from 'react';
import { Upload, X, Sparkles, Image as ImageIcon } from 'lucide-react';
import { apiRequest } from '../../utils/api';
import { useSettings } from '../../context/SettingsContext';

export const DEFAULT_PRODUCT_IMAGE =
  'https://images.unsplash.com/photo-1555041469-a586c61ea9bc?auto=format&fit=crop&w=800&q=80';

export function getInitialProductForm(defaultCategoryId = '') {
  return {
    name: '',
    sku: '',
    description: '',
    price: '',
    costPrice: '',
    stockQuantity: '5',
    lowStockThreshold: 3,
    dimensions: 'W 200cm x D 90cm x H 80cm',
    material: 'Solid Sri Lankan Teak Wood',
    color: 'Warm Golden Teak',
    style: 'Modern',
    roomSize: 'Medium',
    categoryId: defaultCategoryId,
    subcategoryId: '',
    isFeatured: false,
    priceUponRequest: false,
    images: [DEFAULT_PRODUCT_IMAGE],
  };
}

/**
 * Reusable form for creating or editing a showroom furniture item.
 */
export default function ProductForm({
  formData,
  setFormData,
  categories = [],
  onSubmit,
  onCancel,
  submitLabel = 'Create Piece',
  submitting = false,
  errorMsg = null,
}) {
  const { settings } = useSettings();
  const [imageUploadLoading, setImageUploadLoading] = useState(false);
  const [imageUrlInput, setImageUrlInput] = useState('');

  const selectedCategory = categories.find((c) => c.id === formData.categoryId);
  const subcategories = selectedCategory?.subcategories || [];

  const handleCategoryChange = (newCategoryId) => {
    setFormData((prev) => ({
      ...prev,
      categoryId: newCategoryId,
      subcategoryId: '',
    }));
  };

  const handleFileUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const data = new FormData();
    data.append('image', file);

    setImageUploadLoading(true);
    try {
      const res = await apiRequest('/products/seller/upload', {
        method: 'POST',
        body: data,
      });

      if (res.success && res.url) {
        setFormData((prev) => ({
          ...prev,
          images: [...(prev.images || []), res.url],
        }));
      }
    } catch (err) {
      alert('Upload failed. Only JPG/PNG/WebP under 5MB allowed.');
    } finally {
      setImageUploadLoading(false);
      e.target.value = '';
    }
  };

  const handleAddImageUrl = () => {
    const trimmed = imageUrlInput.trim();
    if (!trimmed) return;
    setFormData((prev) => ({
      ...prev,
      images: [...(prev.images || []), trimmed],
    }));
    setImageUrlInput('');
  };

  const handleRemoveImage = (idx) => {
    setFormData((prev) => ({
      ...prev,
      images: (prev.images || []).filter((_, i) => i !== idx),
    }));
  };

  const currency = settings.currency_symbol || 'Rs.';

  return (
    <form onSubmit={onSubmit} className="space-y-4">
      {errorMsg && (
        <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs font-medium">
          {errorMsg}
        </div>
      )}

      <div>
        <label className="text-xs font-semibold text-charcoal-800 uppercase tracking-wider block mb-1">
          Product Name *
        </label>
        <input
          type="text"
          required
          value={formData.name}
          onChange={(e) => setFormData({ ...formData, name: e.target.value })}
          className="w-full px-4 py-2.5 rounded-xl bg-white border border-wood-200 text-sm focus:outline-none focus:ring-2 focus:ring-wood-500"
          placeholder="e.g. Kallisto Teak L-Sectional"
        />
      </div>

      <div>
        <label className="text-xs font-semibold text-charcoal-800 uppercase tracking-wider block mb-1">
          Unique Item ID (SKU)
        </label>
        <input
          type="text"
          value={formData.sku || ''}
          onChange={(e) => setFormData({ ...formData, sku: e.target.value })}
          className="w-full px-4 py-2.5 rounded-xl bg-white border border-wood-200 text-sm focus:outline-none focus:ring-2 focus:ring-wood-500"
          placeholder="Leave blank to generate one automatically"
        />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className="text-xs font-semibold text-charcoal-800 uppercase tracking-wider block mb-1">
            Category *
          </label>
          <select
            required
            value={formData.categoryId}
            onChange={(e) => handleCategoryChange(e.target.value)}
            className="w-full px-4 py-2.5 rounded-xl bg-white border border-wood-200 text-xs focus:outline-none focus:ring-2 focus:ring-wood-500 font-medium"
          >
            {categories.length === 0 && <option value="">Loading categories...</option>}
            {categories.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="text-xs font-semibold text-charcoal-800 uppercase tracking-wider block mb-1">
            Subcategory
          </label>
          <select
            value={formData.subcategoryId || ''}
            onChange={(e) => setFormData({ ...formData, subcategoryId: e.target.value })}
            disabled={subcategories.length === 0}
            className="w-full px-4 py-2.5 rounded-xl bg-white border border-wood-200 text-xs focus:outline-none focus:ring-2 focus:ring-wood-500 font-medium disabled:opacity-50"
          >
            <option value="">General / All {selectedCategory?.name || 'Items'}</option>
            {subcategories.map((sub) => (
              <option key={sub.id} value={sub.id}>
                {sub.name}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className="text-xs font-semibold text-charcoal-800 uppercase tracking-wider block mb-1">
            Design Style
          </label>
          <select
            value={formData.style}
            onChange={(e) => setFormData({ ...formData, style: e.target.value })}
            className="w-full px-4 py-2.5 rounded-xl bg-white border border-wood-200 text-xs focus:outline-none focus:ring-2 focus:ring-wood-500 font-medium"
          >
            <option value="Modern">Modern Architectural</option>
            <option value="Minimalist">Minimalist / Japandi</option>
            <option value="Classic">Classic Heritage</option>
            <option value="Rustic">Rustic Live Edge</option>
          </select>
        </div>

        <div>
          <label className="text-xs font-semibold text-charcoal-800 uppercase tracking-wider block mb-1">
            Recommended Room Size
          </label>
          <select
            value={formData.roomSize}
            onChange={(e) => setFormData({ ...formData, roomSize: e.target.value })}
            className="w-full px-4 py-2.5 rounded-xl bg-white border border-wood-200 text-xs focus:outline-none focus:ring-2 focus:ring-wood-500 font-medium"
          >
            <option value="Small">Small / Compact</option>
            <option value="Medium">Medium Standard</option>
            <option value="Large">Large / Master Suite</option>
          </select>
        </div>
      </div>

      <div className="p-3.5 rounded-xl bg-amber-50/70 border border-wood-200 flex items-center justify-between gap-4">
        <div>
          <span className="text-xs font-semibold text-charcoal-900 block">
            Price Upon Request
          </span>
          <span className="text-[11px] text-charcoal-600">
            Hide numeric price on the storefront and show &ldquo;Price upon request&rdquo; with a WhatsApp quote button.
          </span>
        </div>
        <label className="inline-flex items-center gap-2 cursor-pointer select-none flex-shrink-0">
          <input
            type="checkbox"
            checked={Boolean(formData.priceUponRequest)}
            onChange={(e) => setFormData({ ...formData, priceUponRequest: e.target.checked })}
            className="w-4 h-4 rounded border-wood-300 text-wood-700 focus:ring-wood-500"
          />
          <span className="text-xs font-semibold text-wood-800">
            {formData.priceUponRequest ? 'Enabled' : 'Disabled'}
          </span>
        </label>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <div>
          <label className="text-xs font-semibold text-charcoal-800 uppercase tracking-wider block mb-1">
            Retail Price ({currency}) {!formData.priceUponRequest && '*'}
          </label>
          <input
            type="number"
            required={!formData.priceUponRequest}
            min="0"
            step="0.01"
            value={formData.price}
            onChange={(e) => setFormData({ ...formData, price: e.target.value })}
            className="w-full px-3 py-2 rounded-xl bg-white border border-wood-200 text-xs font-serif font-bold"
            placeholder={formData.priceUponRequest ? 'Optional' : '0'}
          />
        </div>

        <div>
          <label className="text-xs font-semibold text-charcoal-800 uppercase tracking-wider block mb-1">
            Cost Price ({currency}) {!formData.priceUponRequest && '*'}
          </label>
          <input
            type="number"
            required={!formData.priceUponRequest}
            min="0"
            step="0.01"
            value={formData.costPrice}
            onChange={(e) => setFormData({ ...formData, costPrice: e.target.value })}
            className="w-full px-3 py-2 rounded-xl bg-white border border-wood-200 text-xs font-mono"
            placeholder={formData.priceUponRequest ? 'Optional' : '0'}
          />
        </div>

        <div>
          <label className="text-xs font-semibold text-charcoal-800 uppercase tracking-wider block mb-1">
            Stock Qty *
          </label>
          <input
            type="number"
            required
            min="0"
            value={formData.stockQuantity}
            onChange={(e) => setFormData({ ...formData, stockQuantity: e.target.value })}
            className="w-full px-3 py-2 rounded-xl bg-white border border-wood-200 text-xs font-mono"
          />
        </div>

        <div>
          <label className="text-xs font-semibold text-charcoal-800 uppercase tracking-wider block mb-1">
            Alert Threshold
          </label>
          <input
            type="number"
            min="0"
            value={formData.lowStockThreshold}
            onChange={(e) => setFormData({ ...formData, lowStockThreshold: e.target.value })}
            className="w-full px-3 py-2 rounded-xl bg-white border border-wood-200 text-xs font-mono"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div>
          <label className="text-xs font-semibold text-charcoal-800 uppercase tracking-wider block mb-1">
            Dimensions
          </label>
          <input
            type="text"
            value={formData.dimensions}
            onChange={(e) => setFormData({ ...formData, dimensions: e.target.value })}
            className="w-full px-4 py-2 rounded-xl bg-white border border-wood-200 text-xs"
            placeholder="W 210 x D 95 x H 85 cm"
          />
        </div>

        <div>
          <label className="text-xs font-semibold text-charcoal-800 uppercase tracking-wider block mb-1">
            Master Material
          </label>
          <input
            type="text"
            value={formData.material}
            onChange={(e) => setFormData({ ...formData, material: e.target.value })}
            className="w-full px-4 py-2 rounded-xl bg-white border border-wood-200 text-xs"
            placeholder="Solid Sri Lankan Teak"
          />
        </div>

        <div>
          <label className="text-xs font-semibold text-charcoal-800 uppercase tracking-wider block mb-1">
            Color / Finish
          </label>
          <input
            type="text"
            value={formData.color}
            onChange={(e) => setFormData({ ...formData, color: e.target.value })}
            className="w-full px-4 py-2 rounded-xl bg-white border border-wood-200 text-xs"
            placeholder="Warm Golden Teak"
          />
        </div>
      </div>

      <div>
        <label className="text-xs font-semibold text-charcoal-800 uppercase tracking-wider block mb-1">
          Description
        </label>
        <textarea
          rows={3}
          value={formData.description}
          onChange={(e) => setFormData({ ...formData, description: e.target.value })}
          className="w-full px-4 py-2 rounded-xl bg-white border border-wood-200 text-xs"
          placeholder="Describe joinery, timber finish, upholstery, and craftsmanship..."
        />
      </div>

      <label className="flex items-center gap-2.5 p-3 rounded-xl bg-white border border-wood-200 cursor-pointer select-none">
        <input
          type="checkbox"
          checked={Boolean(formData.isFeatured)}
          onChange={(e) => setFormData({ ...formData, isFeatured: e.target.checked })}
          className="rounded border-wood-300 text-wood-700 focus:ring-wood-500"
        />
        <Sparkles className="w-4 h-4 text-brass-500 flex-shrink-0" />
        <span className="text-xs font-medium text-charcoal-800">
          Feature this piece in highlighted showroom showcases
        </span>
      </label>

      {/* Photo Upload & Gallery */}
      <div className="space-y-2 pt-2 border-t border-wood-200">
        <label className="text-xs font-semibold text-charcoal-800 uppercase tracking-wider block">
          Showroom Photographs
        </label>
        <div className="flex flex-wrap items-center gap-3">
          <label className="cursor-pointer px-4 py-2 rounded-xl bg-wood-100 hover:bg-wood-200 text-wood-800 text-xs font-semibold flex items-center gap-1.5 transition-colors">
            <Upload className="w-3.5 h-3.5" />
            <span>{imageUploadLoading ? 'Uploading...' : 'Upload Photo'}</span>
            <input
              type="file"
              accept="image/*"
              onChange={handleFileUpload}
              className="hidden"
            />
          </label>
          <span className="text-[11px] text-charcoal-500">or paste image URL below:</span>
        </div>

        <div className="flex gap-2">
          <input
            type="text"
            placeholder="https://images.unsplash.com/..."
            value={imageUrlInput}
            onChange={(e) => setImageUrlInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                e.preventDefault();
                handleAddImageUrl();
              }
            }}
            className="flex-1 px-3 py-1.5 rounded-lg bg-white border border-wood-200 text-xs"
          />
          <button
            type="button"
            onClick={handleAddImageUrl}
            className="px-3 py-1.5 rounded-lg bg-charcoal-900 hover:bg-charcoal-800 text-white text-xs font-semibold"
          >
            Add URL
          </button>
        </div>

        {/* Thumbnail list */}
        <div className="flex gap-2 pt-2 overflow-x-auto">
          {(formData.images || []).length === 0 ? (
            <div className="flex items-center gap-1.5 text-[11px] text-charcoal-500 py-2">
              <ImageIcon className="w-4 h-4 text-wood-400" />
              <span>No photographs added yet.</span>
            </div>
          ) : (
            formData.images.map((img, idx) => (
              <div
                key={`${img}-${idx}`}
                className="relative w-16 h-16 flex-shrink-0 rounded-lg overflow-hidden border border-wood-200"
              >
                <img src={img} alt="preview" className="w-full h-full object-cover" />
                <button
                  type="button"
                  onClick={() => handleRemoveImage(idx)}
                  className="absolute top-0 right-0 p-1 bg-red-600 text-white rounded-bl"
                  title="Remove image"
                >
                  <X className="w-3 h-3" />
                </button>
              </div>
            ))
          )}
        </div>
      </div>

      <div className="pt-4 flex justify-end gap-3">
        {onCancel && (
          <button
            type="button"
            onClick={onCancel}
            className="px-4 py-2.5 rounded-xl border border-wood-200 text-xs font-semibold text-charcoal-700 hover:bg-white"
          >
            Cancel
          </button>
        )}
        <button
          type="submit"
          disabled={submitting}
          className="px-6 py-2.5 rounded-xl bg-wood-700 hover:bg-wood-800 text-white text-xs font-semibold uppercase tracking-wider shadow-md disabled:opacity-60"
        >
          {submitting ? 'Saving...' : submitLabel}
        </button>
      </div>
    </form>
  );
}

