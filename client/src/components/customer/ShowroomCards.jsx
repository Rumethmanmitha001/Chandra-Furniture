import React from 'react';
import { motion } from 'framer-motion';

const SHOWROOM_CARDS = [
  {
    title: 'Akuressa',
    detail: 'No. 89, Deniyaya Road, Akuressa',
    image: '/akuressa-showroom.jpg',
  },
  {
    title: 'Poramba',
    detail: 'Deniyaya Road, Poramba, Akuressa',
    image: 'https://images.unsplash.com/photo-1505693416388-ac5ce068fe85?auto=format&fit=crop&w=900&q=85',
  },
  {
    title: 'Weligama Showroom 1',
    detail: 'Wellakka Road, Weligama',
    image: 'https://images.unsplash.com/photo-1617806118233-18e1de247200?auto=format&fit=crop&w=900&q=85',
  },
  {
    title: 'Weligama Showroom 2',
    detail: 'Wellakka Road, Weligama',
    image: 'https://images.unsplash.com/photo-1497366754035-f200968a6e72?auto=format&fit=crop&w=900&q=85',
  },
  {
    title: 'Ahangama',
    detail: 'Galle Road, Ahangama',
    image: 'https://images.unsplash.com/photo-1595428774223-ef52624120d2?auto=format&fit=crop&w=900&q=85',
  },
];

export default function ShowroomCards() {
  return (
    <section className="bg-cream-50 px-4 pb-20 sm:px-6 lg:px-8 lg:pb-24">
      <div className="mx-auto max-w-7xl">
        <div className="mb-8 text-center">
          <span className="text-xs font-semibold uppercase tracking-[0.25em] text-wood-600">
            Visit Us In Southern Province
          </span>
          <h2 className="mt-2 font-serif text-3xl font-bold text-charcoal-950">
            Our Five Showrooms
          </h2>
        </div>

        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-5">
          {SHOWROOM_CARDS.map((card, index) => (
            <motion.article
              key={card.title}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.25 }}
              transition={{ duration: 0.5, delay: index * 0.08 }}
              className="group relative aspect-[4/5] overflow-hidden rounded-2xl bg-charcoal-950 shadow-lg"
            >
              <img
                src={card.image}
                alt={card.title}
                className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-charcoal-950/90 via-charcoal-950/10 to-transparent" />

              <div className="absolute bottom-0 left-0 w-full p-5">
                <h3 className="font-serif text-xl font-bold text-white">
                  {card.title}
                </h3>
                <p className="mt-1 text-xs leading-relaxed text-cream-200/75">
                  {card.detail}
                </p>
              </div>
            </motion.article>
          ))}
        </div>

        <div className="mx-auto mt-10 grid max-w-5xl items-center gap-8 rounded-3xl border border-wood-200/60 bg-white p-5 shadow-soft sm:p-8 lg:grid-cols-2 lg:gap-12">
          <img
            src="/showroom-locations.jpeg"
            alt="Map showing Chandra Furniture showroom locations across the Southern Province"
            className="h-56 w-full rounded-2xl object-cover shadow-md sm:h-72"
          />

          <motion.div
            initial={{ opacity: 0, x: 24 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, amount: 0.4 }}
            transition={{ duration: 0.8, ease: 'easeOut' }}
            className="px-1 py-3 text-center lg:text-left"
          >
            <span className="text-xs font-semibold uppercase tracking-[0.25em] text-wood-600">
              Crafted for your home
            </span>
            <p className="mt-4 font-sans text-2xl font-medium leading-relaxed text-charcoal-950 sm:text-3xl">
              Every piece is{' '}
              <span className="font-serif text-wood-700 italic">handcrafted</span>{' '}
              from solid Sri Lankan teak and shaped for your space, your taste, your story.
            </p>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
