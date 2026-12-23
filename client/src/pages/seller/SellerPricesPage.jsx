import React, { useState, useEffect, useMemo } from 'react';
import {
  Search,
  Save,
  RotateCcw,
  CheckCircle,
  AlertCircle,
  Percent,
  ArrowLeft,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { apiRequest } from '../../utils/api';
import { useSettings } from '../../context/SettingsContext';
import { formatCurrency } from '../../utils/formatters';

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

export default function SellerPricesPage() {
  const { settings } = useSettings();
  const currency = settings.currency_symbol || 'Rs.';

  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);

  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('');
  const [onlyModified, setOnlyModified] = useState(false);

  // { [productId]: { price: string, costPrice: string } }
  const [drafts, setDrafts] = useState({});
  const [selectedIds, setSelectedIds] = useState([]);

  // Bulk adjustment controls
  const [bulkMode, setBulkMode] = useState('PERCENT'); // PERCENT | FIXED
  const [bulkValue, setBulkValue] = useState('');
  const [bulkField, setBulkField] = useState('RETAIL'); // RETAIL | BOTH

  const [savingAll, setSavingAll] = useState(false);
  const [savingRowId, setSavingRowId] = useState(null);
  const [statusMessage, setStatusMessage] = useState(null); // { type: 'success' | 'error', text }

  const fetchData = async () => {
    setLoading(true);
    try {
      const [prodRes, catRes] = await Promise.all([
        apiRequest('/products/seller/inventory'),
        apiRequest('/categories'),
      ]);
      if (prodRes.success) setProducts(prodRes.data);
      if (catRes.success) setCategories(catRes.data);
    } catch (err) {
      setStatusMessage({ type: 'error', text: 'Failed to load showroom products.' });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const isRowModified = (product) => {
    const draft = drafts[product.id];
    if (!draft) return false;
    const priceChanged =
      draft.price !== undefined && Number(draft.price) !== Number(product.price);
    const costChanged =
      draft.costPrice !== undefined && Number(draft.costPrice) !== Number(product.costPrice);
    const modeChanged =
      draft.priceUponRequest !== undefined &&
      Boolean(draft.priceUponRequest) !== Boolean(product.priceUponRequest);
    return priceChanged || costChanged || modeChanged;
  };

  const modifiedProducts = useMemo(
    () => products.filter((p) => isRowModified(p)),
    [products, drafts]
  );

  const filteredProducts = useMemo(() => {
    return products.filter((p) => {
      const q = search.trim().toLowerCase();
      const matchesSearch =
        !q ||
        p.name.toLowerCase().includes(q) ||
        (p.material || '').toLowerCase().includes(q);
      const matchesCat = !selectedCategory || p.categoryId === selectedCategory;
      const matchesMod = !onlyModified || isRowModified(p);
      return matchesSearch && matchesCat && matchesMod;
    });
  }, [products, search, selectedCategory, onlyModified, drafts]);

  const getFieldValue = (product, field) => {
    const draftVal = drafts[product.id]?.[field];
    return draftVal !== undefined ? draftVal : String(product[field] ?? '');
  };

  const getBooleanField = (product, field) => {
    const draftVal = drafts[product.id]?.[field];
    return draftVal !== undefined ? Boolean(draftVal) : Boolean(product[field]);
  };

  const handleFieldChange = (product, field, value) => {
    setStatusMessage(null);
    setDrafts((prev) => ({
      ...prev,
      [product.id]: {
        ...(prev[product.id] || {}),
        [field]: value,
      },
    }));
  };

  const handleResetRow = (productId) => {
    setDrafts((prev) => {
      const next = { ...prev };
      delete next[productId];
      return next;
    });
  };

  const handleDiscardAll = () => {
    setDrafts({});
    setStatusMessage(null);
  };

  const buildUpdatePayload = (product) => {
    const rawPrice = getFieldValue(product, 'price');
    const rawCost = getFieldValue(product, 'costPrice');
    const priceUponRequest = getBooleanField(product, 'priceUponRequest');
    return {
      id: product.id,
      price: rawPrice === '' && priceUponRequest ? 0 : parseFloat(rawPrice),
      costPrice: rawCost === '' && priceUponRequest ? 0 : parseFloat(rawCost),
      priceUponRequest,
    };
  };

  const validateUpdates = (updates) => {
    for (const u of updates) {
      if (!Number.isFinite(u.price) || u.price < 0 || !Number.isFinite(u.costPrice) || u.costPrice < 0) {
        return 'All retail and cost prices must be valid non-negative numbers.';
      }
    }
    return null;
  };

  const applySavedResults = (savedRows) => {
    const byId = new Map(savedRows.map((r) => [r.id, r]));
    setProducts((prev) =>
      prev.map((p) => (byId.has(p.id) ? { ...p, ...byId.get(p.id) } : p))
    );
    setDrafts((prev) => {
      const next = { ...prev };
      savedRows.forEach((r) => delete next[r.id]);
      return next;
    });
  };

  const handleSaveRow = async (product) => {
    const payload = buildUpdatePayload(product);
    const err = validateUpdates([payload]);
    if (err) {
      setStatusMessage({ type: 'error', text: err });
      return;
    }

    setSavingRowId(product.id);
    setStatusMessage(null);
    try {
      const res = await apiRequest('/products/seller/bulk-prices', {
        method: 'POST',
        body: JSON.stringify({ updates: [payload] }),
      });
      if (res.success && res.data) {
        applySavedResults(res.data);
        setStatusMessage({ type: 'success', text: `Updated price for "${product.name}".` });
      }
    } catch (e) {
      setStatusMessage({ type: 'error', text: e.message || 'Failed to save price.' });
    } finally {
      setSavingRowId(null);
    }
  };

  const handleSaveAll = async () => {
    if (modifiedProducts.length === 0) return;

    const updates = modifiedProducts.map(buildUpdatePayload);
    const err = validateUpdates(updates);
    if (err) {
      setStatusMessage({ type: 'error', text: err });
      return;
    }

    setSavingAll(true);
    setStatusMessage(null);
    try {
      const res = await apiRequest('/products/seller/bulk-prices', {
        method: 'POST',
        body: JSON.stringify({ updates }),
      });
      if (res.success && res.data) {
        applySavedResults(res.data);
        setStatusMessage({
          type: 'success',
          text: `Saved price updates for ${res.data.length} product(s).`,
        });
      }
    } catch (e) {
      setStatusMessage({ type: 'error', text: e.message || 'Bulk price update failed.' });
    } finally {
      setSavingAll(false);
    }
  };

  const toggleSelectAllFiltered = () => {
    const filteredIds = filteredProducts.map((p) => p.id);
    const allSelected =
      filteredIds.length > 0 && filteredIds.every((id) => selectedIds.includes(id));

    if (allSelected) {
      setSelectedIds((prev) => prev.filter((id) => !filteredIds.includes(id)));
    } else {
      setSelectedIds((prev) => Array.from(new Set([...prev, ...filteredIds])));
    }
  };

  const toggleSelectRow = (id) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleApplyBulkAdjustment = () => {
    const delta = parseFloat(bulkValue);
    if (!Number.isFinite(delta) || delta === 0) {
      setStatusMessage({ type: 'error', text: 'Enter a non-zero percentage or amount to adjust.' });
      return;
    }

    const targets =
      selectedIds.length > 0
        ? products.filter((p) => selectedIds.includes(p.id))
        : filteredProducts;

    if (targets.length === 0) return;

    const adjustNumber = (current) => {
      const base = parseFloat(current) || 0;
      const next = bulkMode === 'PERCENT' ? base * (1 + delta / 100) : base + delta;
      return String(Math.max(0, Math.round(next * 100) / 100));
    };

    setDrafts((prev) => {
      const next = { ...prev };
      targets.forEach((p) => {
        const curPrice = prev[p.id]?.price ?? p.price;
        const curCost = prev[p.id]?.costPrice ?? p.costPrice;
        next[p.id] = {
          ...(prev[p.id] || {}),
          price: adjustNumber(curPrice),
          ...(bulkField === 'BOTH' ? { costPrice: adjustNumber(curCost) } : {}),
        };
      });
      return next;
    });

    setStatusMessage({
      type: 'success',
      text: `Previewing adjustment on ${targets.length} item(s). Click "Save All Changes" to apply.`,
    });
  };

  const handleBulkPriceMode = (uponRequest) => {
    const targets =
      selectedIds.length > 0
        ? products.filter((p) => selectedIds.includes(p.id))
        : filteredProducts;
    if (targets.length === 0) return;

    setDrafts((prev) => {
      const next = { ...prev };
      targets.forEach((p) => {
        next[p.id] = {
          ...(prev[p.id] || {}),
          priceUponRequest: uponRequest,
        };
      });
      return next;
    });

    setStatusMessage({
      type: 'success',
      text: `Marked ${targets.length} item(s) as "${
        uponRequest ? 'Price upon request' : 'Fixed price'
      }". Click "Save All Changes" to apply.`,
    });
  };

  const allFilteredSelected =
    filteredProducts.length > 0 && filteredProducts.every((p) => selectedIds.includes(p.id));

  return (
    <div className="p-8 space-y-6 max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <span className="text-[10px] uppercase font-bold tracking-widest text-wood-600">
            Quick Pricing Control
          </span>
          <h1 className="font-serif text-3xl font-bold text-charcoal-950 mt-0.5">
            Product Price Manager
          </h1>
          <p className="text-xs text-charcoal-600 mt-1">
            Update retail and cost prices for any item or apply bulk adjustments on one page.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <Link
            to="/seller-admin/inventory"
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-white hover:bg-wood-50 border border-wood-200 text-charcoal-800 text-xs font-semibold shadow-sm transition-all"
          >
            <ArrowLeft className="w-4 h-4 text-wood-600" />
            <span>Inventory</span>
          </Link>

          {modifiedProducts.length > 0 && (
            <button
              type="button"
              onClick={handleDiscardAll}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-white hover:bg-red-50 border border-wood-200 text-charcoal-700 hover:text-red-700 text-xs font-semibold transition-all"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Discard ({modifiedProducts.length})</span>
            </button>
          )}

          <button
            type="button"
            onClick={handleSaveAll}
            disabled={modifiedProducts.length === 0 || savingAll}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-wood-700 hover:bg-wood-800 text-white text-xs font-semibold uppercase tracking-wider shadow-md transition-all disabled:opacity-40"
          >
            <Save className="w-4 h-4" />
            <span>
              {savingAll
                ? 'Saving...'
                : `Save All Changes${modifiedProducts.length > 0 ? ` (${modifiedProducts.length})` : ''}`}
            </span>
          </button>
        </div>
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

      {/* Search, Category Filter & Bulk Adjuster */}
      <div className="p-5 rounded-2xl bg-white border border-wood-200 shadow-soft space-y-4">
        <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3">
          <div className="relative flex-1 max-w-md">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-charcoal-400" />
            <input
              type="text"
              placeholder="Search item name or material..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-10 pr-4 py-2 rounded-xl bg-cream-50 border border-wood-200 text-xs focus:outline-none focus:ring-1 focus:ring-wood-500"
            />
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="px-4 py-2 rounded-xl bg-cream-50 border border-wood-200 text-xs font-medium focus:outline-none"
            >
              <option value="">All Categories</option>
              {categories.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>

            <label className="inline-flex items-center gap-2 px-3 py-2 rounded-xl bg-cream-50 border border-wood-200 text-xs font-medium cursor-pointer select-none">
              <input
                type="checkbox"
                checked={onlyModified}
                onChange={(e) => setOnlyModified(e.target.checked)}
                className="rounded border-wood-300 text-wood-700"
              />
              <span>Modified only ({modifiedProducts.length})</span>
            </label>
          </div>
        </div>

        {/* Bulk Price Adjustment Toolbar */}
        <div className="pt-4 border-t border-wood-100 flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-1.5 text-xs font-semibold text-wood-800">
            <Percent className="w-4 h-4 text-wood-600" />
            <span>
              Bulk Adjust ({selectedIds.length > 0 ? `${selectedIds.length} selected` : `all ${filteredProducts.length} shown`}):
            </span>
          </div>

          <select
            value={bulkField}
            onChange={(e) => setBulkField(e.target.value)}
            className="px-3 py-1.5 rounded-lg bg-cream-50 border border-wood-200 text-xs font-medium"
          >
            <option value="RETAIL">Retail Price</option>
            <option value="BOTH">Retail &amp; Cost Price</option>
          </select>

          <select
            value={bulkMode}
            onChange={(e) => setBulkMode(e.target.value)}
            className="px-3 py-1.5 rounded-lg bg-cream-50 border border-wood-200 text-xs font-medium"
          >
            <option value="PERCENT">By Percentage (%)</option>
            <option value="FIXED">By Amount ({currency})</option>
          </select>

          <input
            type="number"
            step="any"
            value={bulkValue}
            onChange={(e) => setBulkValue(e.target.value)}
            placeholder={bulkMode === 'PERCENT' ? 'e.g. 10 or -5' : `e.g. 100 or -50`}
            className="w-36 px-3 py-1.5 rounded-lg bg-cream-50 border border-wood-200 text-xs font-mono"
          />

          <button
            type="button"
            onClick={handleApplyBulkAdjustment}
            className="px-4 py-1.5 rounded-lg bg-charcoal-900 hover:bg-charcoal-800 text-white text-xs font-semibold transition-colors"
          >
            Preview Adjustment
          </button>

          <button
            type="button"
            onClick={() => handleBulkPriceMode(true)}
            className="px-3 py-1.5 rounded-lg bg-teal-700 hover:bg-teal-800 text-white text-xs font-semibold transition-colors"
          >
            Set Upon Request
          </button>

          <button
            type="button"
            onClick={() => handleBulkPriceMode(false)}
            className="px-3 py-1.5 rounded-lg bg-white hover:bg-wood-50 border border-wood-200 text-charcoal-800 text-xs font-semibold transition-colors"
          >
            Set Fixed Price
          </button>

          {selectedIds.length > 0 && (
            <button
              type="button"
              onClick={() => setSelectedIds([])}
              className="text-xs text-charcoal-500 hover:text-charcoal-800 underline"
            >
              Clear selection
            </button>
          )}
        </div>
      </div>

      {/* Pricing Table */}
      <div className="rounded-3xl bg-white border border-wood-200 shadow-soft overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-cream-100/70 border-b border-wood-200 uppercase text-[10px] tracking-wider text-charcoal-600 font-bold">
              <tr>
                <th className="py-4 pl-6 pr-2 w-10">
                  <input
                    type="checkbox"
                    checked={allFilteredSelected}
                    onChange={toggleSelectAllFiltered}
                    aria-label="Select all filtered products"
                    className="rounded border-wood-300 text-wood-700"
                  />
                </th>
                <th className="py-4 px-4">Product</th>
                <th className="py-4 px-4">Category</th>
                <th className="py-4 px-4">Display Mode</th>
                <th className="py-4 px-4">Retail Price ({currency})</th>
                <th className="py-4 px-4">Cost Price ({currency})</th>
                <th className="py-4 px-4">Unit Profit &amp; Margin</th>
                <th className="py-4 px-6 text-right">Row Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-wood-100">
              {loading ? (
                <tr>
                  <td colSpan={8} className="py-12 text-center text-charcoal-500">
                    Loading product catalog...
                  </td>
                </tr>
              ) : filteredProducts.length === 0 ? (
                <tr>
                  <td colSpan={8} className="py-12 text-center text-charcoal-500">
                    No matching products found.
                  </td>
                </tr>
              ) : (
                filteredProducts.map((p) => {
                  const retailStr = getFieldValue(p, 'price');
                  const costStr = getFieldValue(p, 'costPrice');
                  const uponRequest = getBooleanField(p, 'priceUponRequest');
                  const retailNum = parseFloat(retailStr) || 0;
                  const costNum = parseFloat(costStr) || 0;
                  const profit = retailNum - costNum;
                  const margin = retailNum > 0 ? ((profit / retailNum) * 100).toFixed(1) : '0.0';

                  const retailChanged = Number(retailStr) !== Number(p.price);
                  const costChanged = Number(costStr) !== Number(p.costPrice);
                  const modeChanged = uponRequest !== Boolean(p.priceUponRequest);
                  const rowModified = retailChanged || costChanged || modeChanged;

                  return (
                    <tr
                      key={p.id}
                      className={`transition-colors ${
                        rowModified ? 'bg-amber-50/40' : 'hover:bg-cream-50/50'
                      }`}
                    >
                      <td className="py-3 pl-6 pr-2">
                        <input
                          type="checkbox"
                          checked={selectedIds.includes(p.id)}
                          onChange={() => toggleSelectRow(p.id)}
                          aria-label={`Select ${p.name}`}
                          className="rounded border-wood-300 text-wood-700"
                        />
                      </td>

                      <td className="py-3 px-4">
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
                            <span className="text-[10px] text-charcoal-500 font-mono">
                              {p.material}
                            </span>
                          </div>
                        </div>
                      </td>

                      <td className="py-3 px-4 text-charcoal-700 font-medium">
                        {p.category?.name}
                      </td>

                      <td className="py-3 px-4">
                        <button
                          type="button"
                          onClick={() => handleFieldChange(p, 'priceUponRequest', !uponRequest)}
                          className={`px-2.5 py-1.5 rounded-lg text-[11px] font-semibold border transition-colors ${
                            uponRequest
                              ? 'bg-teal-50 text-teal-800 border-teal-300 hover:bg-teal-100'
                              : 'bg-cream-50 text-charcoal-700 border-wood-200 hover:bg-wood-50'
                          }`}
                        >
                          {uponRequest ? 'Upon Request' : 'Fixed Price'}
                        </button>
                      </td>

                      <td className="py-3 px-4">
                        <input
                          type="number"
                          min="0"
                          step="0.01"
                          value={retailStr}
                          onChange={(e) => handleFieldChange(p, 'price', e.target.value)}
                          className={`w-32 px-3 py-1.5 rounded-lg border text-xs font-serif font-bold focus:outline-none focus:ring-2 focus:ring-wood-500 ${
                            retailChanged
                              ? 'border-wood-600 bg-white text-wood-900 ring-1 ring-wood-400'
                              : 'border-wood-200 bg-cream-50 text-charcoal-950'
                          }`}
                        />
                        {retailChanged && (
                          <span className="block text-[10px] text-charcoal-500 mt-0.5">
                            Was: {formatCurrency(p.price, currency)}
                          </span>
                        )}
                      </td>

                      <td className="py-3 px-4">
                        <input
                          type="number"
                          min="0"
                          step="0.01"
                          value={costStr}
                          onChange={(e) => handleFieldChange(p, 'costPrice', e.target.value)}
                          className={`w-32 px-3 py-1.5 rounded-lg border text-xs font-mono focus:outline-none focus:ring-2 focus:ring-wood-500 ${
                            costChanged
                              ? 'border-wood-600 bg-white text-wood-900 ring-1 ring-wood-400'
                              : 'border-wood-200 bg-cream-50 text-charcoal-700'
                          }`}
                        />
                        {costChanged && (
                          <span className="block text-[10px] text-charcoal-500 mt-0.5">
                            Was: {formatCurrency(p.costPrice, currency)}
                          </span>
                        )}
                      </td>

                      <td className="py-3 px-4">
                        <span
                          className={`font-serif font-bold block ${
                            profit >= 0 ? 'text-emerald-700' : 'text-red-600'
                          }`}
                        >
                          {formatCurrency(profit, currency)}
                        </span>
                        <span className="text-[10px] text-charcoal-500">{margin}% margin</span>
                      </td>

                      <td className="py-3 px-6 text-right">
                        {rowModified ? (
                          <div className="inline-flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => handleSaveRow(p)}
                              disabled={savingRowId === p.id}
                              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-[11px] font-semibold"
                              title="Save this item's price"
                            >
                              <Save className="w-3.5 h-3.5" />
                              <span>{savingRowId === p.id ? '...' : 'Save'}</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => handleResetRow(p.id)}
                              className="p-1.5 rounded-lg text-charcoal-500 hover:text-charcoal-800 hover:bg-wood-100"
                              title="Reset row"
                            >
                              <RotateCcw className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        ) : (
                          <span className="text-[11px] text-charcoal-400">Saved</span>
                        )}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
