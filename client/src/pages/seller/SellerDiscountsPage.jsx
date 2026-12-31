import React, { useState, useEffect } from 'react';
import { Tag, Plus, Trash2, Calendar, Clock, Sparkles, X } from 'lucide-react';
import { apiRequest } from '../../utils/api';
import { useSettings } from '../../context/SettingsContext';
import { formatDiscountLabel } from '../../utils/formatters';

export default function SellerDiscountsPage() {
  const { settings } = useSettings();
  const [discounts, setDiscounts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);

  const [formData, setFormData] = useState({
    title: '',
    discountType: 'PERCENTAGE',
    value: '15',
    appliesTo: 'ALL',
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
            Promotional Privileges & Campaigns
          </span>
          <h1 className="font-serif text-3xl font-bold text-charcoal-950 mt-0.5">
            Discount Management
          </h1>
        </div>

        <button
          onClick={() => setModalOpen(true)}
          className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-wood-700 hover:bg-wood-800 text-white text-xs font-semibold uppercase tracking-wider shadow-md transition-all"
        >
          <Plus className="w-4 h-4" />
          <span>Schedule New Discount</span>
        </button>
      </div>

      {/* Discounts Table */}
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
                      {formatDiscountLabel(d.value, d.discountType, settings.currency_symbol)}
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
                  placeholder="e.g. Spring Teak Living Room Special"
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
                    <option value="FIXED">Fixed Amount ({settings.currency_symbol || 'Rs.'})</option>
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
                    <option value="ALL">All Showroom Pieces</option>
                    <option value="CATEGORY">Specific Category</option>
                    <option value="PRODUCT">Single Product</option>
                  </select>
                </div>

                {formData.appliesTo === 'CATEGORY' && (
                  <div>
                    <label className="text-xs font-semibold text-charcoal-800 uppercase tracking-wider block mb-1">
                      Target Category
                    </label>
                    <select
                      value={formData.targetCategoryId}
                      onChange={(e) =>
                        setFormData({ ...formData, targetCategoryId: e.target.value })
                      }
                      className="w-full px-4 py-2.5 rounded-xl bg-white border border-wood-200 text-xs font-medium focus:outline-none"
                    >
                      <option value="">Select category...</option>
                      {categories.map((c) => (
                        <option key={c.id} value={c.id}>
                          {c.name}
                        </option>
                      ))}
                    </select>
                  </div>
                )}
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
