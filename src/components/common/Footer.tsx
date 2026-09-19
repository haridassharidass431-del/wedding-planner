import React from 'react';
import { Link } from 'react-router-dom';
import { BrandLogo } from './BrandLogo';
import { Heart, ShieldCheck, MapPin, Sparkles } from 'lucide-react';
import { TAMIL_NADU_LOCATIONS } from '../../data/locations';

export const Footer: React.FC = () => {
  return (
    <footer className="bg-[#1d0233] text-white pt-16 pb-24 lg:pb-12 border-t border-plum-900/60 relative overflow-hidden">
      {/* Decorative subtle ambient lights */}
      <div className="absolute top-0 right-1/4 w-80 h-80 bg-plum-600/10 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-0 left-1/4 w-96 h-96 bg-gold-500/5 rounded-full blur-3xl pointer-events-none" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-10 mb-12">
          {/* Brand Col */}
          <div className="lg:col-span-2 space-y-4">
            <BrandLogo size="md" theme="dark" showTagline={true} />
            <p className="text-plum-200/80 text-sm leading-relaxed max-w-md">
              Haventra is a next-generation wedding technology platform designed to simplify venue discovery, date availability, and vendor bookings across Tamil Nadu.
            </p>
            <div className="flex items-center gap-2 text-xs text-gold-300/90 font-medium">
              <Sparkles className="w-4 h-4 text-gold-400 flex-shrink-0" />
              <span>Dedicated wedding halls & party hall marketplace</span>
            </div>

            {/* Tamil Nadu Region Pills */}
            <div className="pt-2">
              <span className="text-[11px] font-semibold text-plum-300 uppercase tracking-wider block mb-2">
                Tamil Nadu Service Regions (MVP Pilot)
              </span>
              <div className="flex flex-wrap gap-1.5">
                {TAMIL_NADU_LOCATIONS.map((loc) => (
                  <span
                    key={loc.id}
                    className="inline-flex items-center gap-1 text-[11px] bg-plum-900/80 border border-plum-700/50 text-plum-200 px-2.5 py-1 rounded-full"
                  >
                    <MapPin className="w-3 h-3 text-gold-400" />
                    <span>{loc.name}</span>
                  </span>
                ))}
              </div>
            </div>
          </div>

          {/* Quick Categories */}
          <div>
            <h4 className="text-sm font-bold uppercase tracking-wider text-gold-300 mb-4 font-display">
              Wedding Venues
            </h4>
            <ul className="space-y-2.5 text-sm text-plum-200/80">
              <li>
                <Link to="/wedding-halls" className="hover:text-white transition-colors">
                  Wedding Halls (Mandapams)
                </Link>
              </li>
              <li>
                <Link to="/party-halls" className="hover:text-white transition-colors">
                  Party Halls & Banquets
                </Link>
              </li>
              <li>
                <Link to="/wedding-halls?type=indoor" className="hover:text-white transition-colors">
                  Indoor AC Mandapams
                </Link>
              </li>
              <li>
                <Link to="/wedding-halls?type=both" className="hover:text-white transition-colors">
                  Lawn & Open-Air Venues
                </Link>
              </li>
              <li>
                <Link to="/explore" className="hover:text-white transition-colors">
                  Browse All Categories
                </Link>
              </li>
            </ul>
          </div>

          {/* Services */}
          <div>
            <h4 className="text-sm font-bold uppercase tracking-wider text-gold-300 mb-4 font-display">
              Wedding Services
            </h4>
            <ul className="space-y-2.5 text-sm text-plum-200/80">
              <li>
                <Link to="/category/catering" className="hover:text-white transition-colors">
                  Catering & Feasts
                </Link>
              </li>
              <li>
                <Link to="/category/photography" className="hover:text-white transition-colors">
                  Wedding Photography
                </Link>
              </li>
              <li>
                <Link to="/category/decoration" className="hover:text-white transition-colors">
                  Stage & Mandap Decor
                </Link>
              </li>
              <li>
                <Link to="/category/makeup" className="hover:text-white transition-colors">
                  Bridal Makeup & Grooming
                </Link>
              </li>
              <li>
                <Link to="/category/wedding-cars" className="hover:text-white transition-colors">
                  Wedding Cars & Transport
                </Link>
              </li>
            </ul>
          </div>

          {/* Platform & Roles */}
          <div>
            <h4 className="text-sm font-bold uppercase tracking-wider text-gold-300 mb-4 font-display">
              Portals & Testing
            </h4>
            <ul className="space-y-2.5 text-sm text-plum-200/80">
              <li>
                <Link to="/profile" className="hover:text-white transition-colors">
                  Customer Profile
                </Link>
              </li>
              <li>
                <Link to="/vendor" className="hover:text-white transition-colors">
                  Vendor Dashboard
                </Link>
              </li>
              <li>
                <Link to="/admin" className="hover:text-white transition-colors">
                  Admin Portal
                </Link>
              </li>
              <li>
                <Link to="/bookings" className="hover:text-white transition-colors">
                  Booking & Enquiries
                </Link>
              </li>
            </ul>
          </div>
        </div>

        {/* Demo Data Disclaimer Box */}
        <div className="p-4 rounded-2xl bg-plum-900/50 border border-plum-800/80 text-xs text-plum-200/90 leading-relaxed mb-8 flex flex-col sm:flex-row items-start sm:items-center gap-3">
          <div className="p-2 bg-amber-400/20 text-amber-300 rounded-xl flex-shrink-0">
            <ShieldCheck className="w-5 h-5" />
          </div>
          <div>
            <span className="font-bold text-white">MVP Demo Data Integrity Notice:</span>{' '}
            All vendors shown in this initial release are fictional sample entries configured for product review and date availability testing. No real customer contact numbers or simulated genuine reviews are represented.
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="pt-8 border-t border-plum-900/60 flex flex-col sm:flex-row items-center justify-between text-xs text-plum-300/70 gap-4">
          <p>© {new Date().getFullYear()} HAVENTRA Wedding Planner. All rights reserved.</p>
          <div className="flex items-center gap-1">
            <span>Crafted with</span>
            <Heart className="w-3.5 h-3.5 text-rose-400 fill-rose-400" />
            <span>for weddings in Tamil Nadu</span>
          </div>
        </div>
      </div>
    </footer>
  );
};
