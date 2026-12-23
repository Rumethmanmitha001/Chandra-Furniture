import React from 'react';
import { ShieldCheck, Trees, Truck, Hammer, Award, Sparkles } from 'lucide-react';

const REASONS = [
  {
    icon: Trees,
    title: 'Sustainably Harvested Teak',
    description:
      'Every log is sourced from certified state plantations in Sri Lanka and seasoned in our computer-regulated kilns down to 10% moisture content to prevent warping.',
  },
  {
    icon: ShieldCheck,
    title: 'Comprehensive 10-Year Warranty',
    description:
      'We stand behind every joint, tenon, and dovetail with an unconditional structural guarantee backed by our master carpentry guild.',
  },
  {
    icon: Truck,
    title: 'White-Glove Delivery & Assembly',
    description:
      'Our dedicated logistics team brings each creation into your room of choice, unpacks, assembles, inspects, and polishes before leaving.',
  },
  {
    icon: Hammer,
    title: 'Bespoke Custom Dimensions',
    description:
      'Have an unusual alcove or custom architectural blueprint? We tailor table lengths, wardrobe internal compartments, and fabrics without hefty custom fees.',
  },
  {
    icon: Award,
    title: 'Teak, Nadun, Burutha, Steel & Melamine',
    description:
      'Crafted across Sri Lankan hardwoods like Teak, Nadun and Burutha alongside precision-engineered steel frames, durable melamine finishes, and full-grain leather.',
  },
  {
    icon: Sparkles,
    title: 'AI Bedroom Set Customizer',
    description:
      'First-in-class intelligent suite advisor matching colors, dimensions, and live showroom inventory strictly within your allocated budget.',
  },
];

export default function WhyChooseUs() {
  return (
    <section className="py-24 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
      {/* Title */}
      <div className="text-center max-w-2xl mx-auto mb-16">
        <span className="text-xs uppercase tracking-[0.25em] text-wood-600 font-semibold">
          The Chandra Heritage
        </span>
        <h2 className="font-serif text-3xl sm:text-4xl font-bold text-charcoal-950 mt-1">
          Why Discerning Homeowners Choose Us
        </h2>
        <div className="w-16 h-0.5 bg-wood-500 mx-auto mt-4" />
      </div>

      {/* 6 Grid Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
        {REASONS.map((reason, i) => {
          const Icon = reason.icon;
          return (
            <div
              key={i}
              className="p-8 rounded-2xl bg-white border border-wood-200/50 shadow-soft hover:shadow-hover hover:-translate-y-1 transition-all duration-300 flex flex-col justify-between"
            >
              <div>
                <div className="w-12 h-12 rounded-xl bg-wood-100 flex items-center justify-center text-wood-700 mb-6">
                  <Icon className="w-6 h-6" />
                </div>
                <h3 className="font-serif text-xl font-bold text-charcoal-950 mb-3">
                  {reason.title}
                </h3>
                <p className="text-xs sm:text-sm text-charcoal-700/70 leading-relaxed font-light">
                  {reason.description}
                </p>
              </div>

              <div className="mt-6 pt-4 border-t border-wood-100 flex items-center gap-1.5 text-xs font-semibold text-wood-600">
                <span>The Chandra Standard</span>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
