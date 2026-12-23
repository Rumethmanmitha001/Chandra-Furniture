import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { LogOut, ExternalLink, ShieldCheck, User } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

export default function SellerNavbar() {
  const { seller, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate('/seller-admin/login');
  };

  return (
    <header className="h-16 bg-charcoal-950 text-white border-b border-white/10 px-6 flex items-center justify-between sticky top-0 z-30">
      {/* Brand & Portal Label */}
      <div className="flex items-center gap-3">
        <span className="font-serif text-xl font-bold tracking-wider text-white">Chandra Furniture</span>
        <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-wood-700 text-cream-100 border border-wood-600">
          Seller Admin
        </span>
      </div>

      {/* Right Controls */}
      <div className="flex items-center gap-4">
        {/* Quick link to public website */}
        <Link
          to="/"
          target="_blank"
          className="hidden sm:flex items-center gap-1.5 text-xs text-cream-300 hover:text-white transition-colors"
        >
          <span>View Showroom</span>
          <ExternalLink className="w-3.5 h-3.5" />
        </Link>

        {/* Seller Info Badge */}
        <div className="flex items-center gap-2 pl-4 border-l border-white/10 text-xs">
          <div className="w-8 h-8 rounded-full bg-wood-700 flex items-center justify-center text-brass-300 font-bold">
            <User className="w-4 h-4" />
          </div>
          <div className="hidden md:block">
            <span className="block font-medium text-white leading-tight">
              {seller?.name || 'Rumeth Manmitha'}
            </span>
            <span className="text-[10px] text-cream-400/60 block">{seller?.email}</span>
          </div>
        </div>

        {/* Secure Logout */}
        <button
          onClick={handleLogout}
          title="Sign out of Seller Portal"
          className="p-2 rounded-xl text-cream-300 hover:text-red-400 hover:bg-white/5 transition-colors"
        >
          <LogOut className="w-4 h-4" />
        </button>
      </div>
    </header>
  );
}
