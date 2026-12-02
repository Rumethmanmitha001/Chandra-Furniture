import React, { useState } from 'react';
import {
  MapPin,
  Phone,
  Mail,
  Clock,
  Car,
  Truck,
  Sparkles,
  Send,
  CheckCircle,
  ExternalLink,
  MessageCircle,
} from 'lucide-react';
import { useSettings } from '../../context/SettingsContext';
import { apiRequest } from '../../utils/api';
import { buildWhatsAppUrl } from '../../utils/formatters';

export default function ContactPage() {
  const { settings } = useSettings();

  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    subject: '',
    message: '',
  });
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);
  const [errorMsg, setErrorMsg] = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setErrorMsg(null);

    try {
      const res = await apiRequest('/enquiries', {
        method: 'POST',
        body: JSON.stringify(formData),
      });

      if (res.success) {
        setSuccess(true);
        setFormData({ name: '', email: '', phone: '', subject: '', message: '' });
      }
    } catch (err) {
      setErrorMsg(err.message || 'Failed to submit enquiry. Please call us or WhatsApp directly.');
    } finally {
      setSubmitting(false);
    }
  };

  const rawMapUrl = settings.map_embed_url || '';
  const isEmbeddableMapUrl = rawMapUrl.includes('/maps/embed') || rawMapUrl.includes('output=embed');
  const coords = (settings.map_lat_lng || '').replace(/\s+/g, '');
  const addressQuery = `${settings.site_name || 'Chandra Furniture'}, ${
    settings.address || 'No. 89, Deniyaya Road, Akuressa, Southern Province, Sri Lanka'
  }`;
  const mapUrl = isEmbeddableMapUrl
    ? rawMapUrl
    : coords
      ? `https://maps.google.com/maps?q=${encodeURIComponent(coords)}&ll=${encodeURIComponent(coords)}&z=16&output=embed`
      : `https://maps.google.com/maps?q=${encodeURIComponent(addressQuery)}&z=16&output=embed`;

  const directionsUrl =
    rawMapUrl && !isEmbeddableMapUrl
      ? rawMapUrl
      : `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(coords || addressQuery)}`;

  const whatsappLink = buildWhatsAppUrl(
    settings.whatsapp_number,
    'Hello Chandra Furniture! I would like to schedule a private showroom walkthrough.'
  );

  return (
    <div className="py-12 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto space-y-16">
      {/* Title */}
      <div className="text-center max-w-2xl mx-auto space-y-2">
        <span className="text-xs uppercase tracking-[0.25em] text-wood-600 font-semibold">
          Visit Our Showroom & Inquire
        </span>
        <h1 className="font-serif text-3xl sm:text-5xl font-bold text-charcoal-950">
          Experience the Furniture in Person
        </h1>
        <p className="text-xs sm:text-sm text-charcoal-600 font-light">
          Step into our flagship gallery to touch hand-rubbed timber finishes, inspect joinery, and consult with our interior design architects.
        </p>
      </div>

      {/* Main Grid: Form & Showroom Details */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
        {/* Left: Contact Form (7 cols) */}
        <div className="lg:col-span-7 p-8 sm:p-10 rounded-3xl bg-white border border-wood-200/70 shadow-soft">
          <h3 className="font-serif text-2xl font-bold text-charcoal-950 mb-2">
            Send Showroom Enquiry
          </h3>
          <p className="text-xs sm:text-sm text-charcoal-600 mb-8 font-light">
            Fill in your project details below. Enquiries are directly routed to our design team and verified within 2 business hours.
          </p>

          {success ? (
            <div className="p-6 rounded-2xl bg-emerald-50 border border-emerald-200 text-center space-y-3">
              <CheckCircle className="w-10 h-10 text-emerald-600 mx-auto" />
              <h4 className="font-serif text-xl font-bold text-emerald-950">Enquiry Received</h4>
              <p className="text-xs text-emerald-800 max-w-md mx-auto">
                Thank you! Our showroom concierge has received your message and will get in touch via phone or email shortly.
              </p>
              <button
                onClick={() => setSuccess(false)}
                className="mt-4 px-6 py-2 rounded-xl bg-emerald-700 text-white text-xs font-semibold"
              >
                Send Another Note
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              {errorMsg && (
                <div className="p-3 rounded-xl bg-red-50 text-red-700 text-xs">{errorMsg}</div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-semibold text-charcoal-800 uppercase tracking-wider block mb-1">
                    Your Full Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    className="w-full px-4 py-3 rounded-xl bg-cream-50 border border-wood-200 text-sm focus:outline-none focus:ring-2 focus:ring-wood-500 text-charcoal-900"
                    placeholder="e.g. Priyantha Silva"
                  />
                </div>

                <div>
                  <label className="text-xs font-semibold text-charcoal-800 uppercase tracking-wider block mb-1">
                    Phone / WhatsApp Number *
                  </label>
                  <input
                    type="tel"
                    required
                    value={formData.phone}
                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                    className="w-full px-4 py-3 rounded-xl bg-cream-50 border border-wood-200 text-sm focus:outline-none focus:ring-2 focus:ring-wood-500 text-charcoal-900"
                    placeholder="+94 77 ..."
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-semibold text-charcoal-800 uppercase tracking-wider block mb-1">
                    Email Address
                  </label>
                  <input
                    type="email"
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    className="w-full px-4 py-3 rounded-xl bg-cream-50 border border-wood-200 text-sm focus:outline-none focus:ring-2 focus:ring-wood-500 text-charcoal-900"
                    placeholder="priyantha@example.com"
                  />
                </div>

                <div>
                  <label className="text-xs font-semibold text-charcoal-800 uppercase tracking-wider block mb-1">
                    Subject / Interest
                  </label>
                  <input
                    type="text"
                    value={formData.subject}
                    onChange={(e) => setFormData({ ...formData, subject: e.target.value })}
                    className="w-full px-4 py-3 rounded-xl bg-cream-50 border border-wood-200 text-sm focus:outline-none focus:ring-2 focus:ring-wood-500 text-charcoal-900"
                    placeholder="e.g. Dining Table Customization"
                  />
                </div>
              </div>

              <div>
                <label className="text-xs font-semibold text-charcoal-800 uppercase tracking-wider block mb-1">
                  Message / Custom Requirements *
                </label>
                <textarea
                  rows={4}
                  required
                  value={formData.message}
                  onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                  className="w-full px-4 py-3 rounded-xl bg-cream-50 border border-wood-200 text-sm focus:outline-none focus:ring-2 focus:ring-wood-500 text-charcoal-900"
                  placeholder="Tell us about the pieces you would like to view or customize..."
                />
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="w-full py-4 rounded-xl bg-wood-700 hover:bg-wood-800 text-white font-semibold text-xs uppercase tracking-wider transition-all shadow-md flex items-center justify-center gap-2 disabled:opacity-60"
              >
                <Send className="w-4 h-4" />
                <span>{submitting ? 'Transmitting Enquiry...' : 'Submit Showroom Enquiry'}</span>
              </button>
            </form>
          )}
        </div>

        {/* Right: Showroom Details & Direct WhatsApp (5 cols) */}
        <div className="lg:col-span-5 space-y-6">
          <div className="p-8 rounded-3xl bg-wood-950 text-white shadow-xl space-y-6">
            <div>
              <span className="text-xs uppercase tracking-widest text-brass-400 font-semibold">
                Showroom Flagship
              </span>
              <h3 className="font-serif text-2xl font-bold text-white mt-1">
                {settings.site_name || 'Chandra Furniture'} — Akuressa
              </h3>
            </div>

            <ul className="space-y-4 text-xs text-cream-200/80">
              <li className="flex items-start gap-3">
                <MapPin className="w-5 h-5 text-wood-400 flex-shrink-0 mt-0.5" />
                <div>
                  <span className="font-semibold text-white block mb-0.5">Physical Address</span>
                  <span>{settings.address || 'No. 89, Deniyaya Road, Akuressa, Southern Province, Sri Lanka'}</span>
                </div>
              </li>

              <li className="flex items-start gap-3">
                <Clock className="w-5 h-5 text-wood-400 flex-shrink-0 mt-0.5" />
                <div>
                  <span className="font-semibold text-white block mb-0.5">Opening Hours</span>
                  <span>{settings.opening_hours || 'Monday - Saturday: 8:00 AM - 6:00 PM | Sunday: 9:00 AM - 5:00 PM'}</span>
                </div>
              </li>

              <li className="flex items-start gap-3">
                <Phone className="w-5 h-5 text-wood-400 flex-shrink-0 mt-0.5" />
                <div className="space-y-0.5">
                  <span className="font-semibold text-white block mb-0.5">Telephone</span>
                  <a
                    href={`tel:${(settings.phone_number || '+94 71 518 1850').replace(/\s+/g, '')}`}
                    className="hover:text-brass-300 block"
                  >
                    {settings.phone_number || '+94 71 518 1850'}
                  </a>
                  {settings.phone_secondary && (
                    <a
                      href={`tel:${settings.phone_secondary.replace(/\s+/g, '')}`}
                      className="hover:text-brass-300 block text-cream-300/70"
                    >
                      {settings.phone_secondary}
                    </a>
                  )}
                </div>
              </li>

              <li className="flex items-start gap-3">
                <Mail className="w-5 h-5 text-wood-400 flex-shrink-0 mt-0.5" />
                <div>
                  <span className="font-semibold text-white block mb-0.5">Email</span>
                  <a
                    href={`mailto:${settings.email || 'chandrafurniture55@gmail.com'}`}
                    className="hover:text-brass-300"
                  >
                    {settings.email || 'chandrafurniture55@gmail.com'}
                  </a>
                </div>
              </li>

              <li className="flex items-start gap-3">
                <Car className="w-5 h-5 text-wood-400 flex-shrink-0 mt-0.5" />
                <div>
                  <span className="font-semibold text-white block mb-0.5">Customer Parking</span>
                  <span>{settings.parking_info || 'Dedicated on-site basement parking & valet available'}</span>
                </div>
              </li>

              <li className="flex items-start gap-3">
                <Truck className="w-5 h-5 text-wood-400 flex-shrink-0 mt-0.5" />
                <div>
                  <span className="font-semibold text-white block mb-0.5">Services Provided</span>
                  <span>Island-wide white glove home delivery, on-site assembly, custom CAD drawings</span>
                </div>
              </li>
            </ul>

            <div className="pt-4 border-t border-white/10 flex flex-col sm:flex-row gap-3">
              <a
                href={directionsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex-1 flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-wood-700 hover:bg-wood-600 text-white font-semibold text-xs tracking-wider uppercase transition-all shadow-md"
              >
                <span>Get Directions</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>

              <a
                href={whatsappLink}
                target="_blank"
                rel="noopener noreferrer"
                className="flex-1 flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-semibold text-xs tracking-wider uppercase transition-all shadow-md"
              >
                <MessageCircle className="w-3.5 h-3.5" />
                <span>WhatsApp Us</span>
              </a>
            </div>
          </div>
        </div>
      </div>

      {/* Embedded Google Map Section */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="font-serif text-2xl font-bold text-charcoal-950">
            Showroom Location on Map
          </h3>
          <a
            href={directionsUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="text-xs font-semibold text-wood-700 hover:text-wood-900 flex items-center gap-1"
          >
            <span>Open in Google Maps</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </a>
        </div>

        <div className="w-full h-[400px] rounded-3xl overflow-hidden shadow-soft border border-wood-200">
          <iframe
            src={mapUrl}
            title="Chandra Furniture Showroom Location"
            className="w-full h-full border-0"
            allowFullScreen=""
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
          />
        </div>
      </div>
    </div>
  );
}
