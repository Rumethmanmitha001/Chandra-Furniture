import jwt from 'jsonwebtoken';
import prisma from '../config/prisma.js';
import { APP_CONFIG } from '../config/constants.js';

export async function requireSellerAuth(req, res, next) {
  try {
    // 1. Get token from httpOnly cookie or Authorization header
    const token =
      req.cookies?.[APP_CONFIG.COOKIE_NAME] ||
      (req.headers.authorization?.startsWith('Bearer ')
        ? req.headers.authorization.split(' ')[1]
        : null);

    if (!token) {
      return res.status(401).json({
        success: false,
        error: 'Unauthorized: Seller session required. Please log in.',
      });
    }

    // 2. Verify JWT
    const decoded = jwt.verify(
      token,
      process.env.JWT_SECRET || 'chandra_furniture_secure_jwt_secret_key_8923482348_2026'
    );

    // 3. Check seller in database
    const user = await prisma.user.findUnique({
      where: { id: decoded.userId },
      select: { id: true, email: true, phone: true, name: true, role: true },
    });

    if (!user || (user.role !== 'SELLER' && user.role !== 'ADMIN')) {
      return res.status(403).json({
        success: false,
        error: 'Forbidden: Insufficient privileges for Seller Portal.',
      });
    }

    req.seller = user;
    next();
  } catch (error) {
    if (error.name === 'TokenExpiredError') {
      return res.status(401).json({
        success: false,
        error: 'Session expired. Please log in again.',
      });
    }
    return res.status(401).json({
      success: false,
      error: 'Invalid or corrupted session token.',
    });
  }
}
