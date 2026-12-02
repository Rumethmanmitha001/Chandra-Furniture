import React, { useState, useEffect } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import {
  Search,
  Heart,
  Menu,
  X,
  ChevronDown,
  Phone,
  Mail,
  MapPin,
  Sparkles,
  Tag,
  ArrowRight,
  MessageCircle,
} from 'lucide-react';
import { useSettings } from '../../context/SettingsContext';
import { useWishlist } from '../../context/WishlistContext';
import { apiRequest } from '../../utils/api';
import { motion, AnimatePresence } from 'framer-motion';

export default function Navbar() {
  const { settings } = useSettings();
  const { wishlist } = useWishlist();
  const navigate = useNavigate();

  const [categories, setCategories] = useState([]);
  const [megaMenuOpen, setMegaMenuOpen] = useState(false);
  const [mobileDrawerOpen, setMobileDrawerOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [isScrolled, setIsScrolled] = useState(false);

  // Scroll detection for glassy sticky effect
  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Fetch categories with subcategories
  useEffect(() => {
    const loadCategories = async () => {
      try {
        const res = await apiRequest('/categories');
        if (res.success && res.data) {
          setCategories(res.data);
        }
      } catch (err) {
        console.warn('Could not load categories in Navbar', err);
      }
    };
    loadCategories();
  }, []);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/shop?search=${encodeURIComponent(searchQuery.trim())}`);
      setSearchOpen(false);
      setSearchQuery('');
      setMobileDrawerOpen(false);
    }
  };

  const whatsappLink = `https://wa.me/${(settings.whatsapp_number || '+94766851230').replace(/[^0-9]/g, '')}?text=${encodeURIComponent(
    settings.whatsapp_greeting || 'Hello Chandra Furniture! I am browsing your showroom collection.'
  )}`;

  return (
    <header className="sticky top-0 z-40 w-full transition-all duration-300">
      {/* 1. TOP ANNOUNCEMENT / CONTACT BAR */}
      <div className="bg-charcoal-950 text-cream-200 text-xs py-2 px-4 border-b border-white/5">
        <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-2">
          {/* Showroom Details */}
          <div className="hidden sm:flex items-center gap-6">
            <a
              href={`tel:${settings.phone_number || '+94766851230'}`}
              className="flex items-center gap-1.5 hover:text-white transition-colors"
            >
              <Phone className="w-3.5 h-3.5 text-wood-400" />
              <span>{settings.phone_number || '+94 76 685 1230'}</span>
            </a>
            <a
              href={`mailto:${settings.email || 'hello@chandrafurniture.com'}`}
              className="flex items-center gap-1.5 hover:text-white transition-colors"
            >
              <Mail className="w-3.5 h-3.5 text-wood-400" />
              <span>{settings.email || 'hello@chandrafurniture.com'}</span>
            </a>
            <div className="hidden lg:flex items-center gap-1.5 text-cream-300/70">
              <MapPin className="w-3.5 h-3.5 text-wood-400" />
              <span className="truncate max-w-xs">{settings.address || 'Deniyaya Road, Akuressa'}</span>
            </div>
          </div>

          {/* Quick Notice & WhatsApp */}
          <div className="w-full sm:w-auto flex items-center justify-between sm:justify-end gap-4">
            <span className="text-brass-400 font-medium tracking-wide flex items-center gap-1">
              <Sparkles className="w-3 h-3" /> 10-Year Showroom Woodcraft Guarantee
            </span>
            <a
              href={whatsappLink}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-1 text-emerald-400 hover:text-emerald-300 font-medium transition-colors"
            >
              <MessageCircle className="w-3.5 h-3.5" />
              <span>WhatsApp Us</span>
            </a>
          </div>
        </div>
      </div>

      {/* 2. MAIN NAVIGATION BAR */}
      <nav
        className={`w-full transition-all duration-300 ${
          isScrolled
            ? 'bg-cream-50/95 backdrop-blur-md shadow-md py-3.5 border-b border-wood-200/50'
            : 'bg-cream-50 py-5 border-b border-wood-200/40'
        }`}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-between">
          {/* Mobile Menu Button */}
          <button
            onClick={() => setMobileDrawerOpen(true)}
            className="lg:hidden p-2 rounded-xl text-charcoal-900 hover:bg-wood-100 transition-colors"
            aria-label="Open navigation menu"
          >
            <Menu className="w-6 h-6" />
          </button>

          {/* Brand Logo */}
          <Link to="/" className="flex flex-col items-start select-none group">
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-wood-600 group-hover:scale-125 transition-transform" />
              <span className="font-serif text-2xl sm:text-3xl font-bold tracking-tight text-charcoal-950">
                CHANDRA
              </span>
            </div>
            <span className="text-[10px] sm:text-xs uppercase tracking-[0.28em] text-wood-600 font-medium pl-4 -mt-1">
              Furniture Showroom
            </span>
          </Link>

          {/* Desktop Navigation Links */}
          <div className="hidden lg:flex items-center gap-1 xl:gap-2">
            <NavLink
              to="/"
              className={({ isActive }) =>
                `px-3 py-2 text-sm font-medium tracking-wide rounded-lg transition-colors ${
                  isActive ? 'text-wood-700 bg-wood-100/60 font-semibold' : 'text-charcoal-800 hover:text-wood-700'
                }`
              }
            >
              Home
            </NavLink>

            {/* Shop by Category (Mega Menu Trigger) */}
            <div
              className="relative"
              onMouseEnter={() => setMegaMenuOpen(true)}
              onMouseLeave={() => setMegaMenuOpen(false)}
            >
              <button
                onClick={() => setMegaMenuOpen(!megaMenuOpen)}
                className={`flex items-center gap-1.5 px-3 py-2 text-sm font-medium tracking-wide rounded-lg transition-colors ${
                  megaMenuOpen ? 'text-wood-700 bg-wood-100/60' : 'text-charcoal-800 hover:text-wood-700'
                }`}
              >
                <span>Shop by Category</span>
                <ChevronDown
                  className={`w-4 h-4 transition-transform duration-200 ${megaMenuOpen ? 'rotate-180' : ''}`}
                />
              </button>

              {/* MEGA MENU DROPDOWN */}
              <AnimatePresence>
                {megaMenuOpen && (
                  <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 8 }}
                    transition={{ duration: 0.2 }}
                    className="absolute left-1/2 -translate-x-1/2 top-full mt-2 w-[850px] max-w-[95vw] rounded-2xl bg-cream-50 p-6 shadow-2xl border border-wood-200/80 z-50 glass-card"
                  >
                    <div className="grid grid-cols-3 gap-6">
                      {categories.map((cat) => (
                        <div key={cat.id} className="space-y-2">
                          <Link
                            to={`/shop?category=${cat.slug}`}
                            onClick={() => setMegaMenuOpen(false)}
                            className="font-serif text-base font-bold text-charcoal-900 hover:text-wood-600 transition-colors flex items-center justify-between group"
                          >
                            <span>{cat.name}</span>
                            <ArrowRight className="w-3.5 h-3.5 opacity-0 group-hover:opacity-100 -translate-x-1 group-hover:translate-x-0 transition-all text-wood-600" />
                          </Link>
                          <ul className="space-y-1 pl-1">
                            {cat.subcategories?.map((sub) => (
                              <li key={sub.id}>
                                <Link
                                  to={`/shop?category=${cat.slug}&subcategory=${sub.slug}`}
                                  onClick={() => setMegaMenuOpen(false)}
                                  className="text-xs text-charcoal-800/80 hover:text-wood-700 hover:translate-x-1 inline-block transition-transform duration-150 py-0.5"
                                >
                                  {sub.name}
                                </Link>
                              </li>
                            ))}
                          </ul>
                        </div>
                      ))}
                    </div>

                    {/* Bottom Mega Menu Bar */}
                    <div className="mt-6 pt-4 border-t border-wood-200/60 flex items-center justify-between bg-wood-100/50 -mx-6 -mb-6 p-4 rounded-b-2xl">
                      <div className="flex items-center gap-2 text-xs text-wood-800 font-medium">
                        <Sparkles className="w-4 h-4 text-terracotta-500" />
                        <span>Can’t find your specific dimensions? We craft bespoke custom orders.</span>
                      </div>
                      <Link
                        to="/shop"
                        onClick={() => setMegaMenuOpen(false)}
                        className="text-xs font-semibold text-wood-700 hover:text-wood-900 flex items-center gap-1"
                      >
                        Browse All Furniture <ArrowRight className="w-3 h-3" />
                      </Link>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* AI Bedroom Set Builder (Key Feature Highlight) */}
            <NavLink
              to="/bedroom-builder"
              className={({ isActive }) =>
                `flex items-center gap-1.5 px-3 py-2 text-sm font-semibold tracking-wide rounded-lg transition-all ${
                  isActive
                    ? 'bg-wood-700 text-white shadow-sm'
                    : 'text-terracotta-600 hover:bg-terracotta-50 hover:text-terracotta-700'
                }`
              }
            >
              <Sparkles className="w-4 h-4 text-terracotta-500 fill-current" />
              <span>Bedroom Set Builder (AI)</span>
            </NavLink>

            {/* Offers */}
            <NavLink
              to="/offers"
              className={({ isActive }) =>
                `flex items-center gap-1 px-3 py-2 text-sm font-medium tracking-wide rounded-lg transition-colors ${
                  isActive ? 'text-wood-700 bg-wood-100/60 font-semibold' : 'text-charcoal-800 hover:text-wood-700'
                }`
              }
            >
              <Tag className="w-3.5 h-3.5 text-terracotta-500" />
              <span>Offers</span>
            </NavLink>

            {/* About Us */}
            <NavLink
              to="/about"
              className={({ isActive }) =>
                `px-3 py-2 text-sm font-medium tracking-wide rounded-lg transition-colors ${
                  isActive ? 'text-wood-700 bg-wood-100/60 font-semibold' : 'text-charcoal-800 hover:text-wood-700'
                }`
              }
            >
              About Us
            </NavLink>

            {/* Contact */}
            <NavLink
              to="/contact"
              className={({ isActive }) =>
                `px-3 py-2 text-sm font-medium tracking-wide rounded-lg transition-colors ${
                  isActive ? 'text-wood-700 bg-wood-100/60 font-semibold' : 'text-charcoal-800 hover:text-wood-700'
                }`
              }
            >
              Contact
            </NavLink>
          </div>

          {/* Right Action Icons: Search & Wishlist */}
          <div className="flex items-center gap-2 sm:gap-3">
            {/* Search Toggle */}
            <button
              onClick={() => setSearchOpen(!searchOpen)}
              className="p-2.5 rounded-full text-charcoal-800 hover:bg-wood-100/80 transition-colors"
              aria-label="Search catalog"
            >
              <Search className="w-5 h-5" />
            </button>

            {/* Wishlist Link with count badge */}
            <Link
              to="/wishlist"
              className="relative p-2.5 rounded-full text-charcoal-800 hover:bg-wood-100/80 transition-colors"
              aria-label="View saved items"
            >
              <Heart className="w-5 h-5" />
              {wishlist.length > 0 && (
                <span className="absolute top-1 right-1 flex h-4 w-4 items-center justify-center rounded-full bg-terracotta-500 text-[10px] font-bold text-white shadow-sm">
                  {wishlist.length}
                </span>
              )}
            </Link>

            {/* WhatsApp Showroom Direct Button (Desktop) */}
            <a
              href={whatsappLink}
              target="_blank"
              rel="noopener noreferrer"
              className="hidden md:flex items-center gap-2 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold tracking-wider uppercase transition-all shadow-sm hover:shadow-md active:scale-95"
            >
              <MessageCircle className="w-4 h-4 fill-current" />
              <span>Enquire</span>
            </a>
          </div>
        </div>

        {/* EXPANDABLE SEARCH BAR OVERLAY */}
        <AnimatePresence>
          {searchOpen && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              className="overflow-hidden border-t border-wood-200/50 bg-cream-100/90 px-4 py-3"
            >
              <form onSubmit={handleSearchSubmit} className="max-w-2xl mx-auto relative flex items-center">
                <Search className="absolute left-4 w-5 h-5 text-wood-600" />
                <input
                  type="text"
                  placeholder="Search by furniture name, material (teak, leather, velvet), or style..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  autoFocus
                  className="w-full pl-12 pr-24 py-3 rounded-xl bg-white border border-wood-200 text-sm text-charcoal-900 focus:outline-none focus:ring-2 focus:ring-wood-500 shadow-sm"
                />
                <button
                  type="submit"
                  className="absolute right-2 px-4 py-1.5 rounded-lg bg-wood-700 hover:bg-wood-800 text-white text-xs font-semibold transition-colors"
                >
                  Search
                </button>
              </form>
            </motion.div>
          )}
        </AnimatePresence>
      </nav>

      {/* 3. MOBILE NAVIGATION DRAWER */}
      <AnimatePresence>
        {mobileDrawerOpen && (
          <div className="fixed inset-0 z-50 lg:hidden">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setMobileDrawerOpen(false)}
              className="fixed inset-0 bg-charcoal-950/70 backdrop-blur-sm"
            />

            <motion.div
              initial={{ x: '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: '-100%' }}
              transition={{ type: 'spring', damping: 25, stiffness: 200 }}
              className="fixed inset-y-0 left-0 w-full max-w-xs bg-cream-50 p-6 shadow-2xl flex flex-col justify-between overflow-y-auto"
            >
              <div>
                <div className="flex items-center justify-between pb-5 border-b border-wood-200">
                  <div className="flex flex-col">
                    <span className="font-serif text-2xl font-bold text-charcoal-950">CHANDRA</span>
                    <span className="text-[10px] uppercase tracking-widest text-wood-600">Furniture Showroom</span>
                  </div>
                  <button
                    onClick={() => setMobileDrawerOpen(false)}
                    className="p-2 rounded-lg text-charcoal-800 hover:bg-wood-100"
                  >
                    <X className="w-6 h-6" />
                  </button>
                </div>

                <div className="py-6 space-y-4">
                  <NavLink
                    to="/"
                    onClick={() => setMobileDrawerOpen(false)}
                    className="block text-base font-medium text-charcoal-900 hover:text-wood-700"
                  >
                    Home
                  </NavLink>

                  <NavLink
                    to="/shop"
                    onClick={() => setMobileDrawerOpen(false)}
                    className="block text-base font-medium text-charcoal-900 hover:text-wood-700"
                  >
                    All Furniture Collection
                  </NavLink>

                  {/* Categories Accordion */}
                  <div className="space-y-2 pt-2 border-t border-wood-200/50">
                    <span className="text-xs font-semibold uppercase tracking-wider text-wood-600">
                      Categories
                    </span>
                    <div className="space-y-1.5 pl-2">
                      {categories.map((cat) => (
                        <Link
                          key={cat.id}
                          to={`/shop?category=${cat.slug}`}
                          onClick={() => setMobileDrawerOpen(false)}
                          className="block text-sm text-charcoal-800 hover:text-wood-600 py-1"
                        >
                          {cat.name}
                        </Link>
                      ))}
                    </div>
                  </div>

                  <div className="pt-2 border-t border-wood-200/50 space-y-3">
                    <NavLink
                      to="/bedroom-builder"
                      onClick={() => setMobileDrawerOpen(false)}
                      className="flex items-center gap-2 text-sm font-semibold text-terracotta-600 py-1"
                    >
                      <Sparkles className="w-4 h-4 fill-current" />
                      <span>AI Bedroom Set Builder</span>
                    </NavLink>

                    <NavLink
                      to="/offers"
                      onClick={() => setMobileDrawerOpen(false)}
                      className="flex items-center gap-2 text-sm font-medium text-charcoal-900 hover:text-wood-700 py-1"
                    >
                      <Tag className="w-4 h-4 text-terracotta-500" />
                      <span>Special Offers</span>
                    </NavLink>

                    <NavLink
                      to="/about"
                      onClick={() => setMobileDrawerOpen(false)}
                      className="block text-sm font-medium text-charcoal-900 hover:text-wood-700 py-1"
                    >
                      About Us
                    </NavLink>

                    <NavLink
                      to="/contact"
                      onClick={() => setMobileDrawerOpen(false)}
                      className="block text-sm font-medium text-charcoal-900 hover:text-wood-700 py-1"
                    >
                      Contact & Showroom Location
                    </NavLink>
                  </div>
                </div>
              </div>

              {/* Drawer Footer Contact */}
              <div className="pt-6 border-t border-wood-200">
                <a
                  href={whatsappLink}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center justify-center gap-2 w-full py-3 rounded-xl bg-emerald-600 text-white font-medium text-sm shadow-md"
                >
                  <MessageCircle className="w-4 h-4" />
                  Chat on WhatsApp
                </a>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </header>
  );
}
