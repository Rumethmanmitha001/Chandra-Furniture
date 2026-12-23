import { Router } from 'express';
import { getBedroomSetAdvice } from '../services/aiService.js';
import prisma from '../config/prisma.js';

const router = Router();

// POST /api/ai/bedroom-advisor - Chat & suggestions from live catalog
router.post('/bedroom-advisor', async (req, res, next) => {
  try {
    const {
      budget = 150000,
      roomSize = 'Medium',
      style = 'Modern',
      colorPreference = 'Warm Earthy',
      selectedItemIds = [],
      customerMessage,
    } = req.body;

    const advice = await getBedroomSetAdvice({
      budget: parseFloat(budget),
      roomSize,
      style,
      colorPreference,
      selectedItemIds,
      customerMessage,
    });

    res.json(advice);
  } catch (error) {
    next(error);
  }
});

// GET /api/ai/bedroom-catalog - Live in-stock items formatted for the drag-and-drop builder
router.get('/bedroom-catalog', async (req, res, next) => {
  try {
    const { style, roomSize } = req.query;

    const where = {
      isActive: true,
      stockQuantity: { gt: 0 },
      category: {
        slug: {
          in: ['beds', 'wardrobes-storage', 'tables', 'decor-mattresses', 'chairs'],
        },
      },
    };

    if (style && style !== 'All') {
      where.style = style;
    }

    const items = await prisma.product.findMany({
      where,
      orderBy: { salesCount: 'desc' },
      include: {
        category: { select: { id: true, name: true, slug: true } },
        subcategory: { select: { id: true, name: true, slug: true } },
      },
    });

    const parsedItems = items.map((p) => {
      let images = [];
      try {
        images = typeof p.images === 'string' ? JSON.parse(p.images) : p.images;
      } catch (e) {
        images = [p.images];
      }
      return {
        ...p,
        images,
      };
    });

    res.json({
      success: true,
      data: parsedItems,
    });
  } catch (error) {
    next(error);
  }
});

export default router;
