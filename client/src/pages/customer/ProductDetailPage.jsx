import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import {
  Heart,
  Bookmark,
  MessageCircle,
  Sparkles,
  ShieldCheck,
  Truck,
  RotateCcw,
  Ruler,
  Layers,
  Palette,
  Check,
  ArrowRight,
  Clock,
  ChevronRight,
} from 'lucide-react';
import { apiRequest } from '../../utils/api';
import { useWishlist } from '../../context/WishlistContext';
import { useSettings } from '../../context/SettingsContext';
import { buildWhatsAppUrl, formatCurrency, formatDiscountLabel } from '../../utils/formatters';
import ImageGalleryZoom from '../../components/product/ImageGalleryZoom';
import ProductCard from '../../components/product/ProductCard';

export default function ProductDetailPage() {
  const { slug } = useParams();
  const { isInWishlist, toggleWishlist } = useWishlist();
  const { settings } = useSettings();

  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchProduct = async () => {
      setLoading(true);
      setError(null);
      try {
        const res = await apiRequest(`/products/${slug}`);
        if (res.success && res.data) {
          setProduct(res.data);
        } else {
          setError('Product not found in showroom catalog.');
        }
      } catch (err) {
        setError(err.message || 'Failed to load piece details.');
      } finally {
        setLoading(false);
      }
    };
    fetchProduct();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [slug]);

  if (loading) {
    return (
      <div className="py-24 max-w-7xl mx-auto px-4 text-center">
        <div className="inline-block w-10 h-10 border-4 border-wood-300 border-t-wood-700 rounded-full animate-spin mb-4" />
        <p className="text-sm text-charcoal-600 font-serif">Retrieving showroom specifications...</p>
      </div>
    );
  }

  if (error || !product) {
    return (
      <div className="py-24 max-w-xl mx-auto px-4 text-center">
        <h2 className="font-serif text-3xl font-bold text-charcoal-950">Showroom Piece Unavailable</h2>
        <p className="text-sm text-charcoal-600 mt-2">{error || 'This creation is currently not displayed.'}</p>
        <Link
          to="/shop"
          className="mt-6 inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-wood-700 text-white text-xs font-semibold uppercase tracking-wider shadow-md"
        >
          <span>Return to Catalog</span>
          <ArrowRight className="w-4 h-4" />
        </Link>
      </div>
    );
  }

  const isFavorited = isInWishlist(product.id);

  // Parse images
  let images = [];
  try {
    images = typeof product.images === 'string' ? JSON.parse(product.images) : product.images;
  } catch (e) {
    images = [product.images];
  }
  if (!Array.isArray(images) || images.length === 0) {
    images = ['https://images.unsplash.com/photo-1555041469-a586c61ea9bc?auto=format&fit=crop&w=1200&q=80'];
  }

  // Stock status determination
  const isOutOfStock = product.stockQuantity === 0;
  const isLowStock = product.stockQuantity > 0 && product.stockQuantity <= (product.lowStockThreshold || 3);

  // WhatsApp pre-filled enquiry URL
  const currentUrl = window.location.href;
  const whatsappMessage = product.priceUponRequest
    ? `Hello Chandra Furniture! I would like to get the price and availability for: "${product.name}". Product Link: ${currentUrl}`
    : `Hello Chandra Furniture! I am interested in ordering/inquiring about: "${product.name}" (Price: ${formatCurrency(
        product.finalPrice || product.price,
        settings.currency_symbol
      )}). Product Link: ${currentUrl}`;
  const whatsappUrl = buildWhatsAppUrl(settings.whatsapp_number, whatsappMessage);

  return (
    <div className="py-10 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto space-y-16">
      {/* Breadcrumbs */}
      <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-xs text-charcoal-500">
        <Link to="/" className="hover:text-wood-700">
          Home
        </Link>
        <ChevronRight className="w-3.5 h-3.5" />
        <Link to="/shop" className="hover:text-wood-700">
          Furniture
        </Link>
        {product.category && (
          <>
            <ChevronRight className="w-3.5 h-3.5" />
            <Link to={`/shop?category=${product.category.slug}`} className="hover:text-wood-700">
              {product.category.name}
            </Link>
          </>
        )}
        <ChevronRight className="w-3.5 h-3.5" />
        <span className="text-charcoal-900 font-medium truncate max-w-xs">{product.name}</span>
      </nav>

      {/* Main Product Showcase Section */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
        {/* Left: Image Gallery with Interactive Zoom */}
        <div className="lg:col-span-7">
          <ImageGalleryZoom images={images} productName={product.name} />
        </div>

        {/* Right: Specifications & Direct Purchase / Enquiry Actions */}
        <div className="lg:col-span-5 space-y-6">
          {/* Category & Badges */}
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs uppercase tracking-widest font-semibold text-wood-600">
              {product.category?.name}
            </span>
            {product.hasDiscount && product.discountDetails && (
              <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider bg-terracotta-500 text-white shadow-sm">
                <Sparkles className="w-3.5 h-3.5" />
                {formatDiscountLabel(product.discountDetails.value, product.discountDetails.type, settings.currency_symbol)} Special
              </span>
            )}
          </div>

          {/* Product Headline */}
          <h1 className="font-serif text-3xl sm:text-4xl font-bold text-charcoal-950 leading-tight">
            {product.name}
          </h1>

          {/* Stock Availability Badge */}
          <div className="flex items-center gap-2">
            {isOutOfStock ? (
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-charcoal-900 text-white">
                <span className="w-2 h-2 rounded-full bg-red-400" />
                <span>Out of Stock (Available for Bespoke Made-to-Order)</span>
              </div>
            ) : isLowStock ? (
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-amber-100 text-amber-900 border border-amber-300">
                <span className="w-2 h-2 rounded-full bg-amber-500 animate-pulse" />
                <span>Only {product.stockQuantity} Left in Showroom Stock</span>
              </div>
            ) : (
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-emerald-100 text-emerald-900 border border-emerald-300">
                <span className="w-2 h-2 rounded-full bg-emerald-600" />
                <span>In Stock & Ready for White-Glove Dispatch</span>
              </div>
            )}
          </div>

          {/* Price Box */}
          <div className="p-5 rounded-2xl bg-cream-100/70 border border-wood-200/60 flex items-baseline gap-4">
            {product.priceUponRequest ? (
              <div>
                <span className="font-serif text-2xl sm:text-3xl font-bold text-charcoal-950 block">
                  Price upon request
                </span>
                <span className="text-xs text-charcoal-600 mt-0.5 block">
                  Message us on WhatsApp for current showroom pricing and custom options.
                </span>
              </div>
            ) : product.hasDiscount ? (
              <>
                <span className="font-serif text-3xl sm:text-4xl font-bold text-wood-700">
                  {formatCurrency(product.finalPrice, settings.currency_symbol)}
                </span>
                <span className="text-base text-charcoal-400 line-through">
                  {formatCurrency(product.price, settings.currency_symbol)}
                </span>
                <span className="text-xs font-semibold text-terracotta-600">
                  Save {formatCurrency(product.price - product.finalPrice, settings.currency_symbol)}
                </span>
              </>
            ) : (
              <span className="font-serif text-3xl sm:text-4xl font-bold text-charcoal-950">
                {formatCurrency(product.price, settings.currency_symbol)}
              </span>
            )}
          </div>

          {/* Description */}
          <p className="text-sm text-charcoal-700/80 leading-relaxed font-light">
            {product.description}
          </p>

          {/* Timber & Architectural Specifications */}
          <div className="space-y-3 pt-4 border-t border-wood-200">
            <h4 className="font-serif text-sm font-semibold uppercase tracking-wider text-charcoal-900">
              Material & Craft Specifications
            </h4>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <div className="flex items-center gap-2 p-3 rounded-xl bg-white border border-wood-200/50">
                <Ruler className="w-4 h-4 text-wood-600 flex-shrink-0" />
                <div>
                  <span className="text-charcoal-500 block">Dimensions</span>
                  <span className="font-medium text-charcoal-900">{product.dimensions}</span>
                </div>
              </div>

              <div className="flex items-center gap-2 p-3 rounded-xl bg-white border border-wood-200/50">
                <Layers className="w-4 h-4 text-wood-600 flex-shrink-0" />
                <div>
                  <span className="text-charcoal-500 block">Master Material</span>
                  <span className="font-medium text-charcoal-900">{product.material}</span>
                </div>
              </div>

              <div className="flex items-center gap-2 p-3 rounded-xl bg-white border border-wood-200/50">
                <Palette className="w-4 h-4 text-wood-600 flex-shrink-0" />
                <div>
                  <span className="text-charcoal-500 block">Color & Hue</span>
                  <span className="font-medium text-charcoal-900">{product.color}</span>
                </div>
              </div>

              <div className="flex items-center gap-2 p-3 rounded-xl bg-white border border-wood-200/50">
                <ShieldCheck className="w-4 h-4 text-wood-600 flex-shrink-0" />
                <div>
                  <span className="text-charcoal-500 block">Warranty</span>
                  <span className="font-medium text-charcoal-900">10-Year Timber Guarantee</span>
                </div>
              </div>
            </div>
          </div>

          {/* Action CTAs */}
          {product.priceUponRequest ? (
            <div className="flex flex-col gap-3 pt-4">
              <button
                onClick={() => toggleWishlist(product)}
                className={`w-full py-3.5 px-6 rounded-full border flex items-center justify-center gap-2.5 text-sm font-semibold transition-all ${
                  isFavorited
                    ? 'bg-charcoal-900 text-white border-charcoal-900 shadow-sm'
                    : 'bg-white hover:bg-cream-100 border-charcoal-800 text-charcoal-900'
                }`}
              >
                <Bookmark className={`w-4 h-4 ${isFavorited ? 'fill-current' : ''}`} />
                <span>{isFavorited ? 'Saved in list' : 'Add to saved list'}</span>
              </button>

              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full py-3.5 px-6 rounded-full bg-teal-700 hover:bg-teal-800 text-white font-semibold text-sm flex items-center justify-center gap-2.5 shadow-md transition-all duration-300"
              >
                <MessageCircle className="w-5 h-5" />
                <span>Get the price on WhatsApp</span>
              </a>
            </div>
          ) : (
            <div className="flex flex-col sm:flex-row gap-3 pt-4">
              {/* Primary: Enquire on WhatsApp */}
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex-1 flex items-center justify-center gap-2.5 px-6 py-4 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-semibold text-sm tracking-wide shadow-lg hover:shadow-emerald-600/30 transition-all duration-300 active:scale-98"
              >
                <MessageCircle className="w-5 h-5 fill-current" />
                <span>Enquire on WhatsApp</span>
              </a>

              {/* Secondary: Wishlist Toggle */}
              <button
                onClick={() => toggleWishlist(product)}
                className={`px-5 py-4 rounded-xl border flex items-center justify-center gap-2 text-sm font-semibold transition-all ${
                  isFavorited
                    ? 'bg-terracotta-500 text-white border-terracotta-500 shadow-md'
                    : 'bg-white hover:bg-wood-100/60 border-wood-200 text-charcoal-800'
                }`}
              >
                <Heart className={`w-5 h-5 ${isFavorited ? 'fill-current' : ''}`} />
                <span>{isFavorited ? 'Saved in Wishlist' : 'Add to Wishlist'}</span>
              </button>
            </div>
          )}

          {/* Showroom Perks */}
          <div className="p-4 rounded-2xl bg-wood-50 border border-wood-200/60 flex items-center justify-between text-xs text-wood-800">
            <span className="flex items-center gap-1.5">
              <Truck className="w-4 h-4 text-wood-600" />
              White-Glove Home Assembly
            </span>
            <span className="flex items-center gap-1.5">
              <RotateCcw className="w-4 h-4 text-wood-600" />
              Custom Sizing Available
            </span>
          </div>
        </div>
      </div>

      {/* Similar Items Section */}
      {product.similarItems && product.similarItems.length > 0 && (
        <div className="pt-16 border-t border-wood-200/60">
          <div className="mb-8">
            <span className="text-xs uppercase tracking-[0.25em] text-wood-600 font-semibold">
              Harmonious Complements
            </span>
            <h2 className="font-serif text-3xl font-bold text-charcoal-950 mt-1">
              Similar Showroom Creations
            </h2>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {product.similarItems.map((item) => (
              <ProductCard key={item.id} product={item} />
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
