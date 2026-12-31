import { Router } from 'express';
import { randomUUID } from 'node:crypto';
import prisma from '../config/prisma.js';
import { requireSellerAuth } from '../middleware/authMiddleware.js';
import { upload } from '../middleware/uploadMiddleware.js';

const router = Router();

function isSkuConflict(error) {
  const target = error?.meta?.target;
  return (
    error?.code === 'P2002' &&
    (!target || (Array.isArray(target) ? target.includes('sku') : String(target).includes('sku')))
  );
}

function createSku(name) {
  const namePart = name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)+/g, '')
    .slice(0, 24)
    .replace(/-+$/g, '') || 'item';
  return `CF-${namePart}-${randomUUID().slice(0, 8)}`.toUpperCase();
}

// Helper to compute active discount for a product
async function attachDiscountsToProducts(products) {
  const now = new Date();
  const activeDiscounts = await prisma.discount.findMany({
    where: {
      isActive: true,
      startDate: { lte: now },
      endDate: { gte: now },
    },
  });
  const scopePriority = { PRODUCT: 0, CATEGORY: 1, ALL: 2 };
  activeDiscounts.sort(
    (a, b) => (scopePriority[a.appliesTo] ?? 3) - (scopePriority[b.appliesTo] ?? 3)
  );

  return products.map((product) => {
    let images = [];
    try {
      images = typeof product.images === 'string' ? JSON.parse(product.images) : product.images;
    } catch (e) {
      images = [product.images];
    }

    // Check discount applicability (skip discounts for price-upon-request items)
    let appliedDiscount = null;
    let finalPrice = product.price;

    if (!product.priceUponRequest) {
      for (const d of activeDiscounts) {
        let matches = false;
        if (d.appliesTo === 'ALL') matches = true;
        else if (d.appliesTo === 'CATEGORY' && d.targetCategoryId === product.categoryId) matches = true;
        else if (d.appliesTo === 'PRODUCT') {
          try {
            const ids = JSON.parse(d.targetProductIds || '[]');
            if (ids.includes(product.id)) matches = true;
          } catch (e) {}
        }

        if (matches) {
          appliedDiscount = d;
          if (d.discountType === 'PERCENTAGE') {
            finalPrice = Math.round(product.price * (1 - d.value / 100));
          } else {
            finalPrice = Math.max(0, Math.round(product.price - d.value));
          }
          break; // Take primary discount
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
}

// ==========================================
// PUBLIC ROUTES
// ==========================================

// GET /api/products - Catalog listing with full filtering & sorting
router.get('/', async (req, res, next) => {
  try {
    const {
      category,
      subcategory,
      search,
      minPrice,
      maxPrice,
      material,
      color,
      style,
      roomSize,
      sort = 'newest',
      page = 1,
      limit = 24,
    } = req.query;

    const where = { isActive: true };

    if (category) {
      where.category = { slug: category };
    }
    if (subcategory) {
      where.subcategory = { slug: subcategory };
    }
    if (search) {
      where.OR = [
        { name: { contains: search } },
        { description: { contains: search } },
        { material: { contains: search } },
        { color: { contains: search } },
      ];
    }
    if (minPrice || maxPrice) {
      where.price = {};
      if (minPrice) where.price.gte = parseFloat(minPrice);
      if (maxPrice) where.price.lte = parseFloat(maxPrice);
    }
    if (material) {
      where.material = { contains: material };
    }
    if (color) {
      where.color = { contains: color };
    }
    if (style) {
      where.style = { contains: style };
    }
    if (roomSize) {
      where.roomSize = { contains: roomSize };
    }

    // Sort order
    let orderBy = { createdAt: 'desc' };
    if (sort === 'price-asc') orderBy = { price: 'asc' };
    else if (sort === 'price-desc') orderBy = { price: 'desc' };
    else if (sort === 'popular') orderBy = { salesCount: 'desc' };
    else if (sort === 'name-asc') orderBy = { name: 'asc' };

    const pageNum = parseInt(page, 10);
    const limitNum = parseInt(limit, 10);
    const skip = (pageNum - 1) * limitNum;

    const [total, products] = await Promise.all([
      prisma.product.count({ where }),
      prisma.product.findMany({
        where,
        orderBy,
        skip,
        take: limitNum,
        include: {
          category: { select: { id: true, name: true, slug: true } },
          subcategory: { select: { id: true, name: true, slug: true } },
        },
      }),
    ]);

    const formattedProducts = await attachDiscountsToProducts(products);

    res.json({
      success: true,
      data: formattedProducts,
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

// GET /api/products/best-sellers
router.get('/best-sellers', async (req, res, next) => {
  try {
    const products = await prisma.product.findMany({
      where: { isActive: true },
      orderBy: { salesCount: 'desc' },
      take: 8,
      include: {
        category: true,
        subcategory: true,
      },
    });

    const formatted = await attachDiscountsToProducts(products);
    res.json({ success: true, data: formatted });
  } catch (error) {
    next(error);
  }
});

// GET /api/products/featured
router.get('/featured', async (req, res, next) => {
  try {
    const products = await prisma.product.findMany({
      where: { isActive: true, isFeatured: true },
      take: 8,
      include: {
        category: true,
        subcategory: true,
      },
    });

    const formatted = await attachDiscountsToProducts(products);
    res.json({ success: true, data: formatted });
  } catch (error) {
    next(error);
  }
});

// GET /api/products/:identifier (slug or ID)
router.get('/:identifier', async (req, res, next) => {
  try {
    const { identifier } = req.params;

    const product = await prisma.product.findFirst({
      where: {
        OR: [{ slug: identifier }, { id: identifier }],
      },
      include: {
        category: true,
        subcategory: true,
      },
    });

    if (!product) {
      return res.status(404).json({ success: false, error: 'Product not found' });
    }

    const [formatted] = await attachDiscountsToProducts([product]);

    // Similar items from same category
    const similar = await prisma.product.findMany({
      where: {
        categoryId: product.categoryId,
        id: { not: product.id },
        isActive: true,
      },
      take: 4,
      include: { category: true },
    });
    const formattedSimilar = await attachDiscountsToProducts(similar);

    res.json({
      success: true,
      data: {
        ...formatted,
        similarItems: formattedSimilar,
      },
    });
  } catch (error) {
    next(error);
  }
});

// ==========================================
// SELLER PROTECTED ROUTES
// ==========================================

// GET /api/products/seller/inventory - All items including costs & low stock
router.get('/seller/inventory', requireSellerAuth, async (req, res, next) => {
  try {
    const { search, category, lowStockOnly } = req.query;
    const where = {};

    if (search) {
      where.OR = [
        { name: { contains: search } },
        { sku: { contains: search } },
        { material: { contains: search } },
      ];
    }
    if (category) {
      where.categoryId = category;
    }
    if (lowStockOnly === 'true') {
      where.stockQuantity = { lte: 4 };
    }

    const products = await prisma.product.findMany({
      where,
      orderBy: { createdAt: 'desc' },
      include: {
        category: { select: { id: true, name: true } },
        subcategory: { select: { id: true, name: true } },
      },
    });

    const formatted = await attachDiscountsToProducts(products);
    res.json({ success: true, data: formatted });
  } catch (error) {
    next(error);
  }
});

// POST /api/products/seller/upload - Upload photo
router.post(
  '/seller/upload',
  requireSellerAuth,
  upload.single('image'),
  (req, res, next) => {
    try {
      if (!req.file) {
        return res.status(400).json({ success: false, error: 'No image file uploaded' });
      }
      const fileUrl = `/uploads/${req.file.filename}`;
      res.json({ success: true, url: fileUrl });
    } catch (error) {
      next(error);
    }
  }
);

// POST /api/products - Create product
router.post('/', requireSellerAuth, async (req, res, next) => {
  try {
    const {
      name,
      sku,
      description,
      price,
      priceUponRequest = false,
      costPrice,
      stockQuantity,
      lowStockThreshold = 3,
      dimensions,
      material,
      color,
      style = 'Modern',
      roomSize = 'Medium',
      images = [],
      categoryId,
      subcategoryId,
      isFeatured = false,
    } = req.body;

    const isUponRequest = Boolean(priceUponRequest);
    const parsedPrice = price !== undefined && price !== '' ? parseFloat(price) : 0;

    if (!name || !categoryId || (!isUponRequest && (!Number.isFinite(parsedPrice) || parsedPrice <= 0))) {
      return res.status(400).json({
        success: false,
        error: isUponRequest
          ? 'Name and category are required.'
          : 'Name, retail price, and category are required.',
      });
    }

    // Auto generate clean slug
    const baseSlug = name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)+/g, '');
    const slug = `${baseSlug}-${Date.now().toString().slice(-4)}`;

    const safePrice = Number.isFinite(parsedPrice) && parsedPrice >= 0 ? parsedPrice : 0;
    const parsedCost =
      costPrice !== undefined && costPrice !== '' ? parseFloat(costPrice) : safePrice * 0.6;
    const itemSku =
      typeof sku === 'string' && sku.trim() ? sku.trim().toUpperCase() : createSku(name);

    const newProduct = await prisma.product.create({
      data: {
        name,
        sku: itemSku,
        slug,
        description: description || name,
        price: safePrice,
        priceUponRequest: isUponRequest,
        costPrice: Number.isFinite(parsedCost) && parsedCost >= 0 ? parsedCost : 0,
        stockQuantity: parseInt(stockQuantity || 0, 10),
        lowStockThreshold: parseInt(lowStockThreshold || 3, 10),
        dimensions: dimensions || 'Custom Showroom Specifications',
        material: material || 'Solid Ceylon Teak Wood',
        color: color || 'Natural Teak Finish',
        style,
        roomSize,
        images: JSON.stringify(Array.isArray(images) ? images : [images]),
        categoryId,
        subcategoryId: subcategoryId || null,
        isFeatured: Boolean(isFeatured),
        isActive: true,
      },
    });

    res.status(201).json({ success: true, data: newProduct });
  } catch (error) {
    if (isSkuConflict(error)) {
      return res.status(409).json({ success: false, error: 'That item ID is already in use.' });
    }
    next(error);
  }
});

// PUT /api/products/:id - Update product
router.put('/:id', requireSellerAuth, async (req, res, next) => {
  try {
    const { id } = req.params;
    const {
      name,
      sku,
      description,
      price,
      priceUponRequest,
      costPrice,
      stockQuantity,
      lowStockThreshold,
      dimensions,
      material,
      color,
      style,
      roomSize,
      images,
      categoryId,
      subcategoryId,
      isFeatured,
      isActive,
    } = req.body;

    const updated = await prisma.product.update({
      where: { id },
      data: {
        ...(name && { name }),
        ...(sku !== undefined && {
          sku: typeof sku === 'string' && sku.trim() ? sku.trim().toUpperCase() : null,
        }),
        ...(description !== undefined && { description }),
        ...(price !== undefined && price !== '' && { price: parseFloat(price) }),
        ...(priceUponRequest !== undefined && { priceUponRequest: Boolean(priceUponRequest) }),
        ...(costPrice !== undefined && costPrice !== '' && { costPrice: parseFloat(costPrice) }),
        ...(stockQuantity !== undefined && { stockQuantity: parseInt(stockQuantity, 10) }),
        ...(lowStockThreshold !== undefined && {
          lowStockThreshold: parseInt(lowStockThreshold, 10),
        }),
        ...(dimensions && { dimensions }),
        ...(material && { material }),
        ...(color && { color }),
        ...(style && { style }),
        ...(roomSize && { roomSize }),
        ...(images && {
          images: JSON.stringify(Array.isArray(images) ? images : [images]),
        }),
        ...(categoryId && { categoryId }),
        ...(subcategoryId !== undefined && { subcategoryId }),
        ...(isFeatured !== undefined && { isFeatured: Boolean(isFeatured) }),
        ...(isActive !== undefined && { isActive: Boolean(isActive) }),
      },
    });

    res.json({ success: true, data: updated });
  } catch (error) {
    if (isSkuConflict(error)) {
      return res.status(409).json({ success: false, error: 'That item ID is already in use.' });
    }
    next(error);
  }
});

// PATCH /api/products/:id/stock - Quick inline stock adjustment
router.patch('/:id/stock', requireSellerAuth, async (req, res, next) => {
  try {
    const { id } = req.params;
    const { stockQuantity } = req.body;

    if (stockQuantity === undefined || stockQuantity < 0) {
      return res.status(400).json({ success: false, error: 'Valid stock quantity required' });
    }

    const updated = await prisma.product.update({
      where: { id },
      data: { stockQuantity: parseInt(stockQuantity, 10) },
    });

    res.json({
      success: true,
      message: 'Stock updated successfully',
      data: { id: updated.id, stockQuantity: updated.stockQuantity },
    });
  } catch (error) {
    next(error);
  }
});

// POST /api/products/seller/bulk-stock - Bulk stock adjustments
router.post('/seller/bulk-stock', requireSellerAuth, async (req, res, next) => {
  try {
    const { updates } = req.body; // array of { id, stockQuantity }

    if (!Array.isArray(updates)) {
      return res.status(400).json({ success: false, error: 'Invalid updates payload' });
    }

    const results = [];
    for (const item of updates) {
      const u = await prisma.product.update({
        where: { id: item.id },
        data: { stockQuantity: parseInt(item.stockQuantity, 10) },
      });
      results.push({ id: u.id, stockQuantity: u.stockQuantity });
    }

    res.json({ success: true, data: results });
  } catch (error) {
    next(error);
  }
});

// POST /api/products/seller/bulk-prices - Bulk retail & cost price updates
router.post('/seller/bulk-prices', requireSellerAuth, async (req, res, next) => {
  try {
    const { updates } = req.body; // array of { id, price, costPrice? }

    if (!Array.isArray(updates) || updates.length === 0) {
      return res.status(400).json({ success: false, error: 'At least one price update is required' });
    }

    const sanitized = [];
    for (const item of updates) {
      if (!item?.id) {
        return res.status(400).json({ success: false, error: 'Each update must include product id' });
      }
      const data = {};
      if (item.price !== undefined && item.price !== '') {
        const parsedPrice = parseFloat(item.price);
        if (!Number.isFinite(parsedPrice) || parsedPrice < 0) {
          return res.status(400).json({ success: false, error: 'Retail price must be a valid non-negative number' });
        }
        data.price = parsedPrice;
      }
      if (item.costPrice !== undefined && item.costPrice !== '') {
        const parsedCost = parseFloat(item.costPrice);
        if (!Number.isFinite(parsedCost) || parsedCost < 0) {
          return res.status(400).json({ success: false, error: 'Cost price must be a valid non-negative number' });
        }
        data.costPrice = parsedCost;
      }
      if (item.priceUponRequest !== undefined) {
        data.priceUponRequest = Boolean(item.priceUponRequest);
      }
      if (Object.keys(data).length === 0) {
        return res.status(400).json({ success: false, error: 'No valid price fields supplied for update' });
      }
      sanitized.push({ id: item.id, data });
    }

    const results = await prisma.$transaction(
      sanitized.map((entry) =>
        prisma.product.update({
          where: { id: entry.id },
          data: entry.data,
          select: { id: true, price: true, costPrice: true, priceUponRequest: true },
        })
      )
    );

    res.json({
      success: true,
      message: `Updated prices for ${results.length} item(s).`,
      data: results,
    });
  } catch (error) {
    next(error);
  }
});

// DELETE /api/products/:id - Delete product
router.delete('/:id', requireSellerAuth, async (req, res, next) => {
  try {
    const { id } = req.params;
    // Check if product is part of existing orders
    const orderItemsCount = await prisma.orderItem.count({ where: { productId: id } });
    if (orderItemsCount > 0) {
      // Soft deactivate to preserve accounting/order history integrity
      await prisma.product.update({
        where: { id },
        data: { isActive: false },
      });
      return res.json({
        success: true,
        message: 'Product archived (preserved in order history).',
      });
    }

    await prisma.product.delete({ where: { id } });
    res.json({ success: true, message: 'Product permanently deleted.' });
  } catch (error) {
    next(error);
  }
});

export default router;
