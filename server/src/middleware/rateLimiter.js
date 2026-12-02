import rateLimit from 'express-rate-limit';

// Rate limiter for requesting OTP: max 5 requests per 15 minutes per IP
export const otpRequestLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 5,
  message: {
    success: false,
    error: 'Too many OTP requests from this address. Please try again after 15 minutes.',
  },
  standardHeaders: true,
  legacyHeaders: false,
});

// Rate limiter for verifying OTP: max 10 verification attempts per 15 minutes
export const otpVerifyLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 10,
  message: {
    success: false,
    error: 'Too many verification attempts. Please request a new OTP.',
  },
  standardHeaders: true,
  legacyHeaders: false,
});

// General API rate limiter: 300 requests per 10 minutes
export const apiGeneralLimiter = rateLimit({
  windowMs: 10 * 60 * 1000,
  max: 300,
  message: {
    success: false,
    error: 'Too many requests. Please slow down.',
  },
  standardHeaders: true,
  legacyHeaders: false,
});
