import { Router } from 'express';
import prisma from '../config/prisma.js';
import { requireSellerAuth } from '../middleware/authMiddleware.js';

const router = Router();

// GET /api/discounts/active - Public active discounts for popup modal and Offers page
router.get('/active', async (req, res, next) => {
  try {
    const now = new Date();
    const discounts = await prisma.discount.findMany({
      where: {
        isActive: true,
        startDate: { lte: now },
        endDate: { gte: now },
      },
      orderBy: { value: 'desc' },
    });

    res.json({
      success: true,
      data: discounts,
    });
  } catch (error) {
    next(error);
  }
});

// GET /api/discounts/offers-catalog - Products currently discounted
router.get('/offers-catalog', async (req, res, next) => {
  try {
    const now = new Date();
    const activeDiscounts = await prisma.discount.findMany({
      where: {
        isActive: true,
        startDate: { lte: now },
        endDate: { gte: now },
      },
    });

    const categoryIds = activeDiscounts
      .filter((d) => d.appliesTo === 'CATEGORY' && d.targetCategoryId)
      .map((d) => d.targetCategoryId);

    let specificProductIds = [];
    activeDiscounts
      .filter((d) => d.appliesTo === 'PRODUCT' && d.targetProductIds)
      .forEach((d) => {
        try {
          specificProductIds = specificProductIds.concat(JSON.parse(d.targetProductIds));
        } catch (e) {}
      });

    const hasAllDiscount = activeDiscounts.some((d) => d.appliesTo === 'ALL');

    const where = { isActive: true };
    if (!hasAllDiscount) {
      where.OR = [
        { categoryId: { in: categoryIds } },
        { id: { in: specificProductIds } },
      ];
    }

    const products = await prisma.product.findMany({
      where,
      include: { category: true, subcategory: true },
      take: 40,
    });

    const priorityOrder = { PRODUCT: 0, CATEGORY: 1, ALL: 2 };
    const sortedDiscounts = [...activeDiscounts].sort(
      (a, b) => (priorityOrder[a.appliesTo] ?? 9) - (priorityOrder[b.appliesTo] ?? 9)
    );

    const enriched = products.map((product) => {
      let images = [];
      try {
        images = typeof product.images === 'string' ? JSON.parse(product.images) : product.images;
      } catch (e) {
        images = [product.images];
      }

      let appliedDiscount = null;
      let finalPrice = product.price;

      if (!product.priceUponRequest) {
        for (const d of sortedDiscounts) {
          let matches = false;
          if (d.appliesTo === 'PRODUCT') {
            try {
              const ids = JSON.parse(d.targetProductIds || '[]');
              if (ids.includes(product.id)) matches = true;
            } catch (e) {}
          } else if (d.appliesTo === 'CATEGORY' && d.targetCategoryId === product.categoryId) {
            matches = true;
          } else if (d.appliesTo === 'ALL') {
            matches = true;
          }
          if (matches) {
            appliedDiscount = d;
            finalPrice =
              d.discountType === 'PERCENTAGE'
                ? Math.round(product.price * (1 - d.value / 100))
                : Math.max(0, Math.round(product.price - d.value));
            break;
          }
        }
      }

      return {
        ...product,
        images,
        finalPrice,
        hasDiscount: !!appliedDiscount,
        discountDetails: appliedDiscount
          ? {
              title: appliedDiscount.title,
              type: appliedDiscount.discountType,
              value: appliedDiscount.value,
            }
          : null,
      };
    });

    res.json({
      success: true,
      activeDiscounts,
      data: enriched,
    });
  } catch (error) {
    next(error);
  }
});

// GET /api/discounts - Seller list all discounts (including scheduled & expired)
router.get('/', requireSellerAuth, async (req, res, next) => {
  try {
    const discounts = await prisma.discount.findMany({
      orderBy: { createdAt: 'desc' },
    });
    res.json({ success: true, data: discounts });
  } catch (error) {
    next(error);
  }
});

// POST /api/discounts - Seller create discount
router.post('/', requireSellerAuth, async (req, res, next) => {
  try {
    const {
      title,
      discountType = 'PERCENTAGE',
      value,
      appliesTo = 'ALL',
      targetCategoryId,
      targetProductIds,
      startDate,
      endDate,
      bannerText,
      isActive = true,
    } = req.body;

    if (!title || !value || !startDate || !endDate) {
      return res.status(400).json({
        success: false,
        error: 'Title, value, start date, and end date are required.',
      });
    }

    if (appliesTo === 'PRODUCT') {
      const productIds = Array.isArray(targetProductIds)
        ? targetProductIds.filter((id) => typeof id === 'string' && id)
        : typeof targetProductIds === 'string' && targetProductIds
          ? [targetProductIds]
          : [];

      if (productIds.length === 0) {
        return res.status(400).json({
          success: false,
          error: 'Select at least one product for this discount.',
        });
      }

      const activeProducts = await prisma.product.findMany({
        where: { id: { in: productIds }, isActive: true },
        select: { id: true },
      });

      if (activeProducts.length !== productIds.length) {
        return res.status(400).json({
          success: false,
          error: 'One or more selected products are unavailable.',
        });
      }
    }

    const currencySetting = await prisma.siteSetting.findUnique({
      where: { key: 'currency_symbol' },
    });
    const currencySym = currencySetting?.value || 'Rs.';

    const discount = await prisma.discount.create({
      data: {
        title,
        discountType,
        value: parseFloat(value),
        appliesTo,
        targetCategoryId: appliesTo === 'CATEGORY' ? targetCategoryId : null,
        targetProductIds:
          appliesTo === 'PRODUCT'
            ? JSON.stringify(Array.isArray(targetProductIds) ? targetProductIds : [targetProductIds])
            : null,
        startDate: new Date(startDate),
        endDate: new Date(endDate),
        bannerText:
          bannerText ||
          `Special Offer: ${discountType === 'PERCENTAGE' ? `${value}%` : `${currencySym} ${value}`} Off!`,
        isActive: Boolean(isActive),
      },
    });

    res.status(201).json({ success: true, data: discount });
  } catch (error) {
    next(error);
  }
});

// PUT /api/discounts/:id - Seller update discount
router.put('/:id', requireSellerAuth, async (req, res, next) => {
  try {
    const { id } = req.params;
    const {
      title,
      discountType,
      value,
      appliesTo,
      targetCategoryId,
      targetProductIds,
      startDate,
      endDate,
      bannerText,
      isActive,
    } = req.body;

    const updated = await prisma.discount.update({
      where: { id },
      data: {
        ...(title && { title }),
        ...(discountType && { discountType }),
        ...(value !== undefined && { value: parseFloat(value) }),
        ...(appliesTo && { appliesTo }),
        ...(targetCategoryId !== undefined && { targetCategoryId }),
        ...(targetProductIds !== undefined && {
          targetProductIds: JSON.stringify(targetProductIds),
        }),
        ...(startDate && { startDate: new Date(startDate) }),
        ...(endDate && { endDate: new Date(endDate) }),
        ...(bannerText !== undefined && { bannerText }),
        ...(isActive !== undefined && { isActive: Boolean(isActive) }),
      },
    });

    res.json({ success: true, data: updated });
  } catch (error) {
    next(error);
  }
});

// POST /api/discounts/seller/item-discounts - Set or remove single-item discounts
router.post('/seller/item-discounts', requireSellerAuth, async (req, res, next) => {
  try {
    const rawUpdates = Array.isArray(req.body?.updates)
      ? req.body.updates
      : req.body?.productId
        ? [req.body]
        : [];

    if (rawUpdates.length === 0) {
      return res.status(400).json({
        success: false,
        error: 'Provide at least one item discount update.',
      });
    }

    const currencySetting = await prisma.siteSetting.findUnique({
      where: { key: 'currency_symbol' },
    });
    const currencySym = currencySetting?.value || 'Rs.';

    const results = [];
    for (const item of rawUpdates) {
      const { productId, discountType = 'PERCENTAGE', value, endDate } = item;
      if (!productId) continue;

      const product = await prisma.product.findUnique({ where: { id: productId } });
      if (!product) continue;

      const targetJson = JSON.stringify([productId]);

      // Remove previous single-item discounts for this exact product
      await prisma.discount.deleteMany({
        where: {
          appliesTo: 'PRODUCT',
          targetProductIds: targetJson,
        },
      });

      const numericValue = parseFloat(value);
      if (!Number.isFinite(numericValue) || numericValue <= 0 || product.priceUponRequest) {
        results.push({ productId, removed: true });
        continue;
      }

      const start = new Date();
      start.setHours(0, 0, 0, 0);
      const end = endDate ? new Date(endDate) : new Date(Date.now() + 30 * 24 * 60 * 60 * 1000);
      end.setHours(23, 59, 59, 999);

      const safeType = discountType === 'FIXED' ? 'FIXED' : 'PERCENTAGE';
      const label = safeType === 'PERCENTAGE' ? `${numericValue}%` : `${currencySym} ${numericValue}`;

      const created = await prisma.discount.create({
        data: {
          title: `${product.name} Discount`,
          discountType: safeType,
          value: numericValue,
          appliesTo: 'PRODUCT',
          targetCategoryId: null,
          targetProductIds: targetJson,
          startDate: start,
          endDate: end,
          bannerText: `${label} off ${product.name}`,
          isActive: true,
        },
      });
      results.push({ productId, discount: created });
    }

    res.json({
      success: true,
      message: `Saved discount settings for ${results.length} item(s).`,
      data: results,
    });
  } catch (error) {
    next(error);
  }
});

// DELETE /api/discounts/:id - Seller delete discount
router.delete('/:id', requireSellerAuth, async (req, res, next) => {
  try {
    const { id } = req.params;
    await prisma.discount.delete({ where: { id } });
    res.json({ success: true, message: 'Discount deleted successfully.' });
  } catch (error) {
    next(error);
  }
});

export default router;
