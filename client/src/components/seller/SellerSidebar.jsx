import React from 'react';
import { NavLink } from 'react-router-dom';
import {
  LayoutDashboard,
  Boxes,
  PlusCircle,
  DollarSign,
  Tag,
  Receipt,
  BarChart3,
  ShieldCheck,
} from 'lucide-react';

const LINKS = [
  { to: '/seller-admin', label: 'Executive Dashboard', icon: LayoutDashboard, end: true },
  { to: '/seller-admin/inventory', label: 'Inventory & Stock', icon: Boxes },
  { to: '/seller-admin/add-item', label: 'Add New Item', icon: PlusCircle },
  { to: '/seller-admin/prices', label: 'Price Manager', icon: DollarSign },
  { to: '/seller-admin/orders', label: 'Sales & Orders', icon: Receipt },
  { to: '/seller-admin/discounts', label: 'Discount Scheduling', icon: Tag },
  { to: '/seller-admin/reports', label: 'Financial Reports', icon: BarChart3 },
];

export default function SellerSidebar() {
  return (
    <aside className="w-64 bg-charcoal-900 text-cream-200 border-r border-white/5 flex flex-col justify-between h-[calc(100vh-4rem)] sticky top-16 select-none">
      <div className="p-4 space-y-1">
        <span className="px-3 text-[10px] uppercase font-bold tracking-widest text-wood-400 block mb-3">
          Showroom Operations
        </span>

        {LINKS.map((link) => {
          const Icon = link.icon;
          return (
            <NavLink
              key={link.to}
              to={link.to}
              end={link.end}
              className={({ isActive }) =>
                `flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-medium tracking-wide transition-colors ${
                  isActive
                    ? 'bg-wood-700 text-white font-semibold shadow-sm'
                    : 'text-cream-300/70 hover:bg-white/5 hover:text-white'
                }`
              }
            >
              <Icon className="w-4 h-4 flex-shrink-0" />
              <span>{link.label}</span>
            </NavLink>
          );
        })}
      </div>

      {/* Security badge at bottom of sidebar */}
      <div className="p-4 border-t border-white/5">
        <div className="p-3 rounded-xl bg-charcoal-950/80 border border-white/5 text-[11px] text-cream-400/60 space-y-1">
          <div className="flex items-center gap-1.5 text-emerald-400 font-semibold text-xs">
            <ShieldCheck className="w-4 h-4" />
            <span>Encrypted Seller Session</span>
          </div>
          <p className="leading-relaxed">
            Rate-limited single-use OTP authentication with automatic inactivity logout.
          </p>
        </div>
      </div>
    </aside>
  );
}
