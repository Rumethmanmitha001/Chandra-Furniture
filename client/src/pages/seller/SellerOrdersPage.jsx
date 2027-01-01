import React, { useState, useEffect } from 'react';
import {
  Receipt,
  Plus,
  Search,
  CheckCircle,
  AlertCircle,
  X,
  PlusCircle,
  Trash2,
  DollarSign,
  User,
} from 'lucide-react';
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

export default function SellerOrdersPage() {
  const { settings } = useSettings();
  const [orders, setOrders] = useState([]);
  const [inventory, setInventory] = useState([]);
  const [todaySummary, setTodaySummary] = useState({});
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [search, setSearch] = useState('');
  const [paymentOrder, setPaymentOrder] = useState(null);
  const [paymentReceived, setPaymentReceived] = useState('');
  const [paymentError, setPaymentError] = useState(null);
  const [paymentSaving, setPaymentSaving] = useState(false);

  // Record Sale Form State
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [customerEmail, setCustomerEmail] = useState('');
  const [orderType, setOrderType] = useState('SHOWROOM');
  const [paymentMethod, setPaymentMethod] = useState('CARD');
  const [selectedItems, setSelectedItems] = useState([]); // [{ productId, quantity, unitPrice }]
  const [amountPaid, setAmountPaid] = useState('');
  const [notes, setNotes] = useState('');
  const [errorMsg, setErrorMsg] = useState(null);

  const fetchOrdersAndStock = async () => {
    setLoading(true);
    try {
      const [ordRes, invRes, dashboardRes] = await Promise.all([
        apiRequest('/orders'),
        apiRequest('/products/seller/inventory'),
        apiRequest('/seller/dashboard'),
      ]);
      if (ordRes.success) setOrders(ordRes.data);
      if (invRes.success) setInventory(invRes.data);
      if (dashboardRes.success) {
        setTodaySummary(dashboardRes.data.summaryCards || {});
      }
    } catch (e) {
      console.warn('Orders fetch error', e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrdersAndStock();
  }, []);

  // Calculate live order total for the sale form
  const orderTotal = selectedItems.reduce((acc, item) => {
    const prod = inventory.find((p) => p.id === item.productId);
    const price = item.unitPrice !== undefined ? item.unitPrice : prod?.price || 0;
    return acc + price * item.quantity;
  }, 0);

  // Add Item to sale line
  const handleAddItem = (productId) => {
    const prod = inventory.find((p) => p.id === productId);
    if (!prod) return;

    if (prod.stockQuantity <= 0) {
      alert(`Cannot add "${prod.name}" - out of showroom stock.`);
      return;
    }

    setSelectedItems((prev) => {
      const exists = prev.find((i) => i.productId === productId);
      if (exists) {
        if (exists.quantity >= prod.stockQuantity) {
          alert(`Only ${prod.stockQuantity} available in stock.`);
          return prev;
        }
        return prev.map((i) =>
          i.productId === productId ? { ...i, quantity: i.quantity + 1 } : i
        );
      }
      return [...prev, { productId, quantity: 1, unitPrice: prod.finalPrice || prod.price }];
    });
  };

  const handleRemoveItem = (productId) => {
    setSelectedItems((prev) => prev.filter((i) => i.productId !== productId));
  };

  const handleRecordSale = async (e) => {
    e.preventDefault();
    if (selectedItems.length === 0) {
      setErrorMsg('Please add at least one showroom piece to this order.');
      return;
    }

    setErrorMsg(null);
    try {
      const paid = amountPaid === '' ? orderTotal : parseFloat(amountPaid);

      const res = await apiRequest('/orders', {
        method: 'POST',
        body: JSON.stringify({
          customerName,
          customerPhone,
          customerEmail,
          orderType,
          paymentMethod,
          items: selectedItems,
          amountPaid: paid,
          notes,
        }),
      });

      if (res.success) {
        // Reset form
        setCustomerName('');
        setCustomerPhone('');
        setCustomerEmail('');
        setSelectedItems([]);
        setAmountPaid('');
        setNotes('');
        setModalOpen(false);
        fetchOrdersAndStock(); // Refreshes orders and updated decremented stock!
      }
    } catch (err) {
      setErrorMsg(err.message || 'Error recording transaction.');
    }
  };

  const handleUpdatePayment = async (e) => {
    e.preventDefault();
    const received = Number(paymentReceived);
    if (!Number.isFinite(received) || received <= 0 || received > paymentOrder.amountPending) {
      setPaymentError('Enter an amount greater than zero and no more than the pending balance.');
      return;
    }

    setPaymentSaving(true);
    setPaymentError(null);
    try {
      await apiRequest(`/orders/${paymentOrder.id}/payment`, {
        method: 'PATCH',
        body: JSON.stringify({ amountPaid: paymentOrder.amountPaid + received }),
      });
      setPaymentOrder(null);
      setPaymentReceived('');
      await fetchOrdersAndStock();
    } catch (err) {
      setPaymentError(err.message || 'Failed to update payment.');
    } finally {
      setPaymentSaving(false);
    }
  };

  // Filter orders by search
  const filteredOrders = orders.filter(
    (o) =>
      o.orderNumber.toLowerCase().includes(search.toLowerCase()) ||
      o.customerName.toLowerCase().includes(search.toLowerCase()) ||
      o.customerPhone.includes(search)
  );

  return (
    <div className="p-8 space-y-8 max-w-7xl mx-auto">
      {/* Top Action Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="text-[10px] uppercase font-bold tracking-widest text-wood-600">
            Showroom POS & In-Person Transactions
          </span>
          <h1 className="font-serif text-3xl font-bold text-charcoal-950 mt-0.5">
            Sales & Orders 
          </h1>
        </div>

        <button
          onClick={() => {
            setErrorMsg(null);
            setModalOpen(true);
          }}
          className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-wood-700 hover:bg-wood-800 text-white text-xs font-semibold uppercase tracking-wider shadow-md transition-all"
        >
          <Plus className="w-4 h-4" />
          <span>Record In-Person Sale</span>
        </button>
      </div>

      {/* Search Input */}
      <div className="p-4 rounded-2xl bg-white border border-wood-200 shadow-soft">
        <div className="relative w-full sm:w-96">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-charcoal-400" />
          <input
            type="text"
            placeholder="Search by order #, customer name or phone..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-10 pr-4 py-2 rounded-xl bg-cream-50 border border-wood-200 text-xs focus:outline-none focus:ring-1 focus:ring-wood-500"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="p-5 rounded-2xl bg-white border border-wood-200 shadow-soft">
          <span className="text-xs text-charcoal-500 font-medium">Today’s Sales</span>
          <div className="font-serif text-2xl font-bold text-charcoal-950 mt-1">
            {formatCurrency(todaySummary.todaySales || 0, settings.currency_symbol)}
          </div>
          <span className="text-[11px] text-charcoal-500">
            {todaySummary.todayOrdersCount || 0} transaction(s)
          </span>
        </div>
        <div className="p-5 rounded-2xl bg-white border border-wood-200 shadow-soft">
          <span className="text-xs text-charcoal-500 font-medium">Today’s Gross Profit</span>
          <div className="font-serif text-2xl font-bold text-emerald-700 mt-1">
            {formatCurrency(todaySummary.todayProfit || 0, settings.currency_symbol)}
          </div>
          <span className="text-[11px] text-charcoal-500">Sales less recorded product costs</span>
        </div>
        <div className="p-5 rounded-2xl bg-white border border-wood-200 shadow-soft">
          <span className="text-xs text-charcoal-500 font-medium">Items Sold Today</span>
          <div className="font-serif text-2xl font-bold text-wood-800 mt-1">
            {todaySummary.todayItemsSold || 0}
          </div>
          <span className="text-[11px] text-charcoal-500">Inventory is reduced when a sale is recorded</span>
        </div>
      </div>

      {/* Orders Register Table */}
      <div className="rounded-3xl bg-white border border-wood-200 shadow-soft overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-cream-100/70 border-b border-wood-200 uppercase text-[10px] tracking-wider text-charcoal-600 font-bold">
              <tr>
                <th className="py-4 px-6">Order ID & Date</th>
                <th className="py-4 px-4">Customer Details</th>
                <th className="py-4 px-4">Type & Channel</th>
                <th className="py-4 px-4">Pieces Acquired</th>
                <th className="py-4 px-4">Payment Method</th>
                <th className="py-4 px-4">Total Amount</th>
                <th className="py-4 px-6 text-right">Status & Payment</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-wood-100">
              {filteredOrders.map((o) => (
                <tr key={o.id} className="hover:bg-cream-50/50 transition-colors">
                  <td className="py-4 px-6">
                    <span className="font-mono font-bold text-charcoal-900 block text-xs">
                      {o.orderNumber}
                    </span>
                    <span className="text-[10px] text-charcoal-500">
                      {new Date(o.createdAt).toLocaleDateString()} at{' '}
                      {new Date(o.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </span>
                  </td>

                  <td className="py-4 px-4">
                    <span className="font-bold text-charcoal-900 block">{o.customerName}</span>
                    <span className="text-[10px] text-charcoal-500 font-mono">
                      {o.customerPhone}
                    </span>
                  </td>

                  <td className="py-4 px-4">
                    <span
                      className={`px-2 py-0.5 rounded text-[10px] font-semibold uppercase ${
                        o.orderType === 'SHOWROOM'
                          ? 'bg-wood-100 text-wood-800'
                          : 'bg-blue-100 text-blue-800'
                      }`}
                    >
                      {o.orderType}
                    </span>
                  </td>

                  <td className="py-4 px-4">
                    <span className="font-semibold text-charcoal-900">
                      {o.items?.length || 0} piece(s)
                    </span>
                    <span className="text-[10px] text-charcoal-500 block truncate max-w-xs">
                      {o.items?.map((i) => `${i.product?.name} (x${i.quantity})`).join(', ')}
                    </span>
                  </td>

                  <td className="py-4 px-4 text-charcoal-700 font-medium">
                    {o.paymentMethod.replace('_', ' ')}
                  </td>

                  <td className="py-4 px-4">
                    <span className="font-serif font-bold text-sm text-charcoal-950 block">
                      {formatCurrency(o.totalAmount, settings.currency_symbol)}
                    </span>
                    {o.amountPending > 0 && (
                      <span className="text-[10px] text-amber-600 font-semibold block">
                        Pending: {formatCurrency(o.amountPending, settings.currency_symbol)}
                      </span>
                    )}
                  </td>

                  <td className="py-4 px-6 text-right">
                    {o.status === 'COMPLETED' ? (
                      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase bg-emerald-100 text-emerald-800">
                        <CheckCircle className="w-3 h-3" /> Paid & Completed
                      </span>
                    ) : (
                      <div className="flex flex-col items-end gap-2">
                        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase bg-amber-100 text-amber-800">
                          <AlertCircle className="w-3 h-3" /> Pending Payment
                        </span>
                        <button
                          type="button"
                          onClick={() => {
                            setPaymentOrder(o);
                            setPaymentReceived(String(o.amountPending));
                            setPaymentError(null);
                          }}
                          className="inline-flex items-center gap-1 text-[10px] font-semibold text-wood-700 hover:text-wood-900"
                        >
                          <DollarSign className="w-3 h-3" />
                          Record Payment
                        </button>
                      </div>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {paymentOrder && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            className="fixed inset-0 bg-charcoal-950/70 backdrop-blur-sm"
            onClick={() => !paymentSaving && setPaymentOrder(null)}
          />
          <div className="relative w-full max-w-md bg-cream-50 rounded-3xl p-8 shadow-2xl border border-wood-200 z-10">
            <button
              type="button"
              onClick={() => setPaymentOrder(null)}
              disabled={paymentSaving}
              className="absolute top-5 right-5 p-2 rounded-full text-charcoal-700 hover:bg-wood-100 disabled:opacity-50"
              aria-label="Close payment form"
            >
              <X className="w-5 h-5" />
            </button>
            <h3 className="font-serif text-2xl font-bold text-charcoal-950 mb-1">
              Record Customer Payment
            </h3>
            <p className="text-xs text-charcoal-600 mb-6">
              {paymentOrder.orderNumber} • {paymentOrder.customerName}
            </p>
            <div className="mb-5 p-4 rounded-xl bg-amber-50 border border-amber-200 text-sm">
              <span className="text-charcoal-600">Balance due</span>
              <strong className="block mt-1 text-charcoal-950">
                {formatCurrency(paymentOrder.amountPending, settings.currency_symbol)}
              </strong>
            </div>
            {paymentError && (
              <div className="mb-4 p-3 rounded-xl bg-red-100 text-red-800 text-xs font-medium">
                {paymentError}
              </div>
            )}
            <form onSubmit={handleUpdatePayment} className="space-y-5">
              <div>
                <label className="text-xs font-semibold text-charcoal-800 uppercase tracking-wider block mb-1">
                  Payment Received ({settings.currency_symbol || 'Rs.'})
                </label>
                <input
                  type="number"
                  min="0.01"
                  max={paymentOrder.amountPending}
                  step="0.01"
                  required
                  autoFocus
                  value={paymentReceived}
                  onChange={(e) => setPaymentReceived(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-white border border-wood-200 text-sm font-bold focus:ring-1 focus:ring-wood-500"
                />
              </div>
              <div className="flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setPaymentOrder(null)}
                  disabled={paymentSaving}
                  className="px-4 py-2.5 rounded-xl border border-wood-200 text-xs font-semibold text-charcoal-700 disabled:opacity-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={paymentSaving}
                  className="px-5 py-2.5 rounded-xl bg-wood-700 hover:bg-wood-800 text-white text-xs font-semibold disabled:opacity-50"
                >
                  {paymentSaving ? 'Saving...' : 'Save Payment'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* RECORD SALE MODAL (POS) */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            className="fixed inset-0 bg-charcoal-950/70 backdrop-blur-sm"
            onClick={() => setModalOpen(false)}
          />

          <div className="relative w-full max-w-3xl bg-cream-50 rounded-3xl p-8 shadow-2xl border border-wood-200 z-10 max-h-[90vh] overflow-y-auto">
            <button
              onClick={() => setModalOpen(false)}
              className="absolute top-5 right-5 p-2 rounded-full text-charcoal-700 hover:bg-wood-100"
            >
              <X className="w-5 h-5" />
            </button>

            <h3 className="font-serif text-2xl font-bold text-charcoal-950 mb-1">
              Record In-Person Showroom Sale
            </h3>
            <p className="text-xs text-charcoal-600 mb-6">
              Inventory will decrease automatically and revenue will be reflected on financial statements.
            </p>

            {errorMsg && (
              <div className="mb-4 p-3 rounded-xl bg-red-100 text-red-800 text-xs font-medium">
                {errorMsg}
              </div>
            )}

            <form onSubmit={handleRecordSale} className="space-y-6">
              {/* Customer Info */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="text-xs font-semibold text-charcoal-800 uppercase tracking-wider block mb-1">
                    Customer Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-white border border-wood-200 text-xs focus:ring-1 focus:ring-wood-500"
                    placeholder="e.g. Maya Wickramasinghe"
                  />
                </div>

                <div>
                  <label className="text-xs font-semibold text-charcoal-800 uppercase tracking-wider block mb-1">
                    Phone Number *
                  </label>
                  <input
                    type="tel"
                    required
                    value={customerPhone}
                    onChange={(e) => setCustomerPhone(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-white border border-wood-200 text-xs focus:ring-1 focus:ring-wood-500"
                    placeholder="+94 77 ..."
                  />
                </div>

                <div>
                  <label className="text-xs font-semibold text-charcoal-800 uppercase tracking-wider block mb-1">
                    Customer Email
                  </label>
                  <input
                    type="email"
                    value={customerEmail}
                    onChange={(e) => setCustomerEmail(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-white border border-wood-200 text-xs focus:ring-1 focus:ring-wood-500"
                    placeholder="maya@example.com"
                  />
                </div>
              </div>

              {/* Product Selector for the Order */}
              <div className="space-y-3 pt-3 border-t border-wood-200">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-semibold text-charcoal-800 uppercase tracking-wider">
                    Select Pieces From Showroom Floor
                  </label>
                  <span className="text-xs text-wood-700 font-medium">
                    {selectedItems.length} item(s) selected
                  </span>
                </div>

                {/* Quick Add Dropdown */}
                <select
                  onChange={(e) => {
                    if (e.target.value) {
                      handleAddItem(e.target.value);
                      e.target.value = '';
                    }
                  }}
                  className="w-full px-4 py-2.5 rounded-xl bg-white border border-wood-200 text-xs font-medium focus:ring-1 focus:ring-wood-500"
                >
                  <option value="">Choose piece to add to order...</option>
                  {inventory.map((p) => (
                    <option key={p.id} value={p.id} disabled={p.stockQuantity <= 0}>
                      {p.name} — {formatCurrency(p.price, settings.currency_symbol)} (In Stock: {p.stockQuantity})
                    </option>
                  ))}
                </select>

                {/* Selected Items Line-Items Table */}
                {selectedItems.length > 0 && (
                  <div className="rounded-xl border border-wood-200 overflow-hidden bg-white">
                    <table className="w-full text-left text-xs">
                      <thead className="bg-cream-100 text-charcoal-600 font-bold uppercase text-[10px]">
                        <tr>
                          <th className="p-3">Piece Name</th>
                          <th className="p-3">Unit Price</th>
                          <th className="p-3">Quantity</th>
                          <th className="p-3">Subtotal</th>
                          <th className="p-3 text-right">Remove</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-wood-100">
                        {selectedItems.map((item) => {
                          const prod = inventory.find((p) => p.id === item.productId);
                          const unitPrice = item.unitPrice || prod?.price || 0;
                          return (
                            <tr key={item.productId}>
                              <td className="p-3">
                                <div className="flex items-center gap-3 min-w-48">
                                  <img
                                    src={getProductThumb(prod?.images)}
                                    alt={prod?.name || 'Product'}
                                    loading="lazy"
                                    className="w-11 h-11 rounded-lg object-cover bg-cream-100 border border-wood-200 shrink-0"
                                  />
                                  <span className="font-semibold text-charcoal-900">
                                    {prod?.name}
                                  </span>
                                </div>
                              </td>
                              <td className="p-3 font-mono">{formatCurrency(unitPrice, settings.currency_symbol)}</td>
                              <td className="p-3">
                                <input
                                  type="number"
                                  min="1"
                                  max={prod?.stockQuantity || 10}
                                  value={item.quantity}
                                  onChange={(e) => {
                                    const val = parseInt(e.target.value, 10) || 1;
                                    setSelectedItems((prev) =>
                                      prev.map((i) =>
                                        i.productId === item.productId
                                          ? { ...i, quantity: val }
                                          : i
                                      )
                                    );
                                  }}
                                  className="w-16 px-2 py-1 rounded border border-wood-200 text-center font-bold"
                                />
                              </td>
                              <td className="p-3 font-serif font-bold text-wood-800">
                                {formatCurrency(unitPrice * item.quantity, settings.currency_symbol)}
                              </td>
                              <td className="p-3 text-right">
                                <button
                                  type="button"
                                  onClick={() => handleRemoveItem(item.productId)}
                                  className="text-red-500 hover:text-red-700"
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
                )}
              </div>

              {/* Payment Details */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-3 border-t border-wood-200">
                <div>
                  <label className="text-xs font-semibold text-charcoal-800 uppercase tracking-wider block mb-1">
                    Order Type
                  </label>
                  <select
                    value={orderType}
                    onChange={(e) => setOrderType(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-white border border-wood-200 text-xs font-medium"
                  >
                    <option value="SHOWROOM">Showroom</option>
                    <option value="ONLINE_ENQUIRY">Online</option>
                  </select>
                </div>

                <div>
                  <label className="text-xs font-semibold text-charcoal-800 uppercase tracking-wider block mb-1">
                    Payment Method
                  </label>
                  <select
                    value={paymentMethod}
                    onChange={(e) => setPaymentMethod(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-white border border-wood-200 text-xs font-medium"
                  >
                    <option value="CASH">Cash</option>
                    <option value="CARD">Credit / Debit Card (Visa/Master)</option>
                    <option value="BANK_TRANSFER">Bank Transfer</option>
                  </select>
                </div>

                <div>
                  <label className="text-xs font-semibold text-charcoal-800 uppercase tracking-wider block mb-1">
                    Amount Paid Today ({settings.currency_symbol || 'Rs.'})
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    placeholder={`Total: ${formatCurrency(orderTotal, settings.currency_symbol)}`}
                    value={amountPaid}
                    onChange={(e) => setAmountPaid(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-white border border-wood-200 text-xs font-bold font-serif"
                  />
                  <span className="text-[10px] text-charcoal-500 block mt-0.5">
                    Leave blank to mark as full settlement ({formatCurrency(orderTotal, settings.currency_symbol)})
                  </span>
                </div>
              </div>

              {/* Total & Submit Button */}
              <div className="pt-4 border-t border-wood-200 flex items-center justify-between">
                <div>
                  <span className="text-xs text-charcoal-500 block">Total Transaction Amount</span>
                  <span className="font-serif text-2xl font-bold text-charcoal-950">
                    {formatCurrency(orderTotal, settings.currency_symbol)}
                  </span>
                </div>

                <div className="flex gap-3">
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
                    Record Sale & Decrement Stock
                  </button>
                </div>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
