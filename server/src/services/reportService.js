import prisma from '../config/prisma.js';
import XLSX from 'xlsx';
import PDFDocument from 'pdfkit';

/**
 * Calculate comprehensive financial metrics for a given timeframe
 */
export async function getFinancialSummary({ timeframe = 'month', startDate, endDate }) {
  const now = new Date();
  let filterStart = new Date();

  if (startDate && endDate) {
    filterStart = new Date(startDate);
  } else {
    switch (timeframe) {
      case 'day':
        filterStart.setHours(0, 0, 0, 0);
        break;
      case 'week':
        filterStart.setDate(now.getDate() - 7);
        break;
      case 'month':
        filterStart.setDate(now.getDate() - 30);
        break;
      case 'year':
        filterStart.setFullYear(now.getFullYear() - 1);
        break;
      default:
        filterStart.setDate(now.getDate() - 30);
    }
  }

  const dateFilter = {
    createdAt: {
      gte: filterStart,
      ...(endDate && { lte: new Date(endDate) }),
    },
  };

  // 1. Fetch orders in timeframe
  const orders = await prisma.order.findMany({
    where: dateFilter,
    include: {
      items: {
        include: {
          product: {
            include: {
              category: true,
            },
          },
        },
      },
    },
    orderBy: { createdAt: 'desc' },
  });

  // 2. Fetch current inventory for total stock valuation
  const allProducts = await prisma.product.findMany({
    include: { category: true },
  });

  let totalStockValuationRetail = 0;
  let totalStockValuationCost = 0;
  let totalUnitsInStock = 0;
  let outOfStockCount = 0;
  let lowStockCount = 0;

  for (const p of allProducts) {
    totalStockValuationRetail += p.price * p.stockQuantity;
    totalStockValuationCost += p.costPrice * p.stockQuantity;
    totalUnitsInStock += p.stockQuantity;
    if (p.stockQuantity === 0) outOfStockCount++;
    else if (p.stockQuantity <= p.lowStockThreshold) lowStockCount++;
  }

  // 3. Aggregate revenue, COGS, profit
  let totalRevenue = 0;
  let totalCOGS = 0;
  let totalPaid = 0;
  let totalPending = 0;

  const paymentBreakdown = {
    CASH: 0,
    CARD: 0,
    BANK_TRANSFER: 0,
    UPI_ONLINE: 0,
  };

  const categoryBreakdown = {};
  const categoryUnitsBreakdown = {};
  const productPerformanceMap = {};

  for (const o of orders) {
    totalRevenue += o.totalAmount;
    totalCOGS += o.costAmount;
    totalPaid += o.amountPaid;
    totalPending += o.amountPending;

    // Payment method
    paymentBreakdown[o.paymentMethod] = (paymentBreakdown[o.paymentMethod] || 0) + o.totalAmount;

    // Items breakdown
    for (const item of o.items) {
      const catName = item.product?.category?.name || 'Uncategorized';
      categoryBreakdown[catName] = (categoryBreakdown[catName] || 0) + item.subtotal;
      categoryUnitsBreakdown[catName] =
        (categoryUnitsBreakdown[catName] || 0) + item.quantity;

      const prodId = item.productId;
      if (!productPerformanceMap[prodId]) {
        productPerformanceMap[prodId] = {
          name: item.product?.name || 'Unknown Item',
          category: catName,
          unitsSold: 0,
          revenue: 0,
          cost: 0,
          profit: 0,
        };
      }
      productPerformanceMap[prodId].unitsSold += item.quantity;
      productPerformanceMap[prodId].revenue += item.subtotal;
      productPerformanceMap[prodId].cost += item.unitCostPrice * item.quantity;
      productPerformanceMap[prodId].profit += item.subtotal - item.unitCostPrice * item.quantity;
    }
  }

  const grossProfit = totalRevenue - totalCOGS;
  const grossMarginPercent = totalRevenue > 0 ? (grossProfit / totalRevenue) * 100 : 0;
  // Estimated operating expenses (showroom utilities, staff, rent, logistics: ~15% of revenue for demonstration)
  const estimatedOperatingExpenses = Math.round(totalRevenue * 0.15);
  const netProfit = grossProfit - estimatedOperatingExpenses;

  // Best & worst performers
  const productPerformanceList = Object.values(productPerformanceMap).sort(
    (a, b) => b.revenue - a.revenue
  );
  const bestPerformers = productPerformanceList.slice(0, 5);
  const worstPerformers = [...productPerformanceList].reverse().slice(0, 5);

  // Time-series trend groupings (by day or month)
  const trendMap = {};
  for (const o of orders) {
    const dateKey = o.createdAt.toISOString().split('T')[0];
    if (!trendMap[dateKey]) {
      trendMap[dateKey] = {
        date: dateKey,
        ordersCount: 0,
        revenue: 0,
        cogs: 0,
        profit: 0,
      };
    }
    trendMap[dateKey].ordersCount += 1;
    trendMap[dateKey].revenue += o.totalAmount;
    trendMap[dateKey].cogs += o.costAmount;
    trendMap[dateKey].profit += o.totalAmount - o.costAmount;
  }

  const salesTrend = Object.values(trendMap).sort((a, b) => a.date.localeCompare(b.date));

  return {
    timeframe,
    startDate: filterStart,
    totalOrders: orders.length,
    totalRevenue,
    totalCOGS,
    grossProfit,
    grossMarginPercent: Number(grossMarginPercent.toFixed(1)),
    operatingExpenses: estimatedOperatingExpenses,
    netProfit,
    totalPaid,
    totalPending,
    inventory: {
      totalStockValuationRetail,
      totalStockValuationCost,
      totalUnitsInStock,
      lowStockCount,
      outOfStockCount,
    },
    paymentBreakdown,
    categoryBreakdown,
    categoryUnitsBreakdown,
    bestPerformers,
    worstPerformers,
    salesTrend,
    ordersList: orders.slice(0, 20),
  };
}

async function getCurrencySymbol() {
  const setting = await prisma.siteSetting.findUnique({ where: { key: 'currency_symbol' } });
  const symbol = setting?.value || 'Rs.';
  const separator = symbol.length > 1 && !symbol.endsWith(' ') ? ' ' : '';
  return `${symbol}${separator}`;
}

/**
 * Generate Excel buffer for report download
 */
export async function exportReportExcel(summaryData) {
  const currencySetting = await prisma.siteSetting.findUnique({ where: { key: 'currency_symbol' } });
  const currencyLabel = currencySetting?.value || 'Rs.';
  const wb = XLSX.utils.book_new();

  // Sheet 1: Financial Summary
  const summarySheetData = [
    ['Chandra Furniture - Financial & Executive Report'],
    ['Generated On', new Date().toLocaleString()],
    ['Timeframe', summaryData.timeframe],
    [],
    ['Metric', `Amount (${currencyLabel})`],
    ['Total Orders', summaryData.totalOrders],
    ['Gross Revenue', summaryData.totalRevenue],
    ['Cost of Goods Sold (COGS)', summaryData.totalCOGS],
    ['Gross Profit', summaryData.grossProfit],
    ['Gross Margin (%)', `${summaryData.grossMarginPercent}%`],
    ['Operating Expenses (Est.)', summaryData.operatingExpenses],
    ['Net Profit', summaryData.netProfit],
    ['Pending Customer Payments', summaryData.totalPending],
    [],
    ['Inventory Valuation (Retail)', summaryData.inventory.totalStockValuationRetail],
    ['Inventory Valuation (Cost)', summaryData.inventory.totalStockValuationCost],
    ['Total Units in Showroom Stock', summaryData.inventory.totalUnitsInStock],
  ];
  const ws1 = XLSX.utils.aoa_to_sheet(summarySheetData);
  XLSX.utils.book_append_sheet(wb, ws1, 'Financial Overview');

  // Sheet 2: Best Performers
  const bestSheetData = [
    ['Product Name', 'Category', 'Units Sold', 'Revenue', 'Cost', 'Gross Profit'],
    ...summaryData.bestPerformers.map((p) => [
      p.name,
      p.category,
      p.unitsSold,
      p.revenue,
      p.cost,
      p.profit,
    ]),
  ];
  const ws2 = XLSX.utils.aoa_to_sheet(bestSheetData);
  XLSX.utils.book_append_sheet(wb, ws2, 'Top Products');

  // Sheet 3: Daily Trends
  const trendSheetData = [
    ['Date', 'Orders', 'Revenue', 'COGS', 'Gross Profit'],
    ...summaryData.salesTrend.map((t) => [t.date, t.ordersCount, t.revenue, t.cogs, t.profit]),
  ];
  const ws3 = XLSX.utils.aoa_to_sheet(trendSheetData);
  XLSX.utils.book_append_sheet(wb, ws3, 'Sales Trends');

  return XLSX.write(wb, { type: 'buffer', bookType: 'xlsx' });
}

/**
 * Generate PDF buffer for report download
 */
export async function exportReportPdf(summaryData) {
  const curr = await getCurrencySymbol();
  return new Promise((resolve, reject) => {
    try {
      const doc = new PDFDocument({ margin: 40 });
      const buffers = [];

      doc.on('data', (data) => buffers.push(data));
      doc.on('end', () => resolve(Buffer.concat(buffers)));

      // Title & Header
      doc.fontSize(22).fillColor('#2C2825').text('Chandra Furniture Showroom', { align: 'center' });
      doc
        .fontSize(12)
        .fillColor('#6B7280')
        .text('Financial & Executive Performance Statement', { align: 'center' });
      doc.moveDown(0.5);
      doc
        .fontSize(10)
        .fillColor('#9CA3AF')
        .text(`Report Period: ${summaryData.timeframe.toUpperCase()} | Generated: ${new Date().toLocaleDateString()}`, {
          align: 'center',
        });
      doc.moveDown(1.5);

      // Executive Summary Table
      doc.fontSize(14).fillColor('#1F2937').text('1. Executive Financial Summary');
      doc.moveDown(0.5);

      const metrics = [
        ['Total Sales Volume / Orders:', `${summaryData.totalOrders} Completed`],
        ['Gross Showroom Revenue:', `${curr}${summaryData.totalRevenue.toLocaleString()}`],
        ['Cost of Goods Sold (COGS):', `${curr}${summaryData.totalCOGS.toLocaleString()}`],
        ['Gross Showroom Profit:', `${curr}${summaryData.grossProfit.toLocaleString()}`],
        ['Gross Margin Rate:', `${summaryData.grossMarginPercent}%`],
        ['Net Operating Profit:', `${curr}${summaryData.netProfit.toLocaleString()}`],
        ['Outstanding Customer Receivables:', `${curr}${summaryData.totalPending.toLocaleString()}`],
      ];

      doc.fontSize(11).fillColor('#374151');
      metrics.forEach(([label, val]) => {
        doc.text(`${label.padEnd(35)} ${val}`);
      });
      doc.moveDown(1.5);

      // Inventory Valuation
      doc.fontSize(14).fillColor('#1F2937').text('2. Showroom Inventory Status');
      doc.moveDown(0.5);
      doc.fontSize(11).fillColor('#374151');
      doc.text(`Total Physical Units in Stock: ${summaryData.inventory.totalUnitsInStock} units`);
      doc.text(
        `Total Inventory Asset Value (Cost): ${curr}${summaryData.inventory.totalStockValuationCost.toLocaleString()}`
      );
      doc.text(
        `Estimated Retail Floor Value: ${curr}${summaryData.inventory.totalStockValuationRetail.toLocaleString()}`
      );
      doc.text(`Low Stock Threshold Warnings: ${summaryData.inventory.lowStockCount} items`);
      doc.moveDown(1.5);

      // Top Selling Products
      doc.fontSize(14).fillColor('#1F2937').text('3. Top-Performing Pieces');
      doc.moveDown(0.5);
      doc.fontSize(10).fillColor('#4B5563');

      summaryData.bestPerformers.forEach((p, index) => {
        doc.text(
          `${index + 1}. ${p.name} (${p.category}) — ${p.unitsSold} units | Rev: ${curr}${p.revenue.toLocaleString()} | Profit: ${curr}${p.profit.toLocaleString()}`
        );
      });

      doc.end();
    } catch (err) {
      reject(err);
    }
  });
}
