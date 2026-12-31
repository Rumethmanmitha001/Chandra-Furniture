import React from 'react';
import { Play } from 'lucide-react';
import FlipText from './FlipText';

const VIDEOS = [
  {
    title: 'Living Room Collections',
    subtitle: 'Teak sofas and statement furniture',
    src: 'https://videos.pexels.com/video-files/3773486/3773486-hd_1920_1080_30fps.mp4',
  },
  {
    title: 'Bedroom Suites',
    subtitle: 'Complete handcrafted sanctuaries',
    src: 'https://videos.pexels.com/video-files/5824168/5824168-hd_1920_1080_25fps.mp4',
  },
  {
    title: 'Dining & Custom Craft',
    subtitle: 'Made for memorable gatherings',
    src: 'https://videos.pexels.com/video-files/3996998/3996998-hd_1920_1080_25fps.mp4',
  },
];

export default function VideoShowcase() {
  return (
    <section className="bg-[#1f120d] px-4 py-16 sm:px-6 lg:px-8 lg:py-20">
      <div className="mx-auto max-w-7xl">
        <div className="mb-8 text-center">
          <span className="text-xs font-semibold uppercase tracking-[0.25em] text-[#dba16d]">
            Chandra Furniture Showroom
          </span>
          <h2 className="mt-2 font-serif text-[clamp(1.9rem,5vw,3rem)] font-bold leading-[1.05] text-white">
            <FlipText>Experience Our Real Crafts</FlipText>
          </h2>
        </div>

        <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
          {VIDEOS.map((video) => (
            <article
              key={video.title}
              className="group relative aspect-[4/5] overflow-hidden rounded-2xl border border-white/10 bg-black shadow-2xl sm:aspect-[3/4] md:aspect-[4/5]"
            >
              <video
                src={video.src}
                autoPlay
                loop
                muted
                playsInline
                preload="metadata"
                className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                aria-label={video.title}
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/10 to-transparent" />
              <div className="absolute bottom-0 left-0 w-full p-5 sm:p-6">
                <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-full border border-white/30 bg-white/15 text-white backdrop-blur-md">
                  <Play className="h-4 w-4 fill-current" />
                </div>
                <h3 className="font-serif text-xl font-bold text-white sm:text-2xl">
                  {video.title}
                </h3>
                <p className="mt-1 text-xs text-cream-200/75 sm:text-sm">
                  {video.subtitle}
                </p>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
