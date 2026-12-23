import React from 'react';
import { Link } from 'react-router-dom';
import { Heart, MessageCircle, Sparkles, ArrowRight } from 'lucide-react';
import { useWishlist } from '../../context/WishlistContext';
import { useSettings } from '../../context/SettingsContext';
import { buildWhatsAppUrl, formatCurrency, formatDiscountLabel } from '../../utils/formatters';

export default function ProductCard({ product }) {
  const { isInWishlist, toggleWishlist } = useWishlist();
  const { settings } = useSettings();

  const isFavorited = isInWishlist(product.id);

  // Get first image
  let mainImage = 'https://images.unsplash.com/photo-1555041469-a586c61ea9bc?auto=format&fit=crop&w=800&q=80';
  if (Array.isArray(product.images) && product.images.length > 0) {
    mainImage = product.images[0];
  } else if (typeof product.images === 'string') {
    try {
      const parsed = JSON.parse(product.images);
      if (Array.isArray(parsed) && parsed.length > 0) mainImage = parsed[0];
    } catch (e) {
      if (product.images.startsWith('http')) mainImage = product.images;
    }
  }

  // WhatsApp Pre-filled link
  const productUrl = `${window.location.origin}/product/${product.slug || product.id}`;
  const whatsappLink = buildWhatsAppUrl(
    settings.whatsapp_number,
    product.priceUponRequest
      ? `Hello Chandra Furniture! Could you please share the price and availability for: "${product.name}"? (${productUrl})`
      : `Hello Chandra Furniture! I would like to enquire about availability, customization, and pricing for: "${product.name}" (${productUrl})`
  );

  // Stock badge determination
  const isOutOfStock = product.stockQuantity === 0;
  const isLowStock = product.stockQuantity > 0 && product.stockQuantity <= (product.lowStockThreshold || 3);

  return (
    <div className="group relative rounded-2xl bg-white border border-wood-200/50 overflow-hidden shadow-soft hover:shadow-hover transition-all duration-300 flex flex-col justify-between">
      {/* Product Image Container */}
      <div className="relative aspect-[4/3] w-full overflow-hidden bg-cream-100">
        <Link to={`/product/${product.slug || product.id}`}>
          <img
            src={mainImage}
            alt={product.name}
            loading="lazy"
            className="w-full h-full object-cover object-center group-hover:scale-106 transition-transform duration-500 ease-out"
          />
        </Link>

        {/* Wishlist Button */}
        <button
          onClick={() => toggleWishlist(product)}
          aria-label={isFavorited ? 'Remove from wishlist' : 'Save to wishlist'}
          className={`absolute top-3 right-3 z-10 w-9 h-9 rounded-full flex items-center justify-center transition-all duration-200 backdrop-blur-md ${
            isFavorited
              ? 'bg-terracotta-500 text-white shadow-md'
              : 'bg-white/80 text-charcoal-700 hover:bg-white hover:text-terracotta-500 shadow-sm'
          }`}
        >
          <Heart className={`w-4 h-4 ${isFavorited ? 'fill-current' : ''}`} />
        </button>

        {/* Badges Overlay */}
        <div className="absolute top-3 left-3 flex flex-col gap-1.5 pointer-events-none">
          {product.hasDiscount && product.discountDetails && (
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-[10px] font-bold uppercase tracking-wider bg-terracotta-500 text-white shadow-sm">
              <Sparkles className="w-3 h-3" />
              {formatDiscountLabel(product.discountDetails.value, product.discountDetails.type, settings.currency_symbol)}
            </span>
          )}

          {isOutOfStock ? (
            <span className="px-2.5 py-0.5 rounded-md text-[10px] font-semibold uppercase tracking-wider bg-charcoal-900/80 text-white backdrop-blur-sm">
              Out of Stock
            </span>
          ) : isLowStock ? (
            <span className="px-2.5 py-0.5 rounded-md text-[10px] font-semibold uppercase tracking-wider bg-amber-600 text-white shadow-sm">
              Only {product.stockQuantity} left
            </span>
          ) : (
            <span className="px-2.5 py-0.5 rounded-md text-[10px] font-semibold uppercase tracking-wider bg-emerald-600/90 text-white shadow-sm">
              In Stock
            </span>
          )}
        </div>
      </div>

      {/* Product Details */}
      <div className="p-5 flex-1 flex flex-col justify-between">
        <div>
          {/* Category & Style */}
          <div className="flex items-center justify-between text-xs text-wood-600 font-medium mb-1.5">
            <span>{product.category?.name || 'Showroom Piece'}</span>
            <span className="text-[11px] text-charcoal-700/60 font-light">{product.style}</span>
          </div>

          {/* Product Title */}
          <Link to={`/product/${product.slug || product.id}`}>
            <h3 className="font-serif text-lg font-bold text-charcoal-950 group-hover:text-wood-700 transition-colors line-clamp-1">
              {product.name}
            </h3>
          </Link>

          {/* Material & Dimensions Specs */}
          <p className="text-xs text-charcoal-700/70 mt-1 line-clamp-1 font-light">
            {product.material}
          </p>
          <p className="text-[11px] text-wood-800/70 mt-0.5 font-mono">
            {product.dimensions}
          </p>
        </div>

        {/* Pricing & WhatsApp Actions */}
        <div className="mt-5 pt-4 border-t border-wood-100 flex items-center justify-between gap-3">
          {/* Price */}
          <div className="flex flex-col">
            {product.priceUponRequest ? (
              <span className="font-serif text-sm font-semibold text-teal-800">
                Price upon request
              </span>
            ) : product.hasDiscount ? (
              <>
                <span className="text-xs text-charcoal-400 line-through">
                  {formatCurrency(product.price, settings.currency_symbol)}
                </span>
                <span className="font-serif text-xl font-bold text-wood-700">
                  {formatCurrency(product.finalPrice, settings.currency_symbol)}
                </span>
              </>
            ) : (
              <span className="font-serif text-xl font-bold text-charcoal-950">
                {formatCurrency(product.price, settings.currency_symbol)}
              </span>
            )}
          </div>

          {/* Action Button */}
          <div className="flex items-center gap-1.5">
            <a
              href={whatsappLink}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={
                product.priceUponRequest
                  ? `Get the price on WhatsApp for ${product.name}`
                  : `Enquire on WhatsApp about ${product.name}`
              }
              className="p-2.5 rounded-xl bg-teal-50 hover:bg-teal-700 text-teal-700 hover:text-white border border-teal-200 hover:border-teal-700 transition-all duration-200"
              title={product.priceUponRequest ? 'Get the price on WhatsApp' : 'Quick WhatsApp Enquiry'}
            >
              <MessageCircle className="w-4 h-4 fill-current" />
            </a>

            <Link
              to={`/product/${product.slug || product.id}`}
              className="px-3.5 py-2 rounded-xl bg-wood-700 hover:bg-wood-800 text-white text-xs font-semibold tracking-wide transition-all shadow-sm hover:shadow"
            >
              Details
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
