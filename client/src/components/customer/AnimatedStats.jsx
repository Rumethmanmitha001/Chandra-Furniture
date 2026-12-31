import React, { useEffect, useRef, useState } from 'react';
import { motion, useInView } from 'framer-motion';

function AnimatedNumber({ value, suffix = '' }) {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, amount: 0.6 });
  const [displayValue, setDisplayValue] = useState(0);

  useEffect(() => {
    if (!inView) return;

    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setDisplayValue(value);
      return;
    }

    let frameId;
    const startTime = performance.now();
    const duration = 1400;

    const animate = (time) => {
      const progress = Math.min((time - startTime) / duration, 1);
      const easedProgress = 1 - Math.pow(1 - progress, 3);
      setDisplayValue(Math.round(value * easedProgress));

      if (progress < 1) {
        frameId = requestAnimationFrame(animate);
      }
    };

    frameId = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(frameId);
  }, [inView, value]);

  return (
    <span ref={ref} className="tabular-nums">
      {displayValue}
      {suffix}
    </span>
  );
}

const STATS = [
  { value: 50, suffix: '+', label: 'Years of experience' },
  { value: 10, suffix: '', label: 'Years Warranty For Wood and Structure' },
  { value: 1, suffix: '', label: 'Years Warranty For Fabric and Cushion' },
  { value: 5, suffix: '', label: 'Showrooms in Southern Province' },
];

export default function AnimatedStats() {
  return (
    <section className="px-4 sm:px-6 lg:px-8">
      <motion.div
        initial={{ opacity: 0, y: 24 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.2 }}
        transition={{ duration: 0.7, ease: 'easeOut' }}
        className="max-w-5xl mx-auto rounded-2xl bg-[#371b12] px-5 py-7 sm:px-8 sm:py-8"
      >
        <div className="grid grid-cols-2 gap-x-6 gap-y-6 sm:gap-x-10 lg:gap-x-16">
          {STATS.map((stat, index) => (
            <motion.div
              key={stat.label}
              initial={{ opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.5 }}
              transition={{ duration: 0.55, delay: index * 0.12 }}
              className="flex min-h-24 flex-col items-center justify-center text-center"
            >
              <div className="font-serif text-4xl sm:text-5xl font-bold leading-none text-[#efa96f] drop-shadow-[0_2px_0_rgba(0,0,0,0.35)]">
                <AnimatedNumber value={stat.value} suffix={stat.suffix} />
              </div>
              <p className="mt-3 text-xs sm:text-sm font-semibold leading-tight text-white">
                {stat.label}
              </p>
            </motion.div>
          ))}
        </div>
      </motion.div>
    </section>
  );
}
