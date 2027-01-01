import { Router } from 'express';
import prisma from '../config/prisma.js';
import { requireSellerAuth } from '../middleware/authMiddleware.js';

const router = Router();

// GET /api/orders - Seller list orders with pagination & filters
router.get('/', requireSellerAuth, async (req, res, next) => {
  try {
    const { status, orderType, search, page = 1, limit = 20 } = req.query;
    const where = {};

    if (status) where.status = status;
    if (orderType) where.orderType = orderType;
    if (search) {
      where.OR = [
        { orderNumber: { contains: search } },
        { customerName: { contains: search } },
        { customerPhone: { contains: search } },
      ];
    }

    const pageNum = parseInt(page, 10);
    const limitNum = parseInt(limit, 10);
    const skip = (pageNum - 1) * limitNum;

    const [total, orders] = await Promise.all([
      prisma.order.count({ where }),
      prisma.order.findMany({
        where,
        skip,
        take: limitNum,
        orderBy: { createdAt: 'desc' },
        include: {
          items: {
            include: {
              product: {
                select: { id: true, name: true, slug: true, images: true, categoryId: true },
              },
            },
          },
        },
      }),
    ]);

    res.json({
      success: true,
      data: orders,
      pagination: {
        total,
        page: pageNum,
        limit: limitNum,
        totalPages: Math.ceil(total / limitNum),
      },
    });
  } catch (error) {
    next(error);
  }
});

// GET /api/orders/:id - Single order details
router.get('/:id', requireSellerAuth, async (req, res, next) => {
  try {
    const order = await prisma.order.findUnique({
      where: { id: req.params.id },
      include: {
        items: {
          include: {
            product: true,
          },
        },
      },
    });

    if (!order) {
      return res.status(404).json({ success: false, error: 'Order not found' });
    }

    res.json({ success: true, data: order });
  } catch (error) {
    next(error);
  }
});

// POST /api/orders - Record new Showroom sale or Online order
// Automatically decrements stock in a transaction!
router.post('/', requireSellerAuth, async (req, res, next) => {
  try {
    const {
      customerName,
      customerPhone,
      customerEmail,
      orderType = 'SHOWROOM',
      paymentMethod = 'CASH',
      items, // array of { productId, quantity, unitPrice (optional) }
      amountPaid,
      notes,
    } = req.body;

    if (!customerName || !customerPhone || !Array.isArray(items) || items.length === 0) {
      return res.status(400).json({
        success: false,
        error: 'Customer name, phone, and at least one item are required.',
      });
    }

    // Process in atomic transaction
    const result = await prisma.$transaction(async (tx) => {
      let totalAmount = 0;
      let costAmount = 0;
      const orderItemsData = [];

      for (const item of items) {
        const product = await tx.product.findUnique({
          where: { id: item.productId },
        });

        if (!product) {
          throw new Error(`Product ID ${item.productId} not found.`);
        }

        const qty = parseInt(item.quantity, 10);
        if (qty <= 0) {
          throw new Error(`Quantity for ${product.name} must be greater than 0.`);
        }

        // Check stock availability
        if (product.stockQuantity < qty) {
          throw new Error(
            `Insufficient stock for "${product.name}". Available: ${product.stockQuantity}, Requested: ${qty}`
          );
        }

        const unitPrice = item.unitPrice ? parseFloat(item.unitPrice) : product.price;
        const unitCostPrice = product.costPrice;
        const subtotal = unitPrice * qty;
        const subCost = unitCostPrice * qty;

        totalAmount += subtotal;
        costAmount += subCost;

        orderItemsData.push({
          productId: product.id,
          quantity: qty,
          unitPrice,
          unitCostPrice,
          subtotal,
        });

        // 1. Decrement stock & increment salesCount
        await tx.product.update({
          where: { id: product.id },
          data: {
            stockQuantity: { decrement: qty },
            salesCount: { increment: qty },
          },
        });
      }

      const paid = amountPaid !== undefined ? parseFloat(amountPaid) : totalAmount;
      const pending = Math.max(0, totalAmount - paid);
      const status = pending === 0 ? 'COMPLETED' : 'PENDING';

      // Generate sequential order number
      const count = await tx.order.count();
      const orderNumber = `CF-${new Date().getFullYear()}-${String(count + 1001).padStart(5, '0')}`;

      // 2. Create Order
      const newOrder = await tx.order.create({
        data: {
          orderNumber,
          customerName,
          customerPhone,
          customerEmail: customerEmail || null,
          orderType,
          paymentMethod,
          totalAmount,
          costAmount,
          amountPaid: paid,
          amountPending: pending,
          status,
          notes: notes || null,
          items: {
            create: orderItemsData,
          },
        },
        include: {
          items: {
            include: { product: true },
          },
        },
      });

      return newOrder;
    });

    res.status(201).json({
      success: true,
      message: 'Sale recorded and inventory decremented successfully.',
      data: result,
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      error: error.message || 'Failed to record order.',
    });
  }
});

// PATCH /api/orders/:id/payment - Update payment status (e.g. customer settled pending amount)
router.patch('/:id/payment', requireSellerAuth, async (req, res, next) => {
  try {
    const { id } = req.params;
    const { amountPaid } = req.body;

    const order = await prisma.order.findUnique({ where: { id } });
    if (!order) {
      return res.status(404).json({ success: false, error: 'Order not found' });
    }

    const newAmountPaid = Number(amountPaid);
    if (
      amountPaid === undefined ||
      amountPaid === null ||
      amountPaid === '' ||
      !Number.isFinite(newAmountPaid) ||
      newAmountPaid < 0 ||
      newAmountPaid > order.totalAmount
    ) {
      return res.status(400).json({
        success: false,
        error: `Amount paid must be between 0 and ${order.totalAmount}.`,
      });
    }

    const newPending = Math.max(0, order.totalAmount - newAmountPaid);
    const status = newPending === 0 ? 'COMPLETED' : 'PENDING';

    const updated = await prisma.order.update({
      where: { id },
      data: {
        amountPaid: newAmountPaid,
        amountPending: newPending,
        status,
      },
    });

    res.json({ success: true, data: updated });
  } catch (error) {
    next(error);
  }
});

export default router;
