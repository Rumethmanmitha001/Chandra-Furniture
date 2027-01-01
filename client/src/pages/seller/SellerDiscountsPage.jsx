import React, { useState, useEffect, useMemo } from 'react';
import {
  Tag,
  Plus,
  Trash2,
  X,
  Search,
  Save,
  RotateCcw,
  CheckCircle,
  AlertCircle,
} from 'lucide-react';
import { apiRequest } from '../../utils/api';
import { useSettings } from '../../context/SettingsContext';
import { formatCurrency, formatDiscountLabel } from '../../utils/formatters';

const FALLBACK_IMAGE =
  'https://images.unsplash.com/photo-1555041469-a586c61ea9bc?auto=format&fit=crop&w=400&q=80';

function getProductThumb(images) {
  if (Array.isArray(images) && images.length > 0) return images[0];
  if (typeof images === 'string') {
    try {
      const parsed = JSON.parse(images);
      if (Array.isArray(parsed) && parsed.length > 0) return parsed[0];
    } catch {
      if (images.startsWith('http') || images.startsWith('/')) return images;
    }
  }
  return FALLBACK_IMAGE;
}

function defaultEndDateInput() {
  return new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0];
}

function toDateInput(value) {
  if (!value) return defaultEndDateInput();
  const parsed = new Date(value);
  return Number.isNaN(parsed.getTime()) ? defaultEndDateInput() : parsed.toISOString().split('T')[0];
}

export default function SellerDiscountsPage() {
  const { settings } = useSettings();
  const currency = settings.currency_symbol || 'Rs.';

  const [discounts, setDiscounts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);

  // Per-item discount editor state
  const [itemSearch, setItemSearch] = useState('');
  const [onlyDiscounted, setOnlyDiscounted] = useState(false);
  // { [productId]: { discountType, value, endDate } }
  const [itemDrafts, setItemDrafts] = useState({});
  const [savingItemId, setSavingItemId] = useState(null);
  const [savingAllItems, setSavingAllItems] = useState(false);
  const [statusMessage, setStatusMessage] = useState(null);

  const [formData, setFormData] = useState({
    title: '',
    discountType: 'PERCENTAGE',
    value: '15',
    appliesTo: 'PRODUCT',
    targetCategoryId: '',
    targetProductIds: [],
    startDate: new Date().toISOString().split('T')[0],
    endDate: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
    bannerText: '',
  });

  const fetchDiscounts = async () => {
    setLoading(true);
    try {
      const [discRes, catRes, productRes] = await Promise.all([
        apiRequest('/discounts'),
        apiRequest('/categories'),
        apiRequest('/products/seller/inventory'),
      ]);
      if (discRes.success) setDiscounts(discRes.data);
      if (catRes.success) setCategories(catRes.data);
      if (productRes.success) {
        setProducts(productRes.data.filter((product) => product.isActive));
      }
    } catch (e) {
      console.warn('Error loading discounts', e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDiscounts();
  }, []);

  // Map each productId -> its latest single-item PRODUCT discount
  const singleItemDiscountMap = useMemo(() => {
    const map = {};
    for (const d of discounts) {
      if (d.appliesTo !== 'PRODUCT' || !d.targetProductIds || !d.isActive) continue;
      try {
        const ids = JSON.parse(d.targetProductIds);
        if (Array.isArray(ids) && ids.length === 1 && !map[ids[0]]) {
          map[ids[0]] = d;
        }
      } catch {
        // ignore malformed targetProductIds
      }
    }
    return map;
  }, [discounts]);

  const getItemDraft = (productId) => {
    const existing = singleItemDiscountMap[productId];
    const draft = itemDrafts[productId] || {};
    return {
      discountType: draft.discountType ?? existing?.discountType ?? 'PERCENTAGE',
      value: draft.value ?? (existing ? String(existing.value) : ''),
      endDate: draft.endDate ?? (existing ? toDateInput(existing.endDate) : defaultEndDateInput()),
    };
  };

  const isItemModified = (productId) => {
    const draft = itemDrafts[productId];
    if (!draft) return false;
    const existing = singleItemDiscountMap[productId];
    const current = getItemDraft(productId);
    if (!existing) {
      return Number(current.value) > 0;
    }
    return (
      current.discountType !== existing.discountType ||
      String(current.value) !== String(existing.value) ||
      current.endDate !== toDateInput(existing.endDate)
    );
  };

  const modifiedItemProducts = useMemo(
    () => products.filter((p) => !p.priceUponRequest && isItemModified(p.id)),
    [products, itemDrafts, singleItemDiscountMap]
  );

  const filteredItemProducts = useMemo(() => {
    return products.filter((p) => {
      const q = itemSearch.trim().toLowerCase();
      const matchesSearch =
        !q ||
        p.name.toLowerCase().includes(q) ||
        (p.material || '').toLowerCase().includes(q);
      const hasItemDisc = Boolean(singleItemDiscountMap[p.id]);
      const matchesDisc = !onlyDiscounted || hasItemDisc || isItemModified(p.id);
      return matchesSearch && matchesDisc;
    });
  }, [products, itemSearch, onlyDiscounted, singleItemDiscountMap, itemDrafts]);

  const handleItemFieldChange = (productId, field, value) => {
    setStatusMessage(null);
    setItemDrafts((prev) => ({
      ...prev,
      [productId]: {
        ...(prev[productId] || {}),
        [field]: value,
      },
    }));
  };

  const handleResetItemDraft = (productId) => {
    setItemDrafts((prev) => {
      const next = { ...prev };
      delete next[productId];
      return next;
    });
  };

  const saveItemUpdates = async (targetProducts, singleId = null) => {
    if (targetProducts.length === 0) return;

    const updates = targetProducts.map((p) => {
      const current = getItemDraft(p.id);
      return {
        productId: p.id,
        discountType: current.discountType,
        value: current.value === '' ? 0 : parseFloat(current.value),
        endDate: current.endDate,
      };
    });

    if (singleId) setSavingItemId(singleId);
    else setSavingAllItems(true);
    setStatusMessage(null);

    try {
      const res = await apiRequest('/discounts/seller/item-discounts', {
        method: 'POST',
        body: JSON.stringify({ updates }),
      });
      if (res.success) {
        await fetchDiscounts();
        setItemDrafts((prev) => {
          const next = { ...prev };
          targetProducts.forEach((p) => delete next[p.id]);
          return next;
        });
        setStatusMessage({
          type: 'success',
          text:
            targetProducts.length === 1
              ? `Saved discount for "${targetProducts[0].name}".`
              : `Saved discounts for ${targetProducts.length} items.`,
        });
      }
    } catch (err) {
      setStatusMessage({ type: 'error', text: err.message || 'Failed to save item discount.' });
    } finally {
      setSavingItemId(null);
      setSavingAllItems(false);
    }
  };

  const handleRemoveItemDiscount = async (product) => {
    const existing = singleItemDiscountMap[product.id];
    if (!existing) {
      handleResetItemDraft(product.id);
      return;
    }
    setSavingItemId(product.id);
    setStatusMessage(null);
    try {
      await apiRequest(`/discounts/${existing.id}`, { method: 'DELETE' });
      await fetchDiscounts();
      handleResetItemDraft(product.id);
      setStatusMessage({
        type: 'success',
        text: `Removed discount from "${product.name}".`,
      });
    } catch {
      setStatusMessage({ type: 'error', text: 'Failed to remove item discount.' });
    } finally {
      setSavingItemId(null);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this promotional discount?')) return;
    try {
      await apiRequest(`/discounts/${id}`, { method: 'DELETE' });
      setDiscounts((prev) => prev.filter((d) => d.id !== id));
    } catch (e) {
      alert('Delete failed');
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const res = await apiRequest('/discounts', {
        method: 'POST',
        body: JSON.stringify(formData),
      });
      if (res.success) {
        fetchDiscounts();
        setModalOpen(false);
      }
    } catch (err) {
      alert(err.message || 'Failed to create discount');
    }
  };

  return (
    <div className="p-8 space-y-8 max-w-7xl mx-auto">
      {/* Top Action Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="text-[10px] uppercase font-bold tracking-widest text-wood-600">
            Single-Item Promotions
          </span>
          <h1 className="font-serif text-3xl font-bold text-charcoal-950 mt-0.5">
            Discount Management
          </h1>
          <p className="text-xs text-charcoal-600 mt-1">
            Set individual discounts for each product directly below — no category grouping required.
          </p>
        </div>

        <button
          onClick={() => setModalOpen(true)}
          className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-white hover:bg-wood-50 border border-wood-200 text-charcoal-800 text-xs font-semibold uppercase tracking-wider shadow-sm transition-all"
        >
          <Plus className="w-4 h-4 text-wood-700" />
          <span>Schedule Custom Campaign</span>
        </button>
      </div>

      {/* Feedback Banner */}
      {statusMessage && (
        <div
          className={`p-4 rounded-2xl border text-xs font-medium flex items-center gap-2.5 ${
            statusMessage.type === 'success'
              ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
              : 'bg-red-50 border-red-200 text-red-800'
          }`}
        >
          {statusMessage.type === 'success' ? (
            <CheckCircle className="w-4 h-4 text-emerald-600 flex-shrink-0" />
          ) : (
            <AlertCircle className="w-4 h-4 text-red-600 flex-shrink-0" />
          )}
          <span>{statusMessage.text}</span>
        </div>
      )}

      {/* INDIVIDUAL ITEM DISCOUNTS SECTION */}
      <section className="rounded-3xl bg-white border border-wood-200 shadow-soft overflow-hidden">
        <div className="p-6 border-b border-wood-100 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div>
            <h2 className="font-serif text-xl font-bold text-charcoal-950 flex items-center gap-2">
              <Tag className="w-5 h-5 text-terracotta-500" />
              <span>Individual Item Discounts</span>
            </h2>
            <p className="text-xs text-charcoal-500 mt-0.5">
              Enter a percentage (%) or fixed amount ({currency}) for any single product and save.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-charcoal-400" />
              <input
                type="text"
                value={itemSearch}
                onChange={(e) => setItemSearch(e.target.value)}
                placeholder="Search product..."
                className="pl-9 pr-3 py-2 rounded-xl bg-cream-50 border border-wood-200 text-xs focus:outline-none focus:ring-1 focus:ring-wood-500"
              />
            </div>

            <label className="inline-flex items-center gap-2 px-3 py-2 rounded-xl bg-cream-50 border border-wood-200 text-xs font-medium cursor-pointer select-none">
              <input
                type="checkbox"
                checked={onlyDiscounted}
                onChange={(e) => setOnlyDiscounted(e.target.checked)}
                className="rounded border-wood-300 text-wood-700"
              />
              <span>Discounted only</span>
            </label>

            <button
              type="button"
              onClick={() => saveItemUpdates(modifiedItemProducts)}
              disabled={modifiedItemProducts.length === 0 || savingAllItems}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-wood-700 hover:bg-wood-800 text-white text-xs font-semibold uppercase tracking-wider shadow-sm disabled:opacity-40"
            >
              <Save className="w-3.5 h-3.5" />
              <span>
                {savingAllItems
                  ? 'Saving...'
                  : `Save All${modifiedItemProducts.length > 0 ? ` (${modifiedItemProducts.length})` : ''}`}
              </span>
            </button>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-cream-100/70 border-b border-wood-200 uppercase text-[10px] tracking-wider text-charcoal-600 font-bold">
              <tr>
                <th className="py-3.5 px-6">Product</th>
                <th className="py-3.5 px-4">Original Price</th>
                <th className="py-3.5 px-4">Discount Type</th>
                <th className="py-3.5 px-4">Discount Value</th>
                <th className="py-3.5 px-4">Valid Until</th>
                <th className="py-3.5 px-4">Final Price</th>
                <th className="py-3.5 px-6 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-wood-100">
              {loading ? (
                <tr>
                  <td colSpan={7} className="py-10 text-center text-charcoal-500">
                    Loading products...
                  </td>
                </tr>
              ) : filteredItemProducts.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-10 text-center text-charcoal-500">
                    No matching products found.
                  </td>
                </tr>
              ) : (
                filteredItemProducts.map((p) => {
                  const existing = singleItemDiscountMap[p.id];
                  const current = getItemDraft(p.id);
                  const modified = isItemModified(p.id);
                  const numericVal = parseFloat(current.value) || 0;
                  const finalPrice =
                    numericVal > 0
                      ? current.discountType === 'PERCENTAGE'
                        ? Math.max(0, Math.round(p.price * (1 - numericVal / 100)))
                        : Math.max(0, Math.round(p.price - numericVal))
                      : p.price;

                  return (
                    <tr
                      key={p.id}
                      className={`transition-colors ${
                        modified ? 'bg-amber-50/40' : 'hover:bg-cream-50/50'
                      }`}
                    >
                      <td className="py-3 px-6">
                        <div className="flex items-center gap-3">
                          <img
                            src={getProductThumb(p.images)}
                            alt={p.name}
                            className="w-10 h-10 rounded-lg object-cover bg-cream-100 border border-wood-200 flex-shrink-0"
                          />
                          <div>
                            <span className="font-serif font-bold text-sm text-charcoal-900 block">
                              {p.name}
                            </span>
                            <span className="text-[10px] text-charcoal-500">{p.material}</span>
                          </div>
                        </div>
                      </td>

                      <td className="py-3 px-4 font-serif font-bold text-charcoal-800">
                        {p.priceUponRequest ? (
                          <span className="px-2 py-0.5 rounded text-[10px] font-sans font-bold uppercase bg-teal-50 text-teal-800 border border-teal-200">
                            Upon Request
                          </span>
                        ) : (
                          formatCurrency(p.price, currency)
                        )}
                      </td>

                      <td className="py-3 px-4">
                        <select
                          disabled={p.priceUponRequest}
                          value={current.discountType}
                          onChange={(e) =>
                            handleItemFieldChange(p.id, 'discountType', e.target.value)
                          }
                          className="px-2.5 py-1.5 rounded-lg bg-cream-50 border border-wood-200 text-xs font-medium disabled:opacity-50"
                        >
                          <option value="PERCENTAGE">% Off</option>
                          <option value="FIXED">{currency} Off</option>
                        </select>
                      </td>

                      <td className="py-3 px-4">
                        <input
                          type="number"
                          min="0"
                          step="any"
                          disabled={p.priceUponRequest}
                          value={current.value}
                          onChange={(e) => handleItemFieldChange(p.id, 'value', e.target.value)}
                          placeholder="0"
                          className={`w-24 px-3 py-1.5 rounded-lg border text-xs font-mono font-bold disabled:opacity-50 ${
                            modified
                              ? 'border-wood-600 bg-white ring-1 ring-wood-400'
                              : 'border-wood-200 bg-cream-50'
                          }`}
                        />
                      </td>

                      <td className="py-3 px-4">
                        <input
                          type="date"
                          disabled={p.priceUponRequest}
                          value={current.endDate}
                          onChange={(e) => handleItemFieldChange(p.id, 'endDate', e.target.value)}
                          className="px-2.5 py-1.5 rounded-lg bg-cream-50 border border-wood-200 text-[11px] font-mono disabled:opacity-50"
                        />
                      </td>

                      <td className="py-3 px-4">
                        {p.priceUponRequest ? (
                          <span className="text-[11px] text-charcoal-400">N/A</span>
                        ) : numericVal > 0 ? (
                          <div>
                            <span className="font-serif font-bold text-emerald-700 block">
                              {formatCurrency(finalPrice, currency)}
                            </span>
                            <span className="text-[10px] text-terracotta-600 font-semibold">
                              {formatDiscountLabel(numericVal, current.discountType, currency)}
                            </span>
                          </div>
                        ) : (
                          <span className="text-charcoal-400">No discount</span>
                        )}
                      </td>

                      <td className="py-3 px-6 text-right">
                        {p.priceUponRequest ? (
                          <span className="text-[10px] text-charcoal-400">—</span>
                        ) : (
                          <div className="inline-flex items-center gap-1.5">
                            {modified && (
                              <>
                                <button
                                  type="button"
                                  onClick={() => saveItemUpdates([p], p.id)}
                                  disabled={savingItemId === p.id}
                                  className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-[11px] font-semibold"
                                  title="Save item discount"
                                >
                                  <Save className="w-3.5 h-3.5" />
                                  <span>{savingItemId === p.id ? '...' : 'Save'}</span>
                                </button>
                                <button
                                  type="button"
                                  onClick={() => handleResetItemDraft(p.id)}
                                  className="p-1.5 rounded-lg text-charcoal-500 hover:bg-wood-100"
                                  title="Reset"
                                >
                                  <RotateCcw className="w-3.5 h-3.5" />
                                </button>
                              </>
                            )}
                            {existing && (
                              <button
                                type="button"
                                onClick={() => handleRemoveItemDiscount(p)}
                                disabled={savingItemId === p.id}
                                className="p-1.5 rounded-lg text-charcoal-500 hover:text-red-600 hover:bg-red-50"
                                title="Remove discount"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            )}
                          </div>
                        )}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </section>

      {/* ACTIVE & SCHEDULED PROMOTIONS TABLE */}
      <div className="space-y-3">
        <h2 className="font-serif text-lg font-bold text-charcoal-950">
          All Scheduled Discounts ({discounts.length})
        </h2>
        <div className="rounded-3xl bg-white border border-wood-200 shadow-soft overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-cream-100/70 border-b border-wood-200 uppercase text-[10px] tracking-wider text-charcoal-600 font-bold">
                <tr>
                  <th className="py-4 px-6">Promotion Title</th>
                  <th className="py-4 px-4">Discount Rate</th>
                  <th className="py-4 px-4">Scope</th>
                  <th className="py-4 px-4">Schedule Period</th>
                  <th className="py-4 px-4">Status</th>
                  <th className="py-4 px-6 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-wood-100">
                {discounts.map((d) => {
                  const now = new Date();
                  const start = new Date(d.startDate);
                  const end = new Date(d.endDate);
                  const isLive = d.isActive && now >= start && now <= end;
                  const isUpcoming = d.isActive && now < start;
                  let targetProductIds = [];
                  if (d.appliesTo === 'PRODUCT' && d.targetProductIds) {
                    try {
                      targetProductIds = JSON.parse(d.targetProductIds);
                    } catch (error) {
                      console.warn(`Could not read product targets for discount ${d.id}`, error);
                    }
                  }
                  const targetProductNames = Array.isArray(targetProductIds)
                    ? targetProductIds
                        .map((id) => products.find((product) => product.id === id)?.name || id)
                        .join(', ')
                    : '';

                  return (
                    <tr key={d.id} className="hover:bg-cream-50/50 transition-colors">
                      <td className="py-4 px-6">
                        <div className="font-bold text-charcoal-900 font-serif text-sm">
                          {d.title}
                        </div>
                        <span className="text-[11px] text-charcoal-500 font-light block">
                          {d.bannerText || 'No popup banner text set.'}
                        </span>
                      </td>

                      <td className="py-4 px-4 font-serif font-bold text-sm text-wood-800">
                        {formatDiscountLabel(d.value, d.discountType, currency)}
                      </td>

                      <td className="py-4 px-4 font-medium text-charcoal-700">
                        {d.appliesTo === 'ALL'
                          ? 'All Showroom Pieces'
                          : d.appliesTo === 'CATEGORY'
                            ? `Category: ${categories.find((c) => c.id === d.targetCategoryId)?.name || 'Domain'}`
                            : `Item: ${targetProductNames || 'No item selected'}`}
                      </td>

                      <td className="py-4 px-4 text-charcoal-600 font-mono text-[11px]">
                        {start.toLocaleDateString()} — {end.toLocaleDateString()}
                      </td>

                      <td className="py-4 px-4">
                        {isLive ? (
                          <span className="px-2.5 py-0.5 rounded text-[10px] font-bold uppercase bg-emerald-100 text-emerald-800 border border-emerald-200">
                            Live Active
                          </span>
                        ) : isUpcoming ? (
                          <span className="px-2.5 py-0.5 rounded text-[10px] font-bold uppercase bg-blue-100 text-blue-800 border border-blue-200">
                            Scheduled
                          </span>
                        ) : (
                          <span className="px-2.5 py-0.5 rounded text-[10px] font-bold uppercase bg-charcoal-200 text-charcoal-700">
                            Expired
                          </span>
                        )}
                      </td>

                      <td className="py-4 px-6 text-right">
                        <button
                          onClick={() => handleDelete(d.id)}
                          className="p-1.5 rounded-lg text-charcoal-500 hover:text-red-600 hover:bg-red-50"
                          title="Delete Promotion"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* CREATE DISCOUNT MODAL */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            className="fixed inset-0 bg-charcoal-950/70 backdrop-blur-sm"
            onClick={() => setModalOpen(false)}
          />

          <div className="relative w-full max-w-lg bg-cream-50 rounded-3xl p-8 shadow-2xl border border-wood-200 z-10">
            <button
              onClick={() => setModalOpen(false)}
              className="absolute top-5 right-5 p-2 rounded-full text-charcoal-700 hover:bg-wood-100"
            >
              <X className="w-5 h-5" />
            </button>

            <h3 className="font-serif text-2xl font-bold text-charcoal-950 mb-1">
              Schedule Promotional Discount
            </h3>
            <p className="text-xs text-charcoal-600 mb-6">
              Active discounts automatically display on the homepage pop-up and the Offers page.
            </p>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="text-xs font-semibold text-charcoal-800 uppercase tracking-wider block mb-1">
                  Campaign Title *
                </label>
                <input
                  type="text"
                  required
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  className="w-full px-4 py-2.5 rounded-xl bg-white border border-wood-200 text-sm focus:outline-none focus:ring-2 focus:ring-wood-500"
                  placeholder="e.g. Weekend Sofa Special"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-semibold text-charcoal-800 uppercase tracking-wider block mb-1">
                    Discount Type
                  </label>
                  <select
                    value={formData.discountType}
                    onChange={(e) => setFormData({ ...formData, discountType: e.target.value })}
                    className="w-full px-4 py-2.5 rounded-xl bg-white border border-wood-200 text-xs font-medium focus:outline-none"
                  >
                    <option value="PERCENTAGE">Percentage (%)</option>
                    <option value="FIXED">Fixed Amount ({currency})</option>
                  </select>
                </div>

                <div>
                  <label className="text-xs font-semibold text-charcoal-800 uppercase tracking-wider block mb-1">
                    Rate Value *
                  </label>
                  <input
                    type="number"
                    required
                    min="1"
                    value={formData.value}
                    onChange={(e) => setFormData({ ...formData, value: e.target.value })}
                    className="w-full px-4 py-2.5 rounded-xl bg-white border border-wood-200 text-xs font-bold font-serif"
                    placeholder="15"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-semibold text-charcoal-800 uppercase tracking-wider block mb-1">
                    Applies To
                  </label>
                  <select
                    value={formData.appliesTo}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        appliesTo: e.target.value,
                        targetCategoryId: '',
                        targetProductIds: [],
                      })
                    }
                    className="w-full px-4 py-2.5 rounded-xl bg-white border border-wood-200 text-xs font-medium focus:outline-none"
                  >
                    <option value="PRODUCT">Single Product</option>
                    <option value="ALL">All Showroom Pieces</option>
                  </select>
                </div>

                {formData.appliesTo === 'PRODUCT' && (
                  <div>
                    <label className="text-xs font-semibold text-charcoal-800 uppercase tracking-wider block mb-1">
                      Target Product
                    </label>
                    <select
                      required
                      value={formData.targetProductIds[0] || ''}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          targetProductIds: e.target.value ? [e.target.value] : [],
                        })
                      }
                      className="w-full px-4 py-2.5 rounded-xl bg-white border border-wood-200 text-xs font-medium focus:outline-none"
                    >
                      <option value="">
                        {products.length ? 'Select product...' : 'No active products available'}
                      </option>
                      {products.map((product) => (
                        <option key={product.id} value={product.id}>
                          {product.name}
                        </option>
                      ))}
                    </select>
                  </div>
                )}
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-semibold text-charcoal-800 uppercase tracking-wider block mb-1">
                    Start Date
                  </label>
                  <input
                    type="date"
                    required
                    value={formData.startDate}
                    onChange={(e) => setFormData({ ...formData, startDate: e.target.value })}
                    className="w-full px-4 py-2 rounded-xl bg-white border border-wood-200 text-xs font-mono"
                  />
                </div>

                <div>
                  <label className="text-xs font-semibold text-charcoal-800 uppercase tracking-wider block mb-1">
                    End Date
                  </label>
                  <input
                    type="date"
                    required
                    value={formData.endDate}
                    onChange={(e) => setFormData({ ...formData, endDate: e.target.value })}
                    className="w-full px-4 py-2 rounded-xl bg-white border border-wood-200 text-xs font-mono"
                  />
                </div>
              </div>

              <div>
                <label className="text-xs font-semibold text-charcoal-800 uppercase tracking-wider block mb-1">
                  Pop-up Banner Text
                </label>
                <input
                  type="text"
                  value={formData.bannerText}
                  onChange={(e) => setFormData({ ...formData, bannerText: e.target.value })}
                  className="w-full px-4 py-2.5 rounded-xl bg-white border border-wood-200 text-xs"
                  placeholder="✨ Limited Showroom Offer: 15% Off Handcrafted Sofas!"
                />
              </div>

              <div className="pt-4 flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="px-4 py-2.5 rounded-xl border border-wood-200 text-xs font-semibold text-charcoal-700"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-6 py-2.5 rounded-xl bg-wood-700 hover:bg-wood-800 text-white text-xs font-semibold uppercase tracking-wider shadow-md"
                >
                  Activate Schedule
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
