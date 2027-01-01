import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  DollarSign,
  TrendingUp,
  Receipt,
  AlertTriangle,
  ArrowRight,
  PlusCircle,
  Package,
  Layers,
} from 'lucide-react';
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';
import { apiRequest } from '../../utils/api';
import { useSettings } from '../../context/SettingsContext';
import { formatCurrency } from '../../utils/formatters';

export default function SellerDashboardPage() {
  const { settings } = useSettings();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchDashboard = async () => {
      try {
        const res = await apiRequest('/seller/dashboard');
        if (res.success && res.data) {
          setData(res.data);
        }
      } catch (err) {
        console.warn('Dashboard fetch error', err);
      } finally {
        setLoading(false);
      }
    };
    fetchDashboard();
  }, []);

  if (loading) {
    return (
      <div className="p-8 text-center">
        <div className="inline-block w-8 h-8 border-3 border-wood-300 border-t-wood-700 rounded-full animate-spin mb-2" />
        <p className="text-xs text-charcoal-600">Loading showroom telemetry...</p>
      </div>
    );
  }

  const cards = data?.summaryCards || {};
  const chartData = data?.salesTrendChart || [];
  const lowStockItems = data?.lowStockItems || [];
  const topSelling = data?.topSellingItems || [];
  const recentOrders = data?.recentOrders || [];

  return (
    <div className="p-8 space-y-8 max-w-7xl mx-auto">
      {/* Top Banner & Quick Actions */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="text-[10px] uppercase font-bold tracking-widest text-wood-600">
            Showroom Real-Time Analytics
          </span>
          <h1 className="font-serif text-3xl font-bold text-charcoal-950 mt-0.5">
            Executive Summary
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <Link
            to="/seller-admin/add-item"
            className="flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-wood-700 hover:bg-wood-800 text-white text-xs font-semibold shadow-sm transition-all"
          >
            <PlusCircle className="w-4 h-4" />
            <span>Add New Item</span>
          </Link>

          <Link
            to="/seller-admin/orders"
            className="flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-white hover:bg-wood-50 border border-wood-200 text-charcoal-800 text-xs font-semibold shadow-sm transition-all"
          >
            <Receipt className="w-4 h-4 text-wood-600" />
            <span>Record Showroom Sale</span>
          </Link>

          <Link
            to="/seller-admin/inventory"
            className="flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-white hover:bg-wood-50 border border-wood-200 text-charcoal-800 text-xs font-semibold shadow-sm transition-all"
          >
            <Package className="w-4 h-4 text-wood-600" />
            <span>Manage Inventory</span>
          </Link>
        </div>
      </div>

      {/* 1. Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-6">
        {/* Today's Sales */}
        <div className="p-6 rounded-2xl bg-white border border-wood-200 shadow-soft flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between text-charcoal-500 text-xs font-medium mb-2">
              <span>Today’s Showroom Sales</span>
              <DollarSign className="w-4 h-4 text-emerald-600" />
            </div>
            <div className="font-serif text-3xl font-bold text-charcoal-950">
              {formatCurrency(cards.todaySales || 0, settings.currency_symbol)}
            </div>
          </div>
          <span className="text-[11px] text-charcoal-500 mt-4 block">
            {cards.todayOrdersCount || 0} transaction(s) • {cards.todayItemsSold || 0} item(s) sold
          </span>
        </div>

        {/* Today's Gross Profit */}
        <div className="p-6 rounded-2xl bg-white border border-wood-200 shadow-soft flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between text-charcoal-500 text-xs font-medium mb-2">
              <span>Today’s Gross Profit</span>
              <TrendingUp className="w-4 h-4 text-emerald-600" />
            </div>
            <div className="font-serif text-3xl font-bold text-emerald-700">
              {formatCurrency(cards.todayProfit || 0, settings.currency_symbol)}
            </div>
          </div>
          <span className="text-[11px] text-charcoal-500 mt-4 block">
            Today’s revenue less product cost
          </span>
        </div>

        {/* Monthly Revenue */}
        <div className="p-6 rounded-2xl bg-white border border-wood-200 shadow-soft flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between text-charcoal-500 text-xs font-medium mb-2">
              <span>Monthly Gross Revenue</span>
              <TrendingUp className="w-4 h-4 text-wood-600" />
            </div>
            <div className="font-serif text-3xl font-bold text-charcoal-950">
              {formatCurrency(cards.monthlyRevenue || 0, settings.currency_symbol)}
            </div>
          </div>
          <span className="text-[11px] text-emerald-700 font-medium mt-4 block">
            Gross Profit: {formatCurrency(cards.monthlyProfit || 0, settings.currency_symbol)}
          </span>
        </div>

        {/* Total Orders */}
        <div className="p-6 rounded-2xl bg-white border border-wood-200 shadow-soft flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between text-charcoal-500 text-xs font-medium mb-2">
              <span>Total Orders Volume</span>
              <Receipt className="w-4 h-4 text-wood-600" />
            </div>
            <div className="font-serif text-3xl font-bold text-charcoal-950">
              {cards.totalOrders || 0}
            </div>
          </div>
          <span className="text-[11px] text-charcoal-500 mt-4 block">
            Showroom floor & online enquiries
          </span>
        </div>

        {/* Low Stock Alerts */}
        <div className="p-6 rounded-2xl bg-white border border-wood-200 shadow-soft flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between text-charcoal-500 text-xs font-medium mb-2">
              <span>Low-Stock Warnings</span>
              <AlertTriangle className="w-4 h-4 text-amber-500" />
            </div>
            <div className="font-serif text-3xl font-bold text-amber-600">
              {cards.lowStockAlertsCount || 0} items
            </div>
          </div>
          <Link
            to="/seller-admin/inventory?lowStock=true"
            className="text-[11px] text-wood-700 font-semibold hover:underline mt-4 flex items-center gap-1"
          >
            <span>Review Restock Schedule</span>
            <ArrowRight className="w-3 h-3" />
          </Link>
        </div>
      </div>

      {/* 2. Recharts Sales Trends Chart */}
      <div className="p-6 rounded-3xl bg-white border border-wood-200 shadow-soft space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="font-serif text-lg font-bold text-charcoal-950">
              30-Day Sales & Profit Trajectory
            </h3>
            <p className="text-xs text-charcoal-500 font-light">
              Aggregated from completed showroom acquisitions and recorded orders.
            </p>
          </div>
          <div className="flex items-center gap-4 text-xs font-medium">
            <span className="flex items-center gap-1.5 text-wood-700">
              <span className="w-3 h-3 rounded-full bg-wood-600" /> Revenue
            </span>
            <span className="flex items-center gap-1.5 text-emerald-700">
              <span className="w-3 h-3 rounded-full bg-emerald-500" /> Gross Profit
            </span>
          </div>
        </div>

        <div className="h-72 w-full pt-4">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={chartData}>
              <defs>
                <linearGradient id="colorRev" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#A47D5C" stopOpacity={0.4} />
                  <stop offset="95%" stopColor="#A47D5C" stopOpacity={0.0} />
                </linearGradient>
                <linearGradient id="colorProfit" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#10B981" stopOpacity={0.4} />
                  <stop offset="95%" stopColor="#10B981" stopOpacity={0.0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#F0EADF" />
              <XAxis dataKey="formattedDate" tick={{ fontSize: 11, fill: '#6B7280' }} />
              <YAxis
                tick={{ fontSize: 11, fill: '#6B7280' }}
                tickFormatter={(v) => formatCurrency(v, settings.currency_symbol)}
              />
              <Tooltip
                contentStyle={{
                  backgroundColor: '#1A1816',
                  color: '#fff',
                  borderRadius: '12px',
                  border: 'none',
                  fontSize: '12px',
                }}
              />
              <Area
                type="monotone"
                dataKey="revenue"
                stroke="#A47D5C"
                strokeWidth={2}
                fillOpacity={1}
                fill="url(#colorRev)"
                name="Revenue"
              />
              <Area
                type="monotone"
                dataKey="profit"
                stroke="#10B981"
                strokeWidth={2}
                fillOpacity={1}
                fill="url(#colorProfit)"
                name="Profit"
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* 3. Two-Column Split: Low Stock Alerts & Top Selling Items */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Low Stock Panel */}
        <div className="p-6 rounded-3xl bg-white border border-wood-200 shadow-soft space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-wood-100">
            <h3 className="font-serif text-base font-bold text-charcoal-950 flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 text-amber-500" />
              <span>Low Showroom Stock Panel</span>
            </h3>
            <Link
              to="/seller-admin/inventory"
              className="text-xs font-semibold text-wood-700 hover:underline"
            >
              Update Stock
            </Link>
          </div>

          {lowStockItems.length === 0 ? (
            <p className="text-xs text-emerald-700 py-6 text-center">
              ✅ All showroom inventory is comfortably above reorder thresholds.
            </p>
          ) : (
            <div className="space-y-3">
              {lowStockItems.map((item) => (
                <div
                  key={item.id}
                  className="flex items-center justify-between p-3 rounded-xl bg-amber-50/50 border border-amber-200/60 text-xs"
                >
                  <div>
                    <h4 className="font-bold text-charcoal-900">{item.name}</h4>
                    <span className="text-[11px] text-charcoal-600">
                      {item.category?.name}
                    </span>
                  </div>
                  <div className="text-right">
                    <span className="px-2.5 py-1 rounded-md bg-amber-200 text-amber-900 font-bold font-mono">
                      {item.stockQuantity} remaining
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Top-Selling Items Panel */}
        <div className="p-6 rounded-3xl bg-white border border-wood-200 shadow-soft space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-wood-100">
            <h3 className="font-serif text-base font-bold text-charcoal-950 flex items-center gap-2">
              <TrendingUp className="w-4 h-4 text-wood-700" />
              <span>Top-Performing Creations</span>
            </h3>
            <Link
              to="/seller-admin/reports"
              className="text-xs font-semibold text-wood-700 hover:underline"
            >
              Full Financials
            </Link>
          </div>

          <div className="space-y-3">
            {topSelling.map((item, idx) => (
              <div
                key={item.id}
                className="flex items-center justify-between p-3 rounded-xl bg-cream-50/60 border border-wood-100 text-xs"
              >
                <div className="flex items-center gap-3">
                  <span className="w-6 h-6 rounded-full bg-wood-200 text-wood-800 font-bold flex items-center justify-center text-[10px]">
                    0{idx + 1}
                  </span>
                  <div>
                    <h4 className="font-bold text-charcoal-900 line-clamp-1">{item.name}</h4>
                    <span className="text-[11px] text-charcoal-500">
                      {formatCurrency(item.price, settings.currency_symbol)} • {item.category?.name}
                    </span>
                  </div>
                </div>
                <div className="text-right">
                  <span className="font-serif font-bold text-wood-800">
                    {item.salesCount || 0} sold
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
