import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle, Plus, Boxes, ExternalLink, ArrowLeft } from 'lucide-react';
import { apiRequest } from '../../utils/api';
import { useSettings } from '../../context/SettingsContext';
import { formatCurrency } from '../../utils/formatters';
import ProductForm, {
  DEFAULT_PRODUCT_IMAGE,
  getInitialProductForm,
} from '../../components/seller/ProductForm';

export default function SellerAddItemPage() {
  const { settings } = useSettings();
  const [categories, setCategories] = useState([]);
  const [formData, setFormData] = useState(() => getInitialProductForm());
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState(null);
  const [createdProduct, setCreatedProduct] = useState(null);

  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const res = await apiRequest('/categories');
        if (res.success && Array.isArray(res.data)) {
          setCategories(res.data);
          setFormData((prev) =>
            prev.categoryId ? prev : { ...prev, categoryId: res.data[0]?.id || '' }
          );
        }
      } catch (err) {
        console.warn('Failed to load categories', err);
      }
    };
    fetchCategories();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setErrorMsg(null);

    try {
      const payload = {
        ...formData,
        subcategoryId: formData.subcategoryId || null,
      };
      const res = await apiRequest('/products', {
        method: 'POST',
        body: JSON.stringify(payload),
      });

      if (res.success && res.data) {
        setCreatedProduct(res.data);
        setFormData(getInitialProductForm(categories[0]?.id || ''));
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    } catch (err) {
      setErrorMsg(err.message || 'Could not add item to the system. Please check all required fields.');
    } finally {
      setSubmitting(false);
    }
  };

  const retail = parseFloat(formData.price) || 0;
  const cost = parseFloat(formData.costPrice) || 0;
  const unitProfit = retail - cost;
  const marginPct = retail > 0 ? ((unitProfit / retail) * 100).toFixed(1) : '0.0';
  const selectedCategoryName =
    categories.find((c) => c.id === formData.categoryId)?.name || 'Showroom Piece';
  const previewImage = formData.images?.[0] || DEFAULT_PRODUCT_IMAGE;

  return (
    <div className="p-8 space-y-8 max-w-7xl mx-auto">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="text-[10px] uppercase font-bold tracking-widest text-wood-600">
            Catalog &amp; Showroom Entry
          </span>
          <h1 className="font-serif text-3xl font-bold text-charcoal-950 mt-0.5">
            Add New Item to System
          </h1>
          <p className="text-xs text-charcoal-600 mt-1">
            Publish a new furniture piece directly to your live showroom catalog and inventory.
          </p>
        </div>

        <Link
          to="/seller-admin/inventory"
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white hover:bg-wood-50 border border-wood-200 text-charcoal-800 text-xs font-semibold shadow-sm transition-all self-start sm:self-auto"
        >
          <ArrowLeft className="w-4 h-4 text-wood-600" />
          <span>Back to Inventory</span>
        </Link>
      </div>

      {/* Created Success Banner */}
      {createdProduct && (
        <div className="p-6 rounded-2xl bg-emerald-50 border border-emerald-200 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-soft">
          <div className="flex items-start gap-3">
            <CheckCircle className="w-6 h-6 text-emerald-600 flex-shrink-0 mt-0.5" />
            <div>
              <h3 className="font-serif text-lg font-bold text-emerald-950">
                "{createdProduct.name}" added to the system
              </h3>
              <p className="text-xs text-emerald-800 mt-0.5">
                Item ID: <span className="font-mono font-semibold">{createdProduct.sku || createdProduct.slug}</span>
                {' • '}It is now active in inventory ({createdProduct.stockQuantity} in stock) and visible in the customer showroom.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setCreatedProduct(null)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-semibold"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add Another</span>
            </button>
            <Link
              to="/seller-admin/inventory"
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white border border-emerald-300 text-emerald-900 hover:bg-emerald-100 text-xs font-semibold"
            >
              <Boxes className="w-3.5 h-3.5" />
              <span>View Inventory</span>
            </Link>
            <Link
              to={`/product/${createdProduct.slug}`}
              target="_blank"
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white border border-emerald-300 text-emerald-900 hover:bg-emerald-100 text-xs font-semibold"
            >
              <span>View Live</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>
      )}

      {/* Main Split: Form & Live Preview */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <div className="lg:col-span-8 p-6 sm:p-8 rounded-3xl bg-white border border-wood-200 shadow-soft">
          <ProductForm
            formData={formData}
            setFormData={setFormData}
            categories={categories}
            onSubmit={handleSubmit}
            onCancel={() => {
              setErrorMsg(null);
              setFormData(getInitialProductForm(categories[0]?.id || ''));
            }}
            submitLabel="Add Item to System"
            submitting={submitting}
            errorMsg={errorMsg}
          />
        </div>

        {/* Right Column: Live Showroom Card & Margin Preview */}
        <div className="lg:col-span-4 space-y-6 lg:sticky lg:top-24">
          <div className="p-6 rounded-3xl bg-white border border-wood-200 shadow-soft space-y-4">
            <span className="text-[10px] uppercase font-bold tracking-widest text-wood-600 block">
              Live Customer Card Preview
            </span>

            <div className="rounded-2xl border border-wood-200/70 overflow-hidden bg-cream-50/40">
              <div className="aspect-[4/3] bg-cream-100 overflow-hidden relative">
                <img
                  src={previewImage}
                  alt={formData.name || 'Preview'}
                  className="w-full h-full object-cover"
                />
                <span className="absolute top-3 left-3 px-2.5 py-0.5 rounded-md text-[10px] font-semibold uppercase tracking-wider bg-emerald-600/90 text-white">
                  {Number(formData.stockQuantity) > 0 ? 'In Stock' : 'Out of Stock'}
                </span>
              </div>

              <div className="p-4 space-y-1.5">
                <div className="flex items-center justify-between text-[11px] text-wood-600 font-medium">
                  <span>{selectedCategoryName}</span>
                  <span className="text-charcoal-500">{formData.style}</span>
                </div>
                <h3 className="font-serif text-base font-bold text-charcoal-950 line-clamp-1">
                  {formData.name || 'New Showroom Creation'}
                </h3>
                <p className="text-xs text-charcoal-600 line-clamp-1">{formData.material}</p>
                <p className="text-[11px] text-wood-800/70 font-mono">{formData.dimensions}</p>
                <div className="pt-2 border-t border-wood-100 font-serif text-lg font-bold text-charcoal-950">
                  {formData.priceUponRequest ? (
                    <span className="text-sm text-teal-800 font-semibold">Price upon request</span>
                  ) : (
                    formatCurrency(retail, settings.currency_symbol)
                  )}
                </div>
              </div>
            </div>
          </div>

          <div className="p-6 rounded-3xl bg-charcoal-950 text-white shadow-xl space-y-3">
            <span className="text-[10px] uppercase font-bold tracking-widest text-brass-400 block">
              Unit Economics Preview
            </span>
            <div className="flex items-center justify-between text-xs">
              <span className="text-cream-300/70">Retail Price</span>
              <span className="font-serif font-bold text-white">
                {formatCurrency(retail, settings.currency_symbol)}
              </span>
            </div>
            <div className="flex items-center justify-between text-xs">
              <span className="text-cream-300/70">Cost Price</span>
              <span className="font-mono text-cream-200">
                {formatCurrency(cost, settings.currency_symbol)}
              </span>
            </div>
            <div className="pt-3 border-t border-white/10 flex items-center justify-between">
              <span className="text-xs text-cream-200">Estimated Unit Profit</span>
              <span
                className={`font-serif text-lg font-bold ${
                  unitProfit >= 0 ? 'text-emerald-400' : 'text-red-400'
                }`}
              >
                {formatCurrency(unitProfit, settings.currency_symbol)} ({marginPct}%)
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

