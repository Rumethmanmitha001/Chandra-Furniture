import { Router } from 'express';
import prisma from '../config/prisma.js';
import { requireSellerAuth } from '../middleware/authMiddleware.js';
import { sendEnquiryNotificationToSeller } from '../services/notificationService.js';

const router = Router();

// POST /api/enquiries - Public customer contact form submission
router.post('/', async (req, res, next) => {
  try {
    const { name, email, phone, subject, message, productId } = req.body;

    if (!name || !phone || !message) {
      return res.status(400).json({
        success: false,
        error: 'Name, phone number, and message are required.',
      });
    }

    let product = null;
    if (productId) {
      product = await prisma.product.findUnique({ where: { id: productId } });
    }

    const enquiry = await prisma.customerEnquiry.create({
      data: {
        name,
        email: email || '',
        phone,
        subject: subject || (product ? `Enquiry regarding ${product.name}` : 'General Showroom Enquiry'),
        message,
        productId: productId || null,
        status: 'NEW',
      },
    });

    // Send notification to seller
    sendEnquiryNotificationToSeller(enquiry, product).catch(console.error);

    res.status(201).json({
      success: true,
      message: 'Thank you! Your enquiry has been received. Our showroom team will contact you shortly.',
      data: enquiry,
    });
  } catch (error) {
    next(error);
  }
});

// GET /api/enquiries - Seller list enquiries
router.get('/', requireSellerAuth, async (req, res, next) => {
  try {
    const { status } = req.query;
    const where = status ? { status } : {};

    const enquiries = await prisma.customerEnquiry.findMany({
      where,
      orderBy: { createdAt: 'desc' },
      include: {
        product: { select: { id: true, name: true, slug: true, price: true } },
      },
    });

    res.json({ success: true, data: enquiries });
  } catch (error) {
    next(error);
  }
});

// PATCH /api/enquiries/:id/status - Seller update status
router.patch('/:id/status', requireSellerAuth, async (req, res, next) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    const updated = await prisma.customerEnquiry.update({
      where: { id },
      data: { status },
    });

    res.json({ success: true, data: updated });
  } catch (error) {
    next(error);
  }
});

export default router;
