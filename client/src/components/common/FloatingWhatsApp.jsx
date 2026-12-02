import React from 'react';
import { MessageCircle } from 'lucide-react';
import { useSettings } from '../../context/SettingsContext';

export default function FloatingWhatsApp() {
  const { settings } = useSettings();

  const phone = settings.whatsapp_number ? settings.whatsapp_number.replace(/[^0-9+]/g, '') : '+94766851230';
  const greeting = encodeURIComponent(
    settings.whatsapp_greeting || 'Hello Chandra Furniture! I would like to enquire about your showroom collection.'
  );

  const whatsappUrl = `https://wa.me/${phone.replace('+', '')}?text=${greeting}`;

  return (
    <aside aria-label="WhatsApp live chat support" className="fixed bottom-6 right-6 z-50 flex items-center group">
      {/* Tooltip on hover */}
      <div className="hidden md:flex items-center mr-3 px-3.5 py-1.5 rounded-full bg-charcoal-900/90 text-white text-xs font-medium tracking-wide shadow-lg opacity-0 group-hover:opacity-100 transition-all duration-300 pointer-events-none transform translate-x-2 group-hover:translate-x-0 backdrop-blur-sm border border-white/10">
        <span className="w-2 h-2 rounded-full bg-emerald-400 mr-2 animate-ping" />
        Chat with Showroom Concierge
      </div>

      <a
        href={whatsappUrl}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Enquire directly on WhatsApp with Chandra Furniture"
        className="relative flex items-center justify-center w-14 h-14 rounded-full bg-emerald-600 text-white shadow-2xl hover:bg-emerald-500 hover:scale-110 active:scale-95 transition-all duration-300 focus:outline-none focus:ring-4 focus:ring-emerald-400/40"
      >
        {/* Pulsing halo wave */}
        <span className="absolute -inset-1 rounded-full bg-emerald-500 opacity-40 animate-ping pointer-events-none" />
        <MessageCircle className="w-7 h-7 relative z-10 fill-current" />
      </a>
    </aside>
  );
}
