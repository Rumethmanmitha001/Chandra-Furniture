import React, { useState, useEffect } from 'react';
import {
  FileSpreadsheet,
  FileText,
  DollarSign,
  TrendingUp,
  Boxes,
  PieChart as PieIcon,
  Download,
  Calendar,
} from 'lucide-react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
} from 'recharts';
import { apiRequest } from '../../utils/api';
import { useSettings } from '../../context/SettingsContext';
import { formatCurrency } from '../../utils/formatters';

const PIE_COLORS = ['#A47D5C', '#28543B', '#C85A32', '#C49F53', '#69472D', '#322013'];

export default function SellerReportsPage() {
  const { settings } = useSettings();
  const [timeframe, setTimeframe] = useState('month');
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [exportingExcel, setExportingExcel] = useState(false);
  const [exportingPdf, setExportingPdf] = useState(false);

  const fetchReports = async () => {
    setLoading(true);
    try {
      const res = await apiRequest(`/seller/reports/summary?timeframe=${timeframe}`);
      if (res.success && res.data) {
        setData(res.data);
      }
    } catch (e) {
      console.warn('Financial report fetch error', e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchReports();
  }, [timeframe]);

  // Export Excel Spreadsheet
  const handleExportExcel = async () => {
    setExportingExcel(true);
    try {
      const blob = await apiRequest(`/seller/reports/export/excel?timeframe=${timeframe}`);
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `chandra-financial-report-${timeframe}-${new Date().toISOString().split('T')[0]}.xlsx`;
      document.body.appendChild(a);
      a.click();
      a.remove();
    } catch (err) {
      alert('Failed to export Excel report.');
    } finally {
      setExportingExcel(false);
    }
  };

  // Export PDF Statement
  const handleExportPdf = async () => {
    setExportingPdf(true);
    try {
      const blob = await apiRequest(`/seller/reports/export/pdf?timeframe=${timeframe}`);
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `chandra-financial-statement-${timeframe}-${new Date().toISOString().split('T')[0]}.pdf`;
      document.body.appendChild(a);
      a.click();
      a.remove();
    } catch (err) {
      alert('Failed to export PDF statement.');
    } finally {
      setExportingPdf(false);
    }
  };

  if (loading || !data) {
    return (
      <div className="p-8 text-center">
        <div className="inline-block w-8 h-8 border-3 border-wood-300 border-t-wood-700 rounded-full animate-spin mb-2" />
        <p className="text-xs text-charcoal-600">Calculating financial metrics & margins...</p>
      </div>
    );
  }

  // Format category chart data
  const categoryChartData = Object.entries(data.categoryBreakdown || {}).map(([name, value]) => ({
    name,
    value,
  }));

  // Format payment method data
  const paymentChartData = Object.entries(data.paymentBreakdown || {}).map(([method, amount]) => ({
    name: method.replace('_', ' '),
    amount,
  }));

  return (
    <div className="p-8 space-y-8 max-w-7xl mx-auto">
      {/* Top Banner with Timeframe & Export Buttons */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="text-[10px] uppercase font-bold tracking-widest text-wood-600">
            Showroom Accounting & Valuation
          </span>
          <h1 className="font-serif text-3xl font-bold text-charcoal-950 mt-0.5">
            Executive Financial Reports
          </h1>
        </div>

        {/* Timeframe Filter Buttons */}
        <div className="flex flex-wrap items-center gap-2">
          <div className="p-1 rounded-xl bg-cream-100 border border-wood-200 flex items-center gap-1 text-xs font-semibold">
            {['day', 'week', 'month', 'year'].map((t) => (
              <button
                key={t}
                onClick={() => setTimeframe(t)}
                className={`px-3 py-1.5 rounded-lg capitalize transition-all ${
                  timeframe === t
                    ? 'bg-wood-700 text-white shadow-sm'
                    : 'text-charcoal-700 hover:text-charcoal-950'
                }`}
              >
                {t}
              </button>
            ))}
          </div>

          {/* Export Buttons */}
          <button
            onClick={handleExportExcel}
            disabled={exportingExcel}
            className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-semibold shadow-sm transition-all disabled:opacity-50"
          >
            <FileSpreadsheet className="w-3.5 h-3.5" />
            <span>{exportingExcel ? 'Exporting...' : 'Export Excel'}</span>
          </button>

          <button
            onClick={handleExportPdf}
            disabled={exportingPdf}
            className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-charcoal-900 hover:bg-black text-white text-xs font-semibold shadow-sm transition-all disabled:opacity-50"
          >
            <FileText className="w-3.5 h-3.5" />
            <span>{exportingPdf ? 'Exporting...' : 'PDF Statement'}</span>
          </button>
        </div>
      </div>

      {/* 1. Primary Financial KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {/* Revenue */}
        <div className="p-6 rounded-2xl bg-white border border-wood-200 shadow-soft">
          <span className="text-xs text-charcoal-500 font-medium">Gross Showroom Revenue</span>
          <div className="font-serif text-3xl font-bold text-charcoal-950 mt-1">
            {formatCurrency(data.totalRevenue, settings.currency_symbol)}
          </div>
          <span className="text-[11px] text-charcoal-500 mt-3 block">
            {data.totalOrders} completed transactions
          </span>
        </div>

        {/* Cost of Goods Sold */}
        <div className="p-6 rounded-2xl bg-white border border-wood-200 shadow-soft">
          <span className="text-xs text-charcoal-500 font-medium">Cost of Goods Sold (COGS)</span>
          <div className="font-serif text-3xl font-bold text-charcoal-700 mt-1">
            {formatCurrency(data.totalCOGS, settings.currency_symbol)}
          </div>
          <span className="text-[11px] text-charcoal-500 mt-3 block">
            Raw timber & upholstery production cost
          </span>
        </div>

        {/* Gross Profit & Margin */}
        <div className="p-6 rounded-2xl bg-white border border-wood-200 shadow-soft">
          <span className="text-xs text-charcoal-500 font-medium">Gross Profit (Margin %)</span>
          <div className="font-serif text-3xl font-bold text-emerald-700 mt-1">
            {formatCurrency(data.grossProfit, settings.currency_symbol)}
          </div>
          <span className="text-[11px] text-emerald-800 font-semibold mt-3 block">
            {data.grossMarginPercent}% Gross Margin
          </span>
        </div>

        {/* Net Profit */}
        <div className="p-6 rounded-2xl bg-white border border-wood-200 shadow-soft">
          <span className="text-xs text-charcoal-500 font-medium">Estimated Net Profit</span>
          <div className="font-serif text-3xl font-bold text-wood-800 mt-1">
            {formatCurrency(data.netProfit, settings.currency_symbol)}
          </div>
          <span className="text-[11px] text-charcoal-500 mt-3 block">
            After ~15% showroom operational expenses
          </span>
        </div>
      </div>

      {/* 2. Showroom Inventory Asset Valuation */}
      <div className="p-6 rounded-3xl bg-wood-950 text-white shadow-xl grid grid-cols-1 md:grid-cols-3 gap-6">
        <div>
          <span className="text-xs uppercase tracking-widest text-brass-400 font-semibold">
            Warehouse & Floor Valuation
          </span>
          <div className="font-serif text-3xl font-bold text-white mt-1">
            {formatCurrency(data.inventory?.totalStockValuationRetail, settings.currency_symbol)}
          </div>
          <span className="text-xs text-cream-300/70 mt-1 block">
            Total Showroom Retail Asset Value
          </span>
        </div>

        <div>
          <span className="text-xs uppercase tracking-widest text-wood-400 font-semibold">
            Inventory Acquisition Cost
          </span>
          <div className="font-serif text-3xl font-bold text-cream-200 mt-1">
            {formatCurrency(data.inventory?.totalStockValuationCost, settings.currency_symbol)}
          </div>
          <span className="text-xs text-cream-300/70 mt-1 block">
            Total Timber & Material Capital Invested
          </span>
        </div>

        <div>
          <span className="text-xs uppercase tracking-widest text-terracotta-400 font-semibold">
            Physical Showroom Stock
          </span>
          <div className="font-serif text-3xl font-bold text-white mt-1">
            {data.inventory?.totalUnitsInStock} units
          </div>
          <span className="text-xs text-cream-300/70 mt-1 block">
            {data.inventory?.lowStockCount} items below alert threshold
          </span>
        </div>
      </div>

      {/* 3. Charts: Sales by Category & Payment Method */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Sales by Category Bar Chart */}
        <div className="p-6 rounded-3xl bg-white border border-wood-200 shadow-soft space-y-4">
          <h3 className="font-serif text-base font-bold text-charcoal-950">
            Sales Revenue by Category Domain
          </h3>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={categoryChartData}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#F0EADF" />
                <XAxis dataKey="name" tick={{ fontSize: 10, fill: '#6B7280' }} />
                <YAxis
                  tick={{ fontSize: 10, fill: '#6B7280' }}
                  tickFormatter={(v) => formatCurrency(v, settings.currency_symbol)}
                />
                <Tooltip
                  formatter={(val) => [formatCurrency(val, settings.currency_symbol), 'Revenue']}
                  contentStyle={{
                    backgroundColor: '#1A1816',
                    color: '#fff',
                    borderRadius: '10px',
                    fontSize: '12px',
                  }}
                />
                <Bar dataKey="value" fill="#A47D5C" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Payment Methods Distribution */}
        <div className="p-6 rounded-3xl bg-white border border-wood-200 shadow-soft space-y-4">
          <h3 className="font-serif text-base font-bold text-charcoal-950">
            Payment Method Settlement Volume
          </h3>
          <div className="h-64 w-full flex items-center justify-center">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={paymentChartData}
                  dataKey="amount"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  outerRadius={80}
                  label={({ name, percent }) => `${name} (${(percent * 100).toFixed(0)}%)`}
                >
                  {paymentChartData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={PIE_COLORS[index % PIE_COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip
                  formatter={(val) => [formatCurrency(val, settings.currency_symbol), 'Amount']}
                  contentStyle={{
                    backgroundColor: '#1A1816',
                    color: '#fff',
                    borderRadius: '10px',
                    fontSize: '12px',
                  }}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* 4. Best & Worst Performing Furniture Table */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Best Performers */}
        <div className="p-6 rounded-3xl bg-white border border-wood-200 shadow-soft space-y-4">
          <h3 className="font-serif text-base font-bold text-charcoal-950 flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" />
            <span>Top-Performing Pieces (By Revenue)</span>
          </h3>

          <div className="divide-y divide-wood-100 text-xs">
            {data.bestPerformers?.map((p, idx) => (
              <div key={idx} className="py-2.5 flex items-center justify-between">
                <div>
                  <h4 className="font-bold text-charcoal-900">{p.name}</h4>
                  <span className="text-[10px] text-charcoal-500">
                    {p.unitsSold} units sold • {p.category}
                  </span>
                </div>
                <div className="text-right">
                  <span className="font-serif font-bold text-wood-800 block">
                    {formatCurrency(p.revenue, settings.currency_symbol)}
                  </span>
                  <span className="text-[10px] text-emerald-700 font-medium">
                    Profit: {formatCurrency(p.profit, settings.currency_symbol)}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Worst Performers */}
        <div className="p-6 rounded-3xl bg-white border border-wood-200 shadow-soft space-y-4">
          <h3 className="font-serif text-base font-bold text-charcoal-950 flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-amber-500" />
            <span>Slow-Moving Pieces (Candidates for Discounting)</span>
          </h3>

          <div className="divide-y divide-wood-100 text-xs">
            {data.worstPerformers?.map((p, idx) => (
              <div key={idx} className="py-2.5 flex items-center justify-between">
                <div>
                  <h4 className="font-bold text-charcoal-900">{p.name}</h4>
                  <span className="text-[10px] text-charcoal-500">
                    {p.unitsSold} units sold • {p.category}
                  </span>
                </div>
                <div className="text-right">
                  <span className="font-serif font-bold text-charcoal-700 block">
                    {formatCurrency(p.revenue, settings.currency_symbol)}
                  </span>
                  <span className="text-[10px] text-wood-600">
                    Profit: {formatCurrency(p.profit, settings.currency_symbol)}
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
