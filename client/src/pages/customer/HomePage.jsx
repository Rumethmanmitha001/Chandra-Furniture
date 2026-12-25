import React from 'react';
import HeroSlider from '../../components/customer/HeroSlider';
import CategoryGrid from '../../components/customer/CategoryGrid';
import BestSellersCarousel from '../../components/customer/BestSellersCarousel';
import WhyChooseUs from '../../components/customer/WhyChooseUs';
import ShowroomCards from '../../components/customer/ShowroomCards';
import VideoShowcase from '../../components/customer/VideoShowcase';
import AnimatedStats from '../../components/customer/AnimatedStats';

export default function HomePage() {
  return (
    <div className="space-y-4">
      {/* 1. Full-screen Animated Hero Slider */}
      <HeroSlider />

      {/* 2. Featured Category Domain Tiles */}
      <CategoryGrid />

      {/* 3. Animated Company Statistics */}
      <AnimatedStats />

      {/* 4. Live Sales-Data Driven Best Sellers */}
      <BestSellersCarousel />

      {/* 5. Running Showroom Video Cards */}
      <VideoShowcase />

      {/* 6. Why Choose Us (Craft, Timber, Warranty, Assembly) */}
      <WhyChooseUs />

      {/* 7. Showroom Collection Cards */}
      <ShowroomCards />
    </div>
  );
}
