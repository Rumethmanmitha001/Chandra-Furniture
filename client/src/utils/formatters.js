/**
 * Format a numeric price or amount using the configured currency symbol.
 * Adds a space after multi-character symbols like "Rs." for readability.
 */
export function formatCurrency(amount, symbol = 'Rs.') {
  const safeSymbol = symbol || 'Rs.';
  const numeric = Number(amount ?? 0);
  const formatted = Number.isFinite(numeric) ? numeric.toLocaleString() : '0';
  const separator = safeSymbol.length > 1 && !safeSymbol.endsWith(' ') ? ' ' : '';
  return `${safeSymbol}${separator}${formatted}`;
}

/**
 * Format a percentage or fixed-amount discount label (e.g., "15% OFF" or "Rs. 500 OFF").
 */
export function formatDiscountLabel(value, discountType, symbol = 'Rs.') {
  if (discountType === 'PERCENTAGE') {
    return `${value}% OFF`;
  }
  return `${formatCurrency(value, symbol)} OFF`;
}

/**
 * Build a WhatsApp wa.me link from a configured phone number and plain-text message.
 */
export function buildWhatsAppUrl(whatsappNumber, message = '') {
  const digits = (whatsappNumber || '+94766851230').replace(/[^0-9]/g, '');
  return `https://wa.me/${digits}?text=${encodeURIComponent(message)}`;
}

