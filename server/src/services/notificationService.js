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

export async function sendOtpNotification(identifier, otp) {
  const isEmail = identifier.includes('@');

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
    } catch (err) {
      console.warn(`⚠️ Failed to send OTP email via SMTP, logged to terminal:`, err.message);
    }
  } else {
    // If running in development or without SMTP, output clearly to terminal
    console.log(`ℹ️ [Development OTP Broadcast] Code for ${identifier}: ${otp}`);
  }
}

export async function sendEnquiryNotificationToSeller(enquiry, product) {
  console.log(`\n🛎️ [NEW CUSTOMER ENQUIRY]`);
  console.log(`From: ${enquiry.name} (${enquiry.phone} / ${enquiry.email})`);
  console.log(`Subject: ${enquiry.subject || 'Product Enquiry'}`);
  if (product) {
    console.log(`Product: ${product.name} (SKU: ${product.slug}, $${product.price})`);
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
