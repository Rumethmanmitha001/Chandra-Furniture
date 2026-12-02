import React from 'react';
import { ShieldCheck, Heart, Award, Trees, Users, Clock } from 'lucide-react';
import { useSettings } from '../../context/SettingsContext';

const TIMELINE = [
  {
    year: '1984',
    title: 'The Artisanal Workshop',
    desc: 'Founded by master woodwright Chandra Perera in Moratuwa with three wood-turners, hand-planing local Ceylon teak into bespoke colonial reproduction armoires.',
  },
  {
    year: '1998',
    title: 'Precision Kiln Facilities',
    desc: 'Introduced computer-regulated dehumidification kilns, establishing an industry benchmark for moisture-calibrated wood stability in tropical coastal humidity.',
  },
  {
    year: '2012',
    title: 'Contemporary Flagship Launch',
    desc: 'Opened our flagship showroom at No. 89, Deniyaya Road, Akuressa, harmonizing classic solid hardwoods with minimalist Scandinavian lines and Tuscan leather.',
  },
  {
    year: '2026',
    title: 'Intelligent Suite Studio (AI)',
    desc: 'Pioneered Sri Lanka’s first live-grounded AI Bedroom Set Customizer, connecting bespoke master carpentry with intelligent architectural planning.',
  },
];

const TEAM = [
  {
    name: 'Chandra Perera',
    role: 'Founder & Master Timber Guildsman',
    image: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=400&q=80',
    bio: 'Over 40 years devoted to wood selection, grain symmetry, and hand-rubbed wax finishes.',
  },
  {
    name: 'Dilki Perera-Alwis',
    role: 'Head of Contemporary Architecture',
    image: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=400&q=80',
    bio: 'Trained at the Architectural Association London, translating European silhouettes into tropical hardwoods.',
  },
  {
    name: 'Kithsiri Mendis',
    role: 'Master of Joinery & Carving',
    image: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=400&q=80',
    bio: 'Heads our 35-person master guild specializing in blind dovetails and floating headboard joinery.',
  },
];

export default function AboutPage() {
  const { settings } = useSettings();
  return (
    <div className="py-12 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto space-y-24">
      {/* 1. Hero Story */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
        <div className="space-y-6">
          <span className="text-xs uppercase tracking-[0.25em] text-wood-600 font-semibold">
            Our Heritage & Purpose
          </span>
          <h1 className="font-serif text-3xl sm:text-5xl font-bold text-charcoal-950 leading-tight">
            Furniture Conceived as Living Art, Built for Generations
          </h1>
          <p className="text-sm sm:text-base text-charcoal-700/80 leading-relaxed font-light">
            At Chandra Furniture, we believe true luxury cannot be mass-stamped on an assembly line. Every console, dining table, and bed frame starts with a certified tree trunk, inspected for grain maturity and kiln-seasoned for weeks before a chisel ever touches its surface.
          </p>
          <p className="text-sm sm:text-base text-charcoal-700/80 leading-relaxed font-light">
            Our mission is singular: to furnish sanctuaries where families gather, rest, and celebrate, enveloped by the enduring warmth of honest timber.
          </p>

          <div className="pt-2 grid grid-cols-3 gap-6 border-t border-wood-200">
            <div>
              <span className="font-serif text-3xl font-bold text-wood-700">40+</span>
              <span className="text-xs text-charcoal-600 block mt-0.5">Years of Craft</span>
            </div>
            <div>
              <span className="font-serif text-3xl font-bold text-wood-700">100%</span>
              <span className="text-xs text-charcoal-600 block mt-0.5">Plantation Teak</span>
            </div>
            <div>
              <span className="font-serif text-3xl font-bold text-wood-700">{settings.warranty_years || '10'}-Yr</span>
              <span className="text-xs text-charcoal-600 block mt-0.5">Timber Warranty</span>
            </div>
          </div>
        </div>

        <div className="relative rounded-3xl overflow-hidden shadow-2xl border border-wood-200">
          <img
            src="https://images.unsplash.com/photo-1581539250439-c96689b516dd?auto=format&fit=crop&w=1000&q=80"
            alt="Artisans at Chandra Furniture workshop"
            className="w-full h-[480px] object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-charcoal-950/70 via-transparent to-transparent flex items-end p-8">
            <span className="text-xs text-white/90 font-light">
              Master joiners hand-truing a 240cm solid teak tabletop at our workshop.
            </span>
          </div>
        </div>
      </div>

      {/* 2. Animated Timeline */}
      <div className="space-y-12">
        <div className="text-center max-w-xl mx-auto">
          <span className="text-xs uppercase tracking-[0.25em] text-wood-600 font-semibold">
            Chronicle of Dedication
          </span>
          <h2 className="font-serif text-3xl sm:text-4xl font-bold text-charcoal-950 mt-1">
            Our Four-Decade Evolution
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 relative">
          {TIMELINE.map((item, index) => (
            <div
              key={index}
              className="p-6 rounded-2xl bg-white border border-wood-200/70 shadow-soft relative flex flex-col justify-between"
            >
              <div>
                <span className="font-serif text-2xl font-bold text-wood-700 block mb-2">
                  {item.year}
                </span>
                <h4 className="font-serif text-base font-bold text-charcoal-950 mb-2">
                  {item.title}
                </h4>
                <p className="text-xs text-charcoal-600 font-light leading-relaxed">
                  {item.desc}
                </p>
              </div>
              <div className="mt-6 pt-3 border-t border-wood-100 text-[10px] uppercase tracking-widest text-wood-500 font-semibold">
                Milestone 0{index + 1}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* 3. Master Team Guild */}
      <div className="space-y-12">
        <div className="text-center max-w-xl mx-auto">
          <span className="text-xs uppercase tracking-[0.25em] text-wood-600 font-semibold">
            The Hands & Minds
          </span>
          <h2 className="font-serif text-3xl sm:text-4xl font-bold text-charcoal-950 mt-1">
            Meet Our Leadership & Guild
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {TEAM.map((member, i) => (
            <div
              key={i}
              className="rounded-2xl overflow-hidden bg-white border border-wood-200/60 shadow-soft"
            >
              <div className="h-64 overflow-hidden bg-cream-200">
                <img
                  src={member.image}
                  alt={member.name}
                  className="w-full h-full object-cover object-top hover:scale-105 transition-transform duration-500"
                />
              </div>
              <div className="p-6 space-y-2">
                <h4 className="font-serif text-xl font-bold text-charcoal-950">{member.name}</h4>
                <span className="text-xs font-semibold text-wood-600 block">{member.role}</span>
                <p className="text-xs text-charcoal-600 font-light leading-relaxed pt-2">
                  {member.bio}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
