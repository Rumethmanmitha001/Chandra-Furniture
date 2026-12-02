import { Router } from 'express';
import prisma from '../config/prisma.js';

const router = Router();

// POST /api/saved-sets - Save Bedroom Set
router.post('/', async (req, res, next) => {
  try {
    const {
      setName,
      customerName,
      customerPhone,
      budget,
      roomSize,
      style,
      colorPreference,
      selectedItems, // array of product items
      totalPrice,
      discountAmount = 0,
      quoteRequested = false,
    } = req.body;

    if (!setName || !selectedItems || selectedItems.length === 0) {
      return res.status(400).json({
        success: false,
        error: 'Set name and at least one item are required.',
      });
    }

    const savedSet = await prisma.savedBedroomSet.create({
      data: {
        setName,
        customerName: customerName || null,
        customerPhone: customerPhone || null,
        budget: parseFloat(budget || 0),
        roomSize: roomSize || 'Medium',
        style: style || 'Modern',
        colorPreference: colorPreference || 'Warm Neutral',
        selectedItems: JSON.stringify(selectedItems),
        totalPrice: parseFloat(totalPrice || 0),
        discountAmount: parseFloat(discountAmount || 0),
        quoteRequested: Boolean(quoteRequested),
      },
    });

    res.status(201).json({
      success: true,
      data: savedSet,
      shareableUrl: `/bedroom-builder?setId=${savedSet.id}`,
    });
  } catch (error) {
    next(error);
  }
});

// GET /api/saved-sets/:id - Fetch a saved set by ID
router.get('/:id', async (req, res, next) => {
  try {
    const savedSet = await prisma.savedBedroomSet.findUnique({
      where: { id: req.params.id },
    });

    if (!savedSet) {
      return res.status(404).json({ success: false, error: 'Saved bedroom set not found.' });
    }

    res.json({
      success: true,
      data: {
        ...savedSet,
        selectedItems: JSON.parse(savedSet.selectedItems),
      },
    });
  } catch (error) {
    next(error);
  }
});

export default router;
