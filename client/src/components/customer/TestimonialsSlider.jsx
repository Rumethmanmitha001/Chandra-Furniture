import React, { useState } from 'react';
import { Star, ChevronLeft, ChevronRight, Quote } from 'lucide-react';

const TESTIMONIALS = [
  {
    name: 'Dr. Rohan & Maya Wickramasinghe',
    location: 'Cinnamon Gardens, Colombo 07',
    item: 'Olympus Teak 8-Seater Dining Suite & Kyoto Chairs',
    rating: 5,
    text:
      'The sheer weight and grain symmetry of the Olympus Dining Table took our breath away. Chandra Furniture delivered on time, and their assembly team treated our home with the highest degree of respect. It has become the focal point of every family gathering.',
  },
  {
    name: 'Dilshan & Anoma Peiris',
    location: 'Mount Lavinia, Western Province',
    item: 'Aurelia Floating Teak King Bed & Celeste Orthopedic Mattress',
    rating: 5,
    text:
      'We used the AI Bedroom Set Builder to match our bedroom dimensions and budget. The resulting combination of the floating teak platform and warm ambient lighting feels like a 5-star boutique retreat in Bali every single evening.',
  },
  {
    name: 'Chaminda Karunaratne',
    location: 'Havelock Town, Colombo 05',
    item: 'Kallisto Teak & Tuscan Leather L-Sectional',
    rating: 5,
    text:
      'Finding genuine full-grain leather paired with plantation teak in Sri Lanka used to be difficult. The Kallisto sectional smells divine, the seating depth is extraordinarily comfortable, and the wood finish is silky smooth.',
  },
];

export default function TestimonialsSlider() {
  const [current, setCurrent] = useState(0);

  const prev = () => setCurrent((prev) => (prev - 1 + TESTIMONIALS.length) % TESTIMONIALS.length);
  const next = () => setCurrent((prev) => (prev + 1) % TESTIMONIALS.length);

  const t = TESTIMONIALS[current];

  return (
    <section className="py-24 bg-wood-950 text-white relative overflow-hidden">
      {/* Decorative ambient lights */}
      <div className="absolute top-0 right-1/4 w-96 h-96 bg-wood-700/10 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-0 left-1/4 w-96 h-96 bg-terracotta-500/10 rounded-full blur-3xl pointer-events-none" />

      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <div className="text-center mb-12">
          <span className="text-xs uppercase tracking-[0.25em] text-brass-400 font-semibold">
            Patron Reflections
          </span>
          <h2 className="font-serif text-3xl sm:text-4xl font-bold text-white mt-1">
            Cherished in Fine Homes
          </h2>
        </div>

        {/* Testimonial Card */}
        <div className="relative rounded-3xl bg-white/5 border border-white/10 p-8 sm:p-12 backdrop-blur-md shadow-2xl flex flex-col items-center text-center">
          <Quote className="w-12 h-12 text-brass-400/40 mb-6" />

          {/* Stars */}
          <div className="flex items-center gap-1 mb-6 text-amber-400">
            {[...Array(t.rating)].map((_, i) => (
              <Star key={i} className="w-4 h-4 fill-current" />
            ))}
          </div>

          <p className="font-serif text-lg sm:text-2xl text-cream-100 font-normal leading-relaxed italic max-w-3xl">
            "{t.text}"
          </p>

          <div className="mt-8 pt-6 border-t border-white/10 w-full max-w-sm">
            <h4 className="font-bold text-base text-white">{t.name}</h4>
            <p className="text-xs text-cream-300/60 mt-0.5">{t.location}</p>
            <span className="inline-block mt-2 text-[11px] font-medium text-brass-400 uppercase tracking-wider">
              Acquired: {t.item}
            </span>
          </div>

          {/* Controls */}
          <div className="flex items-center gap-4 mt-8">
            <button
              onClick={prev}
              aria-label="Previous testimonial"
              className="w-10 h-10 rounded-full bg-white/10 hover:bg-white/20 border border-white/10 flex items-center justify-center text-white transition-all hover:scale-105"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>
            <span className="text-xs text-cream-300/60">
              {current + 1} / {TESTIMONIALS.length}
            </span>
            <button
              onClick={next}
              aria-label="Next testimonial"
              className="w-10 h-10 rounded-full bg-white/10 hover:bg-white/20 border border-white/10 flex items-center justify-center text-white transition-all hover:scale-105"
            >
              <ChevronRight className="w-5 h-5" />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
