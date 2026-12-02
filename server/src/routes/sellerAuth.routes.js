import { Router } from 'express';
import jwt from 'jsonwebtoken';
import { generateAndSendOtp, verifyOtp } from '../services/otpService.js';
import { otpRequestLimiter, otpVerifyLimiter } from '../middleware/rateLimiter.js';
import { requireSellerAuth } from '../middleware/authMiddleware.js';
import { APP_CONFIG } from '../config/constants.js';
import prisma from '../config/prisma.js';

const router = Router();

// POST /api/seller/auth/request-otp
router.post('/request-otp', otpRequestLimiter, async (req, res, next) => {
  try {
    const { identifier } = req.body;

    if (!identifier || typeof identifier !== 'string') {
      return res.status(400).json({
        success: false,
        error: 'Please enter your authorized email or registered phone number.',
      });
    }

    const ipAddress = req.ip || req.connection.remoteAddress;
    const userAgent = req.headers['user-agent'] || 'Unknown';

    const result = await generateAndSendOtp(identifier, ipAddress, userAgent);

    if (!result.success) {
      return res.status(403).json(result);
    }

    res.json(result);
  } catch (error) {
    next(error);
  }
});

// POST /api/seller/auth/verify-otp
router.post('/verify-otp', otpVerifyLimiter, async (req, res, next) => {
  try {
    const { identifier, otp } = req.body;

    if (!identifier || !otp) {
      return res.status(400).json({
        success: false,
        error: 'Identifier and 6-digit OTP code are required.',
      });
    }

    const ipAddress = req.ip || req.connection.remoteAddress;
    const userAgent = req.headers['user-agent'] || 'Unknown';

    const verification = await verifyOtp(identifier, otp, ipAddress, userAgent);

    if (!verification.success) {
      return res.status(400).json(verification);
    }

    // Generate JWT Token
    const token = jwt.sign(
      {
        userId: verification.user.id,
        email: verification.user.email,
        role: verification.user.role,
      },
      process.env.JWT_SECRET || 'chandra_furniture_secure_jwt_secret_key_8923482348_2026',
      { expiresIn: `${APP_CONFIG.JWT_EXPIRES_DAYS}d` }
    );

    // Set secure httpOnly cookie
    const isProduction = process.env.NODE_ENV === 'production';
    res.cookie(APP_CONFIG.COOKIE_NAME, token, {
      httpOnly: true,
      secure: isProduction,
      sameSite: isProduction ? 'strict' : 'lax',
      maxAge: APP_CONFIG.JWT_EXPIRES_DAYS * 24 * 60 * 60 * 1000,
      path: '/',
    });

    res.json({
      success: true,
      message: 'Authentication successful. Welcome to Chandra Furniture Seller Portal.',
      token, // Also return token in body for client-side bearer storage option
      user: {
        id: verification.user.id,
        name: verification.user.name,
        email: verification.user.email,
        phone: verification.user.phone,
        role: verification.user.role,
      },
    });
  } catch (error) {
    next(error);
  }
});

// GET /api/seller/auth/me - Verify session
router.get('/me', requireSellerAuth, async (req, res) => {
  res.json({
    success: true,
    user: req.seller,
  });
});

// POST /api/seller/auth/logout
router.post('/logout', (req, res) => {
  res.clearCookie(APP_CONFIG.COOKIE_NAME, {
    httpOnly: true,
    path: '/',
  });
  res.json({ success: true, message: 'Logged out successfully.' });
});

// GET /api/seller/auth/login-logs - Audit trail of login attempts
router.get('/login-logs', requireSellerAuth, async (req, res, next) => {
  try {
    const logs = await prisma.loginLog.findMany({
      orderBy: { createdAt: 'desc' },
      take: 50,
      include: {
        user: { select: { name: true, email: true } },
      },
    });
    res.json({ success: true, data: logs });
  } catch (error) {
    next(error);
  }
});

export default router;
