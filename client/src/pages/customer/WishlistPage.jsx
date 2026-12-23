import React from 'react';
import { Link } from 'react-router-dom';
import { Heart, Trash2, MessageCircle, ArrowRight, ShoppingBag } from 'lucide-react';
import { useWishlist } from '../../context/WishlistContext';
import { useSettings } from '../../context/SettingsContext';
import { buildWhatsAppUrl, formatCurrency } from '../../utils/formatters';

export default function WishlistPage() {
  const { wishlist, removeFromWishlist, clearWishlist } = useWishlist();
  const { settings } = useSettings();

  const totalValue = wishlist.reduce(
    (acc, item) => acc + (item.priceUponRequest ? 0 : item.finalPrice || item.price || 0),
    0
  );

  const getWhatsAppLink = (product) => {
    const url = `${window.location.origin}/product/${product.slug || product.id}`;
    return buildWhatsAppUrl(
      settings.whatsapp_number,
      product.priceUponRequest
        ? `Hello Chandra Furniture! I saved "${product.name}" in my list and would like to get the price and availability. Link: ${url}`
        : `Hello Chandra Furniture! I have saved "${product.name}" in my wishlist and would like to confirm availability and delivery to my location. Link: ${url}`
    );
  };

  const getFullWishlistWhatsApp = () => {
    const itemsText = wishlist
      .map(
        (i) =>
          `• ${i.name} (${
            i.priceUponRequest
              ? 'Price upon request'
              : formatCurrency(i.finalPrice || i.price, settings.currency_symbol)
          })`
      )
      .join('\n');
    const hasUponRequest = wishlist.some((i) => i.priceUponRequest);
    const totalLabel = hasUponRequest
      ? `${formatCurrency(totalValue, settings.currency_symbol)} + items upon request`
      : formatCurrency(totalValue, settings.currency_symbol);
    return buildWhatsAppUrl(
      settings.whatsapp_number,
      `Hello Chandra Furniture! I have curated a wishlist of ${wishlist.length} pieces (Total: ${totalLabel}):\n\n${itemsText}\n\nPlease let me know package pricing and showroom viewing availability!`
    );
  };

  return (
    <div className="py-12 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 border-b border-wood-200">
        <div>
          <span className="text-xs uppercase tracking-[0.25em] text-wood-600 font-semibold">
            Saved Creations
          </span>
          <h1 className="font-serif text-3xl sm:text-4xl font-bold text-charcoal-950 mt-1">
            Your Showroom Wishlist
          </h1>
          <p className="text-xs sm:text-sm text-charcoal-600 font-light mt-1">
            Locally saved on your device for easy showroom viewing and design reference.
          </p>
        </div>

        {wishlist.length > 0 && (
          <div className="flex items-center gap-3">
            <button
              onClick={clearWishlist}
              className="text-xs text-charcoal-500 hover:text-red-600 font-medium transition-colors"
            >
              Clear All
            </button>
            <a
              href={getFullWishlistWhatsApp()}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold uppercase tracking-wider shadow-md transition-all"
            >
              <MessageCircle className="w-4 h-4 fill-current" />
              <span>Enquire All on WhatsApp</span>
            </a>
          </div>
        )}
      </div>

      {/* List or Empty State */}
      {wishlist.length === 0 ? (
        <div className="text-center py-24 bg-white rounded-3xl border border-wood-200/60 p-12 space-y-4 shadow-soft">
          <div className="w-16 h-16 rounded-full bg-cream-100 flex items-center justify-center text-wood-400 mx-auto">
            <Heart className="w-8 h-8" />
          </div>
          <h2 className="font-serif text-2xl font-bold text-charcoal-900">Your wishlist is currently empty</h2>
          <p className="text-xs sm:text-sm text-charcoal-600 max-w-sm mx-auto font-light">
            Browse our living room, bedroom, and dining collections and tap the heart icon on any piece to save it.
          </p>
          <div className="pt-2">
            <Link
              to="/shop"
              className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-wood-700 hover:bg-wood-800 text-white text-xs font-semibold tracking-wider uppercase shadow-md transition-all"
            >
              <ShoppingBag className="w-4 h-4" />
              <span>Explore Furniture Collections</span>
            </Link>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {wishlist.map((item) => {
            let img = 'https://images.unsplash.com/photo-1555041469-a586c61ea9bc?auto=format&fit=crop&w=800&q=80';
            if (Array.isArray(item.images) && item.images.length > 0) img = item.images[0];
            else if (typeof item.images === 'string') {
              try {
                const parsed = JSON.parse(item.images);
                if (Array.isArray(parsed) && parsed.length > 0) img = parsed[0];
              } catch (e) {
                if (item.images.startsWith('http')) img = item.images;
              }
            }

            return (
              <div
                key={item.id}
                className="group rounded-2xl bg-white border border-wood-200 overflow-hidden shadow-soft flex flex-col justify-between"
              >
                <div className="relative aspect-[4/3] bg-cream-100 overflow-hidden">
                  <img
                    src={img}
                    alt={item.name}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                  <button
                    onClick={() => removeFromWishlist(item.id)}
                    className="absolute top-3 right-3 p-2 rounded-full bg-white/90 hover:bg-red-500 hover:text-white text-charcoal-800 transition-colors shadow-sm"
                    title="Remove item"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>

                <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
                  <div>
                    <span className="text-xs uppercase tracking-widest text-wood-600 font-semibold">
                      {item.category?.name || 'Showroom Piece'}
                    </span>
                    <Link to={`/product/${item.slug || item.id}`}>
                      <h3 className="font-serif text-lg font-bold text-charcoal-950 hover:text-wood-700 transition-colors line-clamp-1 mt-0.5">
                        {item.name}
                      </h3>
                    </Link>
                    <p className="text-xs text-charcoal-600 font-light mt-1 line-clamp-1">
                      {item.material}
                    </p>
                  </div>

                  <div className="pt-4 border-t border-wood-100 flex items-center justify-between gap-3">
                    <span className="font-serif text-xl font-bold text-wood-700">
                      {item.priceUponRequest ? (
                        <span className="text-sm text-teal-800">Price upon request</span>
                      ) : (
                        formatCurrency(item.finalPrice || item.price, settings.currency_symbol)
                      )}
                    </span>

                    <div className="flex items-center gap-2">
                      <a
                        href={getWhatsAppLink(item)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="p-2.5 rounded-xl bg-emerald-50 hover:bg-emerald-600 text-emerald-700 hover:text-white border border-emerald-200 transition-all"
                        title="Enquire on WhatsApp"
                      >
                        <MessageCircle className="w-4 h-4 fill-current" />
                      </a>
                      <Link
                        to={`/product/${item.slug || item.id}`}
                        className="px-3.5 py-2 rounded-xl bg-wood-700 hover:bg-wood-800 text-white text-xs font-semibold"
                      >
                        View Piece
                      </Link>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
