import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Sparkles, ChevronLeft, ChevronRight } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const SLIDES = [
  {
    image: 'https://images.unsplash.com/photo-1555041469-a586c61ea9bc?auto=format&fit=crop&w=1920&q=85',
    tagline: 'Artisanal Ceylon Teak & Italian Leather',
    headline: 'Heirloom Craftsmanship for Elevated Living',
    subtext:
      'Immerse your sanctuary in hand-rubbed solid woods, architectural silhouettes, and tailored ergonomic luxury designed to endure for generations.',
    primaryCta: 'Explore Collection',
    primaryLink: '/shop',
    secondaryCta: 'Build Bedroom Set (AI)',
    secondaryLink: '/bedroom-builder',
  },
  {
    image: 'https://images.unsplash.com/photo-1505693416388-ac5ce068fe85?auto=format&fit=crop&w=1920&q=85',
    tagline: 'Bedroom Sanctuary Suites',
    headline: 'Ethereal Sleep Sanctuaries Handcrafted for Peace',
    subtext:
      'Floating teak and nadun platform beds with integrated ambient lighting and orthopedic pocket-spring mattresses for unmatched spinal harmony.',
    primaryCta: 'Design Your Suite',
    primaryLink: '/bedroom-builder',
    secondaryCta: 'Browse Beds',
    secondaryLink: '/shop?category=beds',
  },
  {
    image: 'https://images.unsplash.com/photo-1530018607912-eff2daa1bac4?auto=format&fit=crop&w=1920&q=85',
    tagline: 'Artisanal Dining Centerpieces',
    headline: 'Gather Around Masterfully Joined Teak Tables',
    subtext:
      'Solid heartwood dining tops showcasing natural grain ribbons, chamfered profiles, and sculpted chairs tailored for memorable family feasts.',
    primaryCta: 'Discover Dining',
    primaryLink: '/shop?category=tables',
    secondaryCta: 'View Special Offers',
    secondaryLink: '/offers',
  },
];

export default function HeroSlider() {
  const [currentSlide, setCurrentSlide] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % SLIDES.length);
    }, 6500);
    return () => clearInterval(timer);
  }, []);

  const nextSlide = () => setCurrentSlide((prev) => (prev + 1) % SLIDES.length);
  const prevSlide = () => setCurrentSlide((prev) => (prev - 1 + SLIDES.length) % SLIDES.length);

  const slide = SLIDES[currentSlide];

  return (
    <section className="relative w-full h-[88vh] min-h-[580px] max-h-[850px] overflow-hidden bg-charcoal-950">
      <AnimatePresence mode="wait">
        <motion.div
          key={currentSlide}
          initial={{ opacity: 0, scale: 1.05 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 1.2, ease: 'easeOut' }}
          className="absolute inset-0"
        >
          {/* Background Image with Dark Vignette */}
          <img
            src={slide.image}
            alt={slide.headline}
            className="w-full h-full object-cover object-center"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-charcoal-950/90 via-charcoal-950/60 to-transparent" />
          <div className="absolute inset-0 bg-gradient-to-t from-charcoal-950 via-transparent to-charcoal-950/30" />
        </motion.div>
      </AnimatePresence>

      {/* Hero Content Overlay */}
      <div className="relative h-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col justify-center">
        <div className="max-w-2xl space-y-6">
          <motion.div
            key={`badge-${currentSlide}`}
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-wood-500/20 backdrop-blur-md border border-wood-400/30 text-wood-300 text-xs font-semibold tracking-widest uppercase"
          >
            <Sparkles className="w-3.5 h-3.5 text-brass-400" />
            <span>{slide.tagline}</span>
          </motion.div>

          <motion.h1
            key={`head-${currentSlide}`}
            initial={{ opacity: 0, y: 25 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.3 }}
            className="font-serif text-4xl sm:text-5xl lg:text-6xl font-bold text-white leading-[1.15] tracking-tight"
          >
            {slide.headline}
          </motion.h1>

          <motion.p
            key={`sub-${currentSlide}`}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.4 }}
            className="text-base sm:text-lg text-cream-200/80 leading-relaxed font-light max-w-xl"
          >
            {slide.subtext}
          </motion.p>

          <motion.div
            key={`cta-${currentSlide}`}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.5 }}
            className="flex flex-wrap items-center gap-4 pt-2"
          >
            <Link
              to={slide.primaryLink}
              className="px-7 py-4 rounded-xl bg-wood-600 hover:bg-wood-500 text-white font-medium text-sm tracking-wide transition-all duration-300 shadow-xl hover:shadow-wood-600/30 flex items-center gap-2 group"
            >
              <span>{slide.primaryCta}</span>
              <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </Link>

            <Link
              to={slide.secondaryLink}
              className="px-7 py-4 rounded-xl bg-white/10 hover:bg-white/20 backdrop-blur-md text-white font-medium text-sm tracking-wide border border-white/20 transition-all duration-300 flex items-center gap-2"
            >
              <Sparkles className="w-4 h-4 text-brass-300" />
              <span>{slide.secondaryCta}</span>
            </Link>
          </motion.div>
        </div>
      </div>

      {/* Slider Controls & Progress Indicators */}
      <div className="absolute bottom-8 right-8 z-20 flex items-center gap-3">
        <button
          onClick={prevSlide}
          aria-label="Previous slide"
          className="w-11 h-11 rounded-full bg-black/40 hover:bg-black/60 text-white border border-white/10 backdrop-blur-md flex items-center justify-center transition-all hover:scale-105"
        >
          <ChevronLeft className="w-5 h-5" />
        </button>
        <button
          onClick={nextSlide}
          aria-label="Next slide"
          className="w-11 h-11 rounded-full bg-black/40 hover:bg-black/60 text-white border border-white/10 backdrop-blur-md flex items-center justify-center transition-all hover:scale-105"
        >
          <ChevronRight className="w-5 h-5" />
        </button>
      </div>

      {/* Slide Dots */}
      <div className="absolute bottom-8 left-8 z-20 flex items-center gap-2">
        {SLIDES.map((_, i) => (
          <button
            key={i}
            onClick={() => setCurrentSlide(i)}
            aria-label={`Go to slide ${i + 1}`}
            className={`h-2 rounded-full transition-all duration-300 ${
              currentSlide === i ? 'w-8 bg-wood-400' : 'w-2 bg-white/30 hover:bg-white/60'
            }`}
          />
        ))}
      </div>
    </section>
  );
}
