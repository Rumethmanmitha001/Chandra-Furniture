import { Router } from 'express';
import prisma from '../config/prisma.js';
import { requireSellerAuth } from '../middleware/authMiddleware.js';

const router = Router();

// GET /api/seller/dashboard - Summary cards, Recharts data, alerts
router.get('/', requireSellerAuth, async (req, res, next) => {
  try {
    const now = new Date();

    // 1. Today's start
    const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate());

    // 2. This month's start
    const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);

    // 3. Last 30 days start for charts
    const thirtyDaysAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);

    const [
      todayOrders,
      monthOrders,
      allOrdersCount,
      lowStockProducts,
      outOfStockProducts,
      topSellingProducts,
      recentOrders,
      last30DaysOrders,
    ] = await Promise.all([
      // Today's orders
      prisma.order.findMany({
        where: { createdAt: { gte: todayStart } },
        include: { items: { select: { quantity: true } } },
      }),
      // Month's orders
      prisma.order.findMany({
        where: { createdAt: { gte: monthStart } },
      }),
      // Total orders count
      prisma.order.count(),
      // Low stock products (stock <= threshold and stock > 0)
      prisma.product.findMany({
        where: {
          isActive: true,
          stockQuantity: { gt: 0, lte: 4 },
        },
        include: { category: true },
        take: 10,
      }),
      // Out of stock products
      prisma.product.findMany({
        where: {
          isActive: true,
          stockQuantity: 0,
        },
        include: { category: true },
        take: 10,
      }),
      // Top selling items
      prisma.product.findMany({
        where: { isActive: true },
        orderBy: { salesCount: 'desc' },
        take: 5,
        include: { category: true },
      }),
      // Recent orders list
      prisma.order.findMany({
        orderBy: { createdAt: 'desc' },
        take: 6,
        include: {
          items: {
            include: { product: { select: { name: true, price: true } } },
          },
        },
      }),
      // Last 30 days orders for chart
      prisma.order.findMany({
        where: { createdAt: { gte: thirtyDaysAgo } },
        orderBy: { createdAt: 'asc' },
      }),
    ]);

    // Calculate Today's sales
    const todaySales = todayOrders.reduce((sum, o) => sum + o.totalAmount, 0);
    const todayProfit = todayOrders.reduce((sum, o) => sum + o.totalAmount - o.costAmount, 0);
    const todayItemsSold = todayOrders.reduce(
      (sum, order) => sum + order.items.reduce((itemSum, item) => itemSum + item.quantity, 0),
      0
    );

    // Calculate Month's revenue and gross profit
    const monthlyRevenue = monthOrders.reduce((sum, o) => sum + o.totalAmount, 0);
    const monthlyCost = monthOrders.reduce((sum, o) => sum + o.costAmount, 0);
    const monthlyProfit = monthlyRevenue - monthlyCost;

    // Build 30-day time series for Recharts
    const chartMap = {};
    for (let i = 29; i >= 0; i--) {
      const d = new Date(now.getTime() - i * 24 * 60 * 60 * 1000);
      const key = d.toISOString().split('T')[0];
      chartMap[key] = {
        date: key,
        formattedDate: d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
        revenue: 0,
        cost: 0,
        profit: 0,
        orders: 0,
      };
    }

    for (const o of last30DaysOrders) {
      const key = o.createdAt.toISOString().split('T')[0];
      if (chartMap[key]) {
        chartMap[key].revenue += o.totalAmount;
        chartMap[key].cost += o.costAmount;
        chartMap[key].profit += o.totalAmount - o.costAmount;
        chartMap[key].orders += 1;
      }
    }

    const salesTrendChart = Object.values(chartMap);

    res.json({
      success: true,
      data: {
        summaryCards: {
          todaySales,
          todayProfit,
          todayItemsSold,
          todayOrdersCount: todayOrders.length,
          monthlyRevenue,
          monthlyProfit,
          totalOrders: allOrdersCount,
          lowStockAlertsCount: lowStockProducts.length + outOfStockProducts.length,
          outOfStockCount: outOfStockProducts.length,
        },
        salesTrendChart,
        lowStockItems: lowStockProducts,
        outOfStockItems: outOfStockProducts,
        topSellingItems: topSellingProducts,
        recentOrders,
      },
    });
  } catch (error) {
    next(error);
  }
});

export default router;
