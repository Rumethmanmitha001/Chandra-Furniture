import React, { useState, useEffect } from 'react';
import {
  Plus,
  Search,
  Edit2,
  Trash2,
  X,
  AlertTriangle,
  Save,
} from 'lucide-react';
import { apiRequest } from '../../utils/api';
import { useSettings } from '../../context/SettingsContext';
import { formatCurrency } from '../../utils/formatters';
import ProductForm, { getInitialProductForm } from '../../components/seller/ProductForm';

export default function SellerInventoryPage() {
  const { settings } = useSettings();
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('');

  // Inline editing state: { [productId]: stockQuantity }
  const [editingStock, setEditingStock] = useState({});
  const [savingStockId, setSavingStockId] = useState(null);

  // Add / Edit Modal State
  const [modalOpen, setModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);
  const [formData, setFormData] = useState(() => getInitialProductForm());
  const [modalSubmitting, setModalSubmitting] = useState(false);

  // Load Inventory & Categories
  const fetchInventory = async () => {
    setLoading(true);
    try {
      const [prodRes, catRes] = await Promise.all([
        apiRequest('/products/seller/inventory'),
        apiRequest('/categories'),
      ]);

      if (prodRes.success) setProducts(prodRes.data);
      if (catRes.success) setCategories(catRes.data);
    } catch (err) {
      console.warn('Failed to load inventory', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchInventory();
  }, []);

  // Filter products by search and category
  const filteredProducts = products.filter((p) => {
    const matchesSearch =
      search === '' ||
      p.name.toLowerCase().includes(search.toLowerCase()) ||
      p.sku?.toLowerCase().includes(search.toLowerCase()) ||
      p.material.toLowerCase().includes(search.toLowerCase());
    const matchesCat = selectedCategory === '' || p.categoryId === selectedCategory;
    return matchesSearch && matchesCat;
  });

  // Handle Quick Inline Stock Update
  const handleStockSave = async (id) => {
    const newStock = editingStock[id];
    if (newStock === undefined) return;

    setSavingStockId(id);
    try {
      const res = await apiRequest(`/products/${id}/stock`, {
        method: 'PATCH',
        body: JSON.stringify({ stockQuantity: parseInt(newStock, 10) }),
      });

      if (res.success) {
        setProducts((prev) =>
          prev.map((p) => (p.id === id ? { ...p, stockQuantity: parseInt(newStock, 10) } : p))
        );
        setEditingStock((prev) => {
          const copy = { ...prev };
          delete copy[id];
          return copy;
        });
      }
    } catch (e) {
      alert('Failed to update stock');
    } finally {
      setSavingStockId(null);
    }
  };

  // Open Modal for New Product
  const handleOpenAdd = () => {
    setEditingProduct(null);
    setFormData(getInitialProductForm(categories[0]?.id || ''));
    setModalOpen(true);
  };

  // Open Modal for Edit
  const handleOpenEdit = (p) => {
    setEditingProduct(p);
    let imgs = p.images;
    if (typeof imgs === 'string') {
      try {
        imgs = JSON.parse(imgs);
      } catch (e) {
        imgs = [imgs];
      }
    }
    setFormData({
      name: p.name,
      sku: p.sku || '',
      description: p.description,
      price: p.price,
      costPrice: p.costPrice,
      stockQuantity: p.stockQuantity,
      lowStockThreshold: p.lowStockThreshold || 3,
      dimensions: p.dimensions,
      material: p.material,
      color: p.color,
      style: p.style,
      roomSize: p.roomSize,
      categoryId: p.categoryId,
      subcategoryId: p.subcategoryId || '',
      isFeatured: Boolean(p.isFeatured),
      priceUponRequest: Boolean(p.priceUponRequest),
      images: Array.isArray(imgs) ? imgs : [imgs],
    });
    setModalOpen(true);
  };

  // Delete Product
  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this furniture piece?')) return;

    try {
      const res = await apiRequest(`/products/${id}`, { method: 'DELETE' });
      if (res.success) {
        setProducts((prev) => prev.filter((p) => p.id !== id));
      }
    } catch (e) {
      alert('Delete failed');
    }
  };

  // Submit Modal Form (Create or Update)
  const handleModalSubmit = async (e) => {
    e.preventDefault();
    setModalSubmitting(true);
    try {
      const payload = {
        ...formData,
        subcategoryId: formData.subcategoryId || null,
      };
      if (editingProduct) {
        const res = await apiRequest(`/products/${editingProduct.id}`, {
          method: 'PUT',
          body: JSON.stringify(payload),
        });
        if (res.success) {
          fetchInventory();
          setModalOpen(false);
        }
      } else {
        const res = await apiRequest('/products', {
          method: 'POST',
          body: JSON.stringify(payload),
        });
        if (res.success) {
          fetchInventory();
          setModalOpen(false);
        }
      }
    } catch (err) {
      alert(err.message || 'Error saving product');
    } finally {
      setModalSubmitting(false);
    }
  };

  return (
    <div className="p-8 space-y-8 max-w-7xl mx-auto">
      {/* Top Action Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="text-[10px] uppercase font-bold tracking-widest text-wood-600">
            Showroom Floor & Stock
          </span>
          <h1 className="font-serif text-3xl font-bold text-charcoal-950 mt-0.5">
            Inventory Management
          </h1>
        </div>

        <button
          onClick={handleOpenAdd}
          className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-wood-700 hover:bg-wood-800 text-white text-xs font-semibold uppercase tracking-wider shadow-md transition-all"
        >
          <Plus className="w-4 h-4" />
          <span>Add New Creation</span>
        </button>
      </div>

      {/* Filter and Search Bar */}
      <div className="p-4 rounded-2xl bg-white border border-wood-200 shadow-soft flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="relative w-full sm:w-80">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-charcoal-400" />
          <input
            type="text"
            placeholder="Search piece name, SKU, or material..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-10 pr-4 py-2 rounded-xl bg-cream-50 border border-wood-200 text-xs focus:outline-none focus:ring-1 focus:ring-wood-500"
          />
        </div>

        <div className="flex items-center gap-2 w-full sm:w-auto">
          <span className="text-xs text-charcoal-600 font-medium">Domain:</span>
          <select
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
            className="px-3 py-2 rounded-xl bg-cream-50 border border-wood-200 text-xs font-medium focus:outline-none"
          >
            <option value="">All Categories</option>
            {categories.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Inventory Table */}
      <div className="rounded-3xl bg-white border border-wood-200 shadow-soft overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-cream-100/70 border-b border-wood-200 uppercase text-[10px] tracking-wider text-charcoal-600 font-bold">
              <tr>
                <th className="py-4 px-6">Product & Image</th>
                <th className="py-4 px-4">Category</th>
                <th className="py-4 px-4">Retail Price</th>
                <th className="py-4 px-4">Cost Price (COGS)</th>
                <th className="py-4 px-4">Stock Quantity</th>
                <th className="py-4 px-4">Status</th>
                <th className="py-4 px-6 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-wood-100">
              {filteredProducts.map((p) => {
                let img = 'https://images.unsplash.com/photo-1555041469-a586c61ea9bc?auto=format&fit=crop&w=400&q=80';
                if (Array.isArray(p.images) && p.images.length > 0) img = p.images[0];
                const isOutOfStock = p.stockQuantity === 0;
                const isLowStock = p.stockQuantity > 0 && p.stockQuantity <= (p.lowStockThreshold || 3);

                const currentStockVal =
                  editingStock[p.id] !== undefined ? editingStock[p.id] : p.stockQuantity;

                return (
                  <tr key={p.id} className="hover:bg-cream-50/50 transition-colors">
                    {/* Product & Thumbnail */}
                    <td className="py-3 px-6">
                      <div className="flex items-center gap-3">
                        <img
                          src={img}
                          alt={p.name}
                          className="w-12 h-12 rounded-lg object-cover bg-cream-100 border border-wood-200"
                        />
                        <div>
                          <span className="font-bold text-charcoal-900 block font-serif text-sm">
                            {p.name}
                          </span>
                          <span className="text-[10px] text-charcoal-600 font-mono block">
                            Item ID: {p.sku || p.slug || p.id}
                          </span>
                          <span className="text-[10px] text-charcoal-500 font-mono">
                            {p.material} • {p.dimensions}
                          </span>
                        </div>
                      </div>
                    </td>

                    {/* Category */}
                    <td className="py-3 px-4 text-charcoal-700 font-medium">
                      {p.category?.name}
                    </td>

                    {/* Retail Price */}
                    <td className="py-3 px-4 font-serif font-bold text-charcoal-950">
                      {p.priceUponRequest ? (
                        <span className="px-2 py-0.5 rounded text-[10px] font-sans font-bold uppercase bg-teal-50 text-teal-800 border border-teal-200">
                          Upon Request
                        </span>
                      ) : (
                        formatCurrency(p.price, settings.currency_symbol)
                      )}
                    </td>

                    {/* Cost Price */}
                    <td className="py-3 px-4 text-charcoal-500 font-mono">
                      {formatCurrency(p.costPrice, settings.currency_symbol)}
                    </td>

                    {/* Stock Quantity (Inline Edit) */}
                    <td className="py-3 px-4">
                      <div className="flex items-center gap-1.5">
                        <input
                          type="number"
                          min="0"
                          value={currentStockVal}
                          onChange={(e) =>
                            setEditingStock({ ...editingStock, [p.id]: e.target.value })
                          }
                          className="w-16 px-2 py-1 rounded-lg border border-wood-200 text-center text-xs font-bold bg-cream-50"
                        />
                        {editingStock[p.id] !== undefined && (
                          <button
                            onClick={() => handleStockSave(p.id)}
                            disabled={savingStockId === p.id}
                            className="p-1 rounded bg-emerald-600 hover:bg-emerald-700 text-white"
                            title="Save stock change"
                          >
                            <Save className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                    </td>

                    {/* Status Badge */}
                    <td className="py-3 px-4">
                      {isOutOfStock ? (
                        <span className="px-2 py-0.5 rounded text-[10px] font-bold uppercase bg-charcoal-900 text-white">
                          Out of Stock
                        </span>
                      ) : isLowStock ? (
                        <span className="px-2 py-0.5 rounded text-[10px] font-bold uppercase bg-amber-100 text-amber-800 border border-amber-300">
                          Low Stock ({p.stockQuantity})
                        </span>
                      ) : (
                        <span className="px-2 py-0.5 rounded text-[10px] font-bold uppercase bg-emerald-100 text-emerald-800">
                          Available
                        </span>
                      )}
                    </td>

                    {/* Actions */}
                    <td className="py-3 px-6 text-right">
                      <div className="flex items-center justify-end gap-2">
                        <button
                          onClick={() => handleOpenEdit(p)}
                          className="p-1.5 rounded-lg text-charcoal-600 hover:text-wood-700 hover:bg-wood-100"
                          title="Edit Piece"
                        >
                          <Edit2 className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => handleDelete(p.id)}
                          className="p-1.5 rounded-lg text-charcoal-600 hover:text-red-600 hover:bg-red-50"
                          title="Delete Piece"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* CREATE / EDIT PRODUCT MODAL */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            className="fixed inset-0 bg-charcoal-950/70 backdrop-blur-sm"
            onClick={() => setModalOpen(false)}
          />

          <div className="relative w-full max-w-2xl bg-cream-50 rounded-3xl p-8 shadow-2xl border border-wood-200 z-10 max-h-[90vh] overflow-y-auto">
            <button
              onClick={() => setModalOpen(false)}
              className="absolute top-5 right-5 p-2 rounded-full text-charcoal-700 hover:bg-wood-100"
            >
              <X className="w-5 h-5" />
            </button>

            <h3 className="font-serif text-2xl font-bold text-charcoal-950 mb-1">
              {editingProduct ? 'Edit Showroom Piece' : 'Add New Showroom Creation'}
            </h3>
            <p className="text-xs text-charcoal-600 mb-6">
              Enter architectural details, cost of goods, and dimensions.
            </p>

            <ProductForm
              formData={formData}
              setFormData={setFormData}
              categories={categories}
              onSubmit={handleModalSubmit}
              onCancel={() => setModalOpen(false)}
              submitLabel={editingProduct ? 'Save Modifications' : 'Create Piece'}
              submitting={modalSubmitting}
            />
          </div>
        </div>
      )}
    </div>
  );
}
