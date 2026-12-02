import crypto from 'crypto';
import bcrypt from 'bcryptjs';
import prisma from '../config/prisma.js';
import { APP_CONFIG } from '../config/constants.js';
import { sendOtpNotification } from './notificationService.js';

/**
 * Normalize an email or Sri Lankan / international phone number into canonical form.
 * Examples: "0766851230" or "+94 76 685 1230" -> "+94766851230".
 */
function normalizeIdentifier(raw) {
  const trimmed = raw.trim();
  if (trimmed.includes('@')) {
    return trimmed.toLowerCase();
  }
  const hasPlus = trimmed.startsWith('+');
  const digits = trimmed.replace(/\D/g, '');
  if (/^0\d{9}$/.test(digits)) {
    return `+94${digits.slice(1)}`;
  }
  if (/^94\d{9}$/.test(digits)) {
    return `+${digits}`;
  }
  return hasPlus ? `+${digits}` : digits;
}

export async function generateAndSendOtp(identifier, ipAddress, userAgent) {
  const normalizedIdentifier = normalizeIdentifier(identifier);

  // 1. Verify whitelisted seller
  const whitelistedEmail = (process.env.SELLER_WHITELISTED_EMAIL || 'seller@chandrafurniture.com').toLowerCase();
  const whitelistedPhone = normalizeIdentifier(process.env.SELLER_WHITELISTED_PHONE || '+94766851230');

  const isEmailMatch = normalizedIdentifier === whitelistedEmail;
  const isPhoneMatch = normalizedIdentifier === whitelistedPhone;

  if (!isEmailMatch && !isPhoneMatch) {
    // Log unauthorized attempt
    await prisma.loginLog.create({
      data: {
        identifier: normalizedIdentifier,
        ipAddress,
        userAgent,
        status: 'FAILED',
        reason: 'Identifier not in authorized seller whitelist',
      },
    });

    return {
      success: false,
      message: 'Access restricted. This portal is strictly for authorized Chandra Furniture sellers.',
    };
  }

  // 2. Find user in database
  let user = await prisma.user.findFirst({
    where: {
      OR: [{ email: normalizedIdentifier }, { phone: normalizedIdentifier }],
    },
  });

  if (!user) {
    // Ensure seller user exists
    user = await prisma.user.create({
      data: {
        email: whitelistedEmail,
        phone: whitelistedPhone,
        name: 'Chandra Perera (Seller)',
        role: 'SELLER',
      },
    });
  }

  // 3. Invalidate previous active OTPs for this identifier
  await prisma.otpRecord.updateMany({
    where: {
      identifier: normalizedIdentifier,
      isUsed: false,
    },
    data: {
      isUsed: true,
    },
  });

  // 4. Generate cryptographically secure 6-digit OTP
  const rawOtp = crypto.randomInt(100000, 999999).toString();
  const hashedOtp = await bcrypt.hash(rawOtp, 10);
  const expiresAt = new Date(Date.now() + APP_CONFIG.OTP_EXPIRY_MINUTES * 60 * 1000);

  // 5. Store hashed OTP in database
  await prisma.otpRecord.create({
    data: {
      identifier: normalizedIdentifier,
      hashedOtp,
      expiresAt,
      attempts: 0,
      isUsed: false,
    },
  });

  // 6. Deliver OTP via Notification Service (Email / SMS / Console for local development)
  const delivery = await sendOtpNotification(normalizedIdentifier, rawOtp);

  console.log(`\n==================================================`);
  console.log(`🔐 [SELLER OTP AUTH]`);
  console.log(`Target: ${normalizedIdentifier}`);
  console.log(`OTP Code: ${rawOtp} (Valid for ${APP_CONFIG.OTP_EXPIRY_MINUTES} mins)`);
  console.log(`==================================================\n`);

  const deliveryNote = delivery.delivered
    ? `A 6-digit one-time code has been sent via ${delivery.channel} to ${normalizedIdentifier}.`
    : `Development OTP generated for ${normalizedIdentifier} (configure SMS/SMTP keys in server/.env for live delivery).`;

  return {
    success: true,
    message: `${deliveryNote} Expires in ${APP_CONFIG.OTP_EXPIRY_MINUTES} minutes.`,
    deliveryChannel: delivery.channel,
    deliveredLive: delivery.delivered,
    // In dev mode, return preview OTP when live delivery is not configured (or for local testing)
    ...(process.env.NODE_ENV === 'development' && { devOtp: rawOtp }),
  };
}

export async function verifyOtp(identifier, inputOtp, ipAddress, userAgent) {
  const normalizedIdentifier = normalizeIdentifier(identifier);

  // Find latest active OTP record
  const otpRecord = await prisma.otpRecord.findFirst({
    where: {
      identifier: normalizedIdentifier,
      isUsed: false,
      expiresAt: {
        gt: new Date(),
      },
    },
    orderBy: {
      createdAt: 'desc',
    },
  });

  if (!otpRecord) {
    await prisma.loginLog.create({
      data: {
        identifier: normalizedIdentifier,
        ipAddress,
        userAgent,
        status: 'FAILED',
        reason: 'No active or non-expired OTP found',
      },
    });

    return {
      success: false,
      message: 'Invalid or expired OTP. Please request a new code.',
    };
  }

  // Check attempt lockout
  if (otpRecord.attempts >= APP_CONFIG.OTP_MAX_ATTEMPTS) {
    await prisma.otpRecord.update({
      where: { id: otpRecord.id },
      data: { isUsed: true },
    });

    await prisma.loginLog.create({
      data: {
        identifier: normalizedIdentifier,
        ipAddress,
        userAgent,
        status: 'LOCKED_OUT',
        reason: `Exceeded maximum ${APP_CONFIG.OTP_MAX_ATTEMPTS} attempts`,
      },
    });

    return {
      success: false,
      message: 'Maximum attempts exceeded. This OTP has been invalidated for security. Please request a new one.',
    };
  }

  // Verify bcrypt hash
  const isValid = await bcrypt.compare(inputOtp.toString().trim(), otpRecord.hashedOtp);

  if (!isValid) {
    // Increment attempts count
    const updated = await prisma.otpRecord.update({
      where: { id: otpRecord.id },
      data: { attempts: { increment: 1 } },
    });

    const attemptsRemaining = APP_CONFIG.OTP_MAX_ATTEMPTS - updated.attempts;

    await prisma.loginLog.create({
      data: {
        identifier: normalizedIdentifier,
        ipAddress,
        userAgent,
        status: 'FAILED',
        reason: `Incorrect OTP. ${attemptsRemaining} attempts left`,
      },
    });

    return {
      success: false,
      message: `Incorrect code. ${attemptsRemaining} attempt(s) remaining before lockout.`,
    };
  }

  // Mark OTP as used (single-use)
  await prisma.otpRecord.update({
    where: { id: otpRecord.id },
    data: { isUsed: true },
  });

  // Find seller user
  const user = await prisma.user.findFirst({
    where: {
      OR: [{ email: normalizedIdentifier }, { phone: normalizedIdentifier }],
    },
  });

  // Log successful login
  await prisma.loginLog.create({
    data: {
      userId: user?.id,
      identifier: normalizedIdentifier,
      ipAddress,
      userAgent,
      status: 'SUCCESS',
      reason: 'OTP verified successfully',
    },
  });

  return {
    success: true,
    user,
  };
}
