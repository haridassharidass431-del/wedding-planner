import React, { useState, useMemo, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { FilterSidebar } from '../components/search/FilterSidebar';
import { MobileFilterDrawer } from '../components/search/MobileFilterDrawer';
import { VendorGrid } from '../components/vendor/VendorGrid';
import { vendorService } from '../services/vendorService';
import { FilterState, initialFilterState } from '../types/filter';
import { Building2, SlidersHorizontal, Sparkles, MapPin, Calendar } from 'lucide-react';
import { formatDisplayDate } from '../utils/date';

export const WeddingHallsPage: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const [mobileFilterOpen, setMobileFilterOpen] = useState(false);

  // Initialize filters strictly to 'wedding-hall'
  const [filters, setFilters] = useState<FilterState>(() => ({
    ...initialFilterState,
    category: 'wedding-hall',
    location: searchParams.get('location') || '',
    date: searchParams.get('date') || '2026-12-15',
    onlyAvailable: searchParams.get('available') === 'true',
  }));

  // Keep query params synchronized
  useEffect(() => {
    const loc = searchParams.get('location');
    const dt = searchParams.get('date');
    if (loc !== null || dt !== null) {
      setFilters(prev => ({
        ...prev,
        category: 'wedding-hall',
        location: loc ?? prev.location,
        date: dt ?? prev.date,
      }));
    }
  }, [searchParams]);

  // Compute filtered list strictly for wedding halls
  const weddingHalls = useMemo(() => {
    return vendorService.filter({
      ...filters,
      category: 'wedding-hall', // strictly enforced
    });
  }, [filters]);

  const handleResetFilters = () => {
    setFilters({
      ...initialFilterState,
      category: 'wedding-hall',
      date: '2026-12-15',
    });
    setSearchParams({});
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Header Banner */}
      <div className="bg-gradient-to-r from-plum-950 via-plum-900 to-[#2c0342] rounded-3xl p-6 sm:p-10 text-white shadow-lg relative overflow-hidden">
        <div className="relative z-10 max-w-2xl">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/10 text-gold-300 text-xs font-semibold backdrop-blur-sm border border-white/15 mb-3">
            <Building2 className="w-3.5 h-3.5 text-gold-400" />
            <span>Dedicated Category View</span>
          </div>

          <h1 className="font-display text-3xl sm:text-4xl font-extrabold mb-2">
            Wedding Halls (Mandapams)
          </h1>
          <p className="text-sm sm:text-base text-plum-200/90 leading-relaxed">
            Find the right venue for your wedding. Compare spacious traditional mandapams, central AC convention halls, and lawn banquet venues across Tamil Nadu.
          </p>

          {/* Active criteria chips */}
          <div className="mt-4 flex flex-wrap items-center gap-2 text-xs">
            {filters.location && (
              <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-white/20 text-white">
                <MapPin className="w-3 h-3 text-gold-300" />
                <span>Location: {filters.location}</span>
              </span>
            )}
            {filters.date && (
              <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-white/20 text-white">
                <Calendar className="w-3 h-3 text-gold-300" />
                <span>Target Date: {formatDisplayDate(filters.date)}</span>
              </span>
            )}
            {filters.onlyAvailable && (
              <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-emerald-400/30 text-emerald-200 border border-emerald-400/40">
                <Sparkles className="w-3 h-3 text-emerald-300" />
                <span>Available Venues Only</span>
              </span>
            )}
          </div>
        </div>
      </div>

      {/* Main Content Layout: Sidebar + Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Desktop Sidebar (4 cols) */}
        <div className="hidden lg:block lg:col-span-4 sticky top-28">
          <FilterSidebar
            filters={filters}
            onChange={setFilters}
            onReset={handleResetFilters}
            totalResults={weddingHalls.length}
            categoryMode="wedding-hall"
          />
        </div>

        {/* Listings Section (8 cols) */}
        <div className="lg:col-span-8 space-y-5">
          {/* Controls bar (Sort + Mobile filter trigger) */}
          <div className="bg-white p-4 rounded-2xl border border-plum-100 shadow-sm flex items-center justify-between gap-4">
            <div className="text-xs sm:text-sm font-semibold text-slate-700">
              Showing <strong className="text-plum-950">{weddingHalls.length}</strong> Wedding Halls
            </div>

            <div className="flex items-center gap-2">
              {/* Mobile Filter Button */}
              <button
                onClick={() => setMobileFilterOpen(true)}
                className="lg:hidden inline-flex items-center gap-1.5 px-3 py-2 bg-plum-50 text-plum-900 rounded-xl text-xs font-bold border border-plum-200"
              >
                <SlidersHorizontal className="w-3.5 h-3.5" />
                <span>Filters ({weddingHalls.length})</span>
              </button>

              {/* Sort Dropdown */}
              <select
                value={filters.sortBy}
                onChange={(e) => setFilters({ ...filters, sortBy: e.target.value as any })}
                className="px-3 py-2 text-xs font-semibold bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-1 focus:ring-plum-600 cursor-pointer"
              >
                <option value="recommended">Sort: Recommended</option>
                <option value="price-asc">Price: Low to High</option>
                <option value="price-desc">Price: High to Low</option>
                <option value="capacity-desc">Capacity: Highest First</option>
                <option value="rating-desc">Rating: Highest First</option>
              </select>
            </div>
          </div>

          {/* Venues Grid */}
          <VendorGrid
            vendors={weddingHalls}
            targetDate={filters.date}
            onResetFilters={handleResetFilters}
          />
        </div>
      </div>

      {/* Mobile Filter Drawer */}
      <MobileFilterDrawer
        isOpen={mobileFilterOpen}
        onClose={() => setMobileFilterOpen(false)}
        filters={filters}
        onChange={setFilters}
        onReset={handleResetFilters}
        totalResults={weddingHalls.length}
      />
    </div>
  );
};
