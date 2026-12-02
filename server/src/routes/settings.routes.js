import { Router } from 'express';
import prisma from '../config/prisma.js';
import { requireSellerAuth } from '../middleware/authMiddleware.js';

const router = Router();

// GET /api/settings - Public site settings (contact info, address, WhatsApp, coordinates)
router.get('/', async (req, res, next) => {
  try {
    const settings = await prisma.siteSetting.findMany();
    const settingsMap = {};
    settings.forEach((s) => {
      settingsMap[s.key] = s.value;
    });

    res.json({
      success: true,
      data: settingsMap,
    });
  } catch (error) {
    next(error);
  }
});

// PUT /api/settings - Seller update settings
router.put('/', requireSellerAuth, async (req, res, next) => {
  try {
    const updates = req.body; // { key: value, ... }

    for (const [key, value] of Object.entries(updates)) {
      await prisma.siteSetting.upsert({
        where: { key },
        update: { value: String(value) },
        create: { key, value: String(value) },
      });
    }

    const allSettings = await prisma.siteSetting.findMany();
    const settingsMap = {};
    allSettings.forEach((s) => {
      settingsMap[s.key] = s.value;
    });

    res.json({
      success: true,
      message: 'Settings updated successfully.',
      data: settingsMap,
    });
  } catch (error) {
    next(error);
  }
});

export default router;
