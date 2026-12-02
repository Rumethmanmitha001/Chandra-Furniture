import React from 'react';
import HeroSlider from '../../components/customer/HeroSlider';
import CategoryGrid from '../../components/customer/CategoryGrid';
import BestSellersCarousel from '../../components/customer/BestSellersCarousel';
import WhyChooseUs from '../../components/customer/WhyChooseUs';
import TestimonialsSlider from '../../components/customer/TestimonialsSlider';
import NewsletterSection from '../../components/customer/NewsletterSection';

export default function HomePage() {
  return (
    <div className="space-y-4">
      {/* 1. Full-screen Animated Hero Slider */}
      <HeroSlider />

      {/* 2. Featured Category Domain Tiles */}
      <CategoryGrid />

      {/* 3. Live Sales-Data Driven Best Sellers */}
      <BestSellersCarousel />

      {/* 4. Why Choose Us (Craft, Timber, Warranty, Assembly) */}
      <WhyChooseUs />

      {/* 5. Customer Testimonials */}
      <TestimonialsSlider />

      {/* 6. Newsletter Sign-up */}
      <NewsletterSection />
    </div>
  );
}
