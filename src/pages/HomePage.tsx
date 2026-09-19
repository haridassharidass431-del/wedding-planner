import React from 'react';
import { Link } from 'react-router-dom';
import { HeroSearchBar } from '../components/search/HeroSearchBar';
import { CATEGORIES } from '../data/categories';
import { vendorService } from '../services/vendorService';
import { VendorCard } from '../components/vendor/VendorCard';
import { 
  Building2, 
  PartyPopper, 
  Sparkles, 
  CalendarCheck2, 
  ShieldCheck, 
  ArrowRight,
  MapPin,
  CheckCircle2
} from 'lucide-react';
import { TAMIL_NADU_LOCATIONS } from '../data/locations';

export const HomePage: React.FC = () => {
  const allVendors = vendorService.getAll();
  const featuredVenues = allVendors.filter(v => v.featured).slice(0, 4);
  const sampleHalls = allVendors.filter(v => v.category === 'wedding-hall').slice(0, 3);

  return (
    <div className="space-y-16 pb-12">
      {/* 1. HERO SECTION */}
      <section className="relative pt-12 pb-20 overflow-hidden bg-gradient-to-b from-plum-50/60 via-white to-white">
        {/* Subtle decorative background circles */}
        <div className="absolute top-0 right-1/3 w-96 h-96 bg-plum-200/20 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute top-10 left-10 w-72 h-72 bg-gold-200/20 rounded-full blur-3xl pointer-events-none" />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 text-center">
          {/* Badge */}
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-plum-100 text-plum-900 border border-plum-200 text-xs font-semibold mb-6 shadow-sm">
            <Sparkles className="w-3.5 h-3.5 text-gold-600" />
            <span>Tamil Nadu's First Smart Wedding Platform</span>
          </div>

          {/* Main Headline */}
          <h1 className="font-display text-4xl sm:text-6xl font-extrabold text-slate-900 tracking-tight leading-[1.15] max-w-4xl mx-auto mb-5">
            Plan Your Wedding, <br className="hidden sm:inline" />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-plum-950 via-plum-800 to-plum-900">
              All in One Place
            </span>
          </h1>

          {/* Supporting Text */}
          <p className="text-base sm:text-xl text-slate-600 max-w-2xl mx-auto mb-10 font-normal leading-relaxed">
            Discover, compare and plan wedding services with Haventra. Check real-time date availability for mandapams and banquets across Tamil Nadu.
          </p>

          {/* Main Search Bar Component */}
          <HeroSearchBar className="mb-8" />

          {/* Quick Stats / Highlights */}
          <div className="flex flex-wrap items-center justify-center gap-6 sm:gap-12 pt-4 text-xs font-medium text-slate-500">
            <div className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-600" />
              <span>Smart Date Availability</span>
            </div>
            <div className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-600" />
              <span>Transparent Starting Prices</span>
            </div>
            <div className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-600" />
              <span>Thiruvarur • Thanjavur • Nagai • Mayiladuthurai</span>
            </div>
          </div>
        </div>
      </section>

      {/* 2. SERVICE CATEGORIES SECTION */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between mb-8">
          <div>
            <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-widest text-plum-700 mb-1">
              <Sparkles className="w-3.5 h-3.5 text-gold-500" />
              <span>Explore Categories</span>
            </div>
            <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-slate-900">
              Everything for Your Wedding
            </h2>
            <p className="text-sm text-slate-500 mt-1">
              Click any category to filter exclusively for those services.
            </p>
          </div>

          <Link
            to="/explore"
            className="mt-4 sm:mt-0 inline-flex items-center gap-1 text-sm font-bold text-plum-700 hover:text-plum-950 transition-colors"
          >
            <span>View All Categories</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        {/* Categories Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3.5 sm:gap-4">
          {CATEGORIES.map((cat) => {
            return (
              <Link
                key={cat.id}
                to={cat.route}
                className="group relative bg-white rounded-2xl border border-plum-100 hover:border-plum-300 p-3 sm:p-4 shadow-sm hover:shadow-hover transition-all duration-300 flex flex-col items-center text-center overflow-hidden"
              >
                {/* Visual Image Banner */}
                <div className="w-full aspect-[4/3] rounded-xl overflow-hidden mb-3 bg-slate-100 relative">
                  <img
                    src={cat.image}
                    alt={cat.name}
                    className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                  />
                  {cat.isMVPFocus && (
                    <span className="absolute top-2 left-2 px-2 py-0.5 rounded-full text-[9px] font-extrabold tracking-wider uppercase bg-plum-950/80 text-gold-300 backdrop-blur-sm">
                      MVP Focus
                    </span>
                  )}
                </div>

                <h3 className="font-display font-bold text-sm text-slate-900 group-hover:text-plum-900 transition-colors mb-0.5">
                  {cat.name}
                </h3>
                {cat.nameTa && (
                  <span className="text-[11px] text-slate-400 font-medium line-clamp-1">
                    {cat.nameTa}
                  </span>
                )}
              </Link>
            );
          })}
        </div>
      </section>

      {/* 3. DEDICATED MVP SPOTLIGHT: WEDDING HALLS VS PARTY HALLS */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Wedding Hall Card */}
          <div className="relative rounded-3xl p-8 overflow-hidden bg-gradient-to-br from-plum-950 via-plum-900 to-[#29033f] text-white shadow-xl flex flex-col justify-between">
            <div className="relative z-10">
              <div className="w-12 h-12 rounded-2xl bg-white/10 backdrop-blur-md flex items-center justify-center mb-5 text-gold-300 border border-white/10">
                <Building2 className="w-6 h-6" />
              </div>
              <span className="text-xs font-bold uppercase tracking-widest text-gold-300">
                Category 01
              </span>
              <h3 className="font-display text-2xl sm:text-3xl font-bold mt-1 mb-3">
                Wedding Halls (Mandapams)
              </h3>
              <p className="text-plum-200/90 text-sm leading-relaxed mb-6">
                Discover grand traditional and contemporary wedding mandapams in Thiruvarur, Thanjavur, and Mayiladuthurai with seating up to 2,000 guests, banana-leaf dining, and AC guest suites.
              </p>
            </div>

            <div className="relative z-10">
              <Link
                to="/wedding-halls"
                className="inline-flex items-center gap-2 px-6 py-3 rounded-2xl bg-white text-plum-950 font-bold text-sm shadow-md hover:bg-gold-50 transition-all active:scale-95"
              >
                <span>Browse Wedding Halls Only</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>

            {/* Decorative background visual */}
            <div className="absolute right-0 bottom-0 w-1/2 h-full opacity-15 pointer-events-none">
              <img
                src="https://images.unsplash.com/photo-1519167758481-83f550bb49b3?auto=format&fit=crop&w=800&q=80"
                alt="Hall"
                className="w-full h-full object-cover"
              />
            </div>
          </div>

          {/* Party Hall Card */}
          <div className="relative rounded-3xl p-8 overflow-hidden bg-gradient-to-br from-[#3b0764] via-[#4a127a] to-[#250242] text-white shadow-xl flex flex-col justify-between">
            <div className="relative z-10">
              <div className="w-12 h-12 rounded-2xl bg-white/10 backdrop-blur-md flex items-center justify-center mb-5 text-gold-300 border border-white/10">
                <PartyPopper className="w-6 h-6" />
              </div>
              <span className="text-xs font-bold uppercase tracking-widest text-gold-300">
                Category 02
              </span>
              <h3 className="font-display text-2xl sm:text-3xl font-bold mt-1 mb-3">
                Party Halls & Banquets
              </h3>
              <p className="text-plum-200/90 text-sm leading-relaxed mb-6">
                Intimate boutique banquet halls and rooftop party venues tailored for engagements, sangeet ceremonies, receptions, and family betrothals for 100 to 400 guests.
              </p>
            </div>

            <div className="relative z-10">
              <Link
                to="/party-halls"
                className="inline-flex items-center gap-2 px-6 py-3 rounded-2xl bg-gold-400 text-plum-950 font-bold text-sm shadow-md hover:bg-gold-300 transition-all active:scale-95"
              >
                <span>Browse Party Halls Only</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>

            {/* Decorative background visual */}
            <div className="absolute right-0 bottom-0 w-1/2 h-full opacity-15 pointer-events-none">
              <img
                src="https://images.unsplash.com/photo-1511795409834-ef04bbd61622?auto=format&fit=crop&w=800&q=80"
                alt="Party"
                className="w-full h-full object-cover"
              />
            </div>
          </div>
        </div>
      </section>

      {/* 4. FEATURED DEMO VENUES */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between mb-8">
          <div>
            <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-widest text-plum-700 mb-1">
              <Sparkles className="w-3.5 h-3.5 text-gold-500" />
              <span>Handpicked Demo Venues</span>
            </div>
            <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-slate-900">
              Featured Venues in Tamil Nadu
            </h2>
            <p className="text-sm text-slate-500 mt-1">
              Realistic demo listings configured for testing date availability and booking enquiries.
            </p>
          </div>

          <Link
            to="/wedding-halls"
            className="mt-4 sm:mt-0 inline-flex items-center gap-1 text-sm font-bold text-plum-700 hover:text-plum-950 transition-colors"
          >
            <span>Explore All Venues</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {sampleHalls.map((vendor) => (
            <VendorCard key={vendor.id} vendor={vendor} targetDate="2026-12-15" />
          ))}
        </div>
      </section>

      {/* 5. HOW HAVENTRA WORKS */}
      <section className="bg-plum-50/70 border-y border-plum-100 py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <span className="text-xs font-bold uppercase tracking-widest text-plum-700 block mb-2">
            Simple 3-Step Process
          </span>
          <h2 className="font-display text-2xl sm:text-4xl font-extrabold text-slate-900 mb-4">
            How Haventra Simplifies Your Wedding Planning
          </h2>
          <p className="text-sm text-slate-600 max-w-xl mx-auto mb-12">
            No more endless phone calls or unconfirmed dates. Check live venue availability with complete transparency.
          </p>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="bg-white p-6 rounded-3xl border border-plum-100 shadow-sm text-left relative">
              <div className="w-12 h-12 rounded-2xl bg-plum-100 text-plum-900 font-display font-bold text-xl flex items-center justify-center mb-4">
                1
              </div>
              <h3 className="font-display font-bold text-lg text-slate-900 mb-2">
                Search & Filter
              </h3>
              <p className="text-xs text-slate-500 leading-relaxed">
                Filter by your town (e.g., Thiruvarur), event date, guest capacity, and budget to view matching venues.
              </p>
            </div>

            <div className="bg-white p-6 rounded-3xl border border-plum-100 shadow-sm text-left relative">
              <div className="w-12 h-12 rounded-2xl bg-gold-100 text-gold-900 font-display font-bold text-xl flex items-center justify-center mb-4">
                2
              </div>
              <h3 className="font-display font-bold text-lg text-slate-900 mb-2">
                Smart Date Check
              </h3>
              <p className="text-xs text-slate-500 leading-relaxed">
                Toggle "Show Available Only" to instantly hide halls that are already booked or blocked on your target date.
              </p>
            </div>

            <div className="bg-white p-6 rounded-3xl border border-plum-100 shadow-sm text-left relative">
              <div className="w-12 h-12 rounded-2xl bg-emerald-100 text-emerald-900 font-display font-bold text-xl flex items-center justify-center mb-4">
                3
              </div>
              <h3 className="font-display font-bold text-lg text-slate-900 mb-2">
                Send Direct Enquiry
              </h3>
              <p className="text-xs text-slate-500 leading-relaxed">
                Submit an instant booking enquiry directly to the venue coordinator and track its progress in your profile.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 6. REGIONAL PILOT DESTINATIONS */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-gradient-to-r from-plum-950 via-plum-900 to-plum-950 rounded-3xl p-8 sm:p-12 text-white shadow-xl relative overflow-hidden">
          <div className="relative z-10 max-w-2xl">
            <span className="text-xs font-bold uppercase tracking-wider text-gold-300 block mb-2">
              Regional Pilot Hubs
            </span>
            <h2 className="font-display text-2xl sm:text-4xl font-extrabold mb-4">
              Explore Wedding Venues Across Cauvery Delta
            </h2>
            <p className="text-sm text-plum-200/90 leading-relaxed mb-6">
              Our initial MVP focuses on providing verified demo mandapams and banquets across primary cultural centers in Tamil Nadu.
            </p>

            <div className="flex flex-wrap gap-2.5">
              {TAMIL_NADU_LOCATIONS.map((loc) => (
                <Link
                  key={loc.id}
                  to={`/wedding-halls?location=${encodeURIComponent(loc.name)}`}
                  className="px-4 py-2 bg-white/10 hover:bg-white/20 text-white rounded-xl text-xs font-semibold backdrop-blur-sm border border-white/10 transition-all"
                >
                  {loc.name} Venues →
                </Link>
              ))}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
