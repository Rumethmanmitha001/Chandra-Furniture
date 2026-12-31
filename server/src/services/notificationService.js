import nodemailer from 'nodemailer';

let transporter = null;

// Initialize mailer if SMTP settings are present
if (process.env.SMTP_HOST && process.env.SMTP_USER) {
  transporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: parseInt(process.env.SMTP_PORT || '587', 10),
    secure: process.env.SMTP_PORT === '465',
    auth: {
      user: process.env.SMTP_USER,
      pass: process.env.SMTP_PASS,
    },
  });
}

/**
 * Send OTP via SMTP Email, Twilio SMS, or Notify.lk SMS when configured.
 * Falls back to console logging in local development when no gateway is configured.
 */
export async function sendOtpNotification(identifier, otp) {
  const isEmail = identifier.includes('@');
  const messageText = `Your Chandra Furniture Seller Admin verification code is ${otp}. Valid for 5 minutes.`;

  if (isEmail && transporter) {
    try {
      await transporter.sendMail({
        from: '"Chandra Furniture Security" <security@chandrafurniture.com>',
        to: identifier,
        subject: `Your Chandra Furniture Seller Access Code: ${otp}`,
        html: `
          <div style="font-family: Arial, sans-serif; max-width: 500px; margin: 0 auto; border: 1px solid #E5E7EB; border-radius: 8px; padding: 24px; background: #FAF8F5;">
            <h2 style="color: #2C2825; margin-top: 0;">Chandra Furniture Showroom</h2>
            <p style="color: #4B5563; font-size: 15px;">Your single-use seller portal verification code is:</p>
            <div style="background: #2C2825; color: #FFFFFF; font-size: 32px; font-weight: bold; letter-spacing: 6px; text-align: center; padding: 16px; border-radius: 6px; margin: 20px 0;">
              ${otp}
            </div>
            <p style="color: #6B7280; font-size: 13px;">This code is valid for <strong>5 minutes</strong> and can only be used once. If you did not initiate this login, please contact security immediately.</p>
          </div>
        `,
      });
      console.log(`✉️ OTP email successfully sent to ${identifier}`);
      return { channel: 'email', delivered: true };
    } catch (err) {
      console.warn(`⚠️ Failed to send OTP email via SMTP, logged to terminal:`, err.message);
      return { channel: 'dev-console', delivered: false };
    }
  }

  // Phone SMS via Twilio REST API
  if (!isEmail && process.env.TWILIO_ACCOUNT_SID && process.env.TWILIO_AUTH_TOKEN && process.env.TWILIO_PHONE_NUMBER) {
    try {
      const sid = process.env.TWILIO_ACCOUNT_SID;
      const auth = Buffer.from(`${sid}:${process.env.TWILIO_AUTH_TOKEN}`).toString('base64');
      const body = new URLSearchParams({
        To: identifier,
        From: process.env.TWILIO_PHONE_NUMBER,
        Body: messageText,
      });
      const res = await fetch(`https://api.twilio.com/2010-04-01/Accounts/${sid}/Messages.json`, {
        method: 'POST',
        headers: {
          Authorization: `Basic ${auth}`,
          'Content-Type': 'application/x-www-form-urlencoded',
        },
        body,
      });
      if (!res.ok) {
        const errText = await res.text();
        throw new Error(`Twilio ${res.status}: ${errText}`);
      }
      console.log(`📱 OTP SMS successfully sent via Twilio to ${identifier}`);
      return { channel: 'sms-twilio', delivered: true };
    } catch (err) {
      console.warn(`⚠️ Failed to send OTP SMS via Twilio:`, err.message);
      return { channel: 'dev-console', delivered: false };
    }
  }

  // Phone SMS via Notify.lk (Sri Lanka SMS gateway)
  if (!isEmail && process.env.NOTIFY_LK_USER_ID && process.env.NOTIFY_LK_API_KEY) {
    try {
      const toDigits = identifier.replace(/\D/g, '');
      const params = new URLSearchParams({
        user_id: process.env.NOTIFY_LK_USER_ID,
        api_key: process.env.NOTIFY_LK_API_KEY,
        sender_id: process.env.NOTIFY_LK_SENDER_ID || 'NotifyDEMO',
        to: toDigits,
        message: messageText,
      });
      const res = await fetch(`https://app.notify.lk/api/v1/send?${params.toString()}`, {
        method: 'POST',
      });
      if (!res.ok) {
        const errText = await res.text();
        throw new Error(`Notify.lk ${res.status}: ${errText}`);
      }
      console.log(`📱 OTP SMS successfully sent via Notify.lk to ${identifier}`);
      return { channel: 'sms-notifylk', delivered: true };
    } catch (err) {
      console.warn(`⚠️ Failed to send OTP SMS via Notify.lk:`, err.message);
      return { channel: 'dev-console', delivered: false };
    }
  }

  console.log(`ℹ️ [Development OTP Broadcast] Code for ${identifier}: ${otp}`);
  return { channel: 'dev-console', delivered: false };
}

export async function sendEnquiryNotificationToSeller(enquiry, product) {
  console.log(`\n🛎️ [NEW CUSTOMER ENQUIRY]`);
  console.log(`From: ${enquiry.name} (${enquiry.phone} / ${enquiry.email})`);
  console.log(`Subject: ${enquiry.subject || 'Product Enquiry'}`);
  if (product) {
    console.log(`Product: ${product.name} (SKU: ${product.sku || product.slug}, $${product.price})`);
  }
  console.log(`Message: "${enquiry.message}"`);
  console.log(`---------------------------------------------------\n`);

  if (transporter && process.env.NOTIFICATION_EMAIL) {
    try {
      await transporter.sendMail({
        from: '"Chandra Web Enquiry" <no-reply@chandrafurniture.com>',
        to: process.env.NOTIFICATION_EMAIL,
        subject: `New Showroom Enquiry from ${enquiry.name}`,
        text: `Customer ${enquiry.name} (${enquiry.phone}, ${enquiry.email}) sent an enquiry: ${enquiry.message}`,
      });
    } catch (err) {
      console.warn('⚠️ Could not send enquiry email:', err.message);
    }
  }
}
