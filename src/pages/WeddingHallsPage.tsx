import React, { useState, useMemo, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { FilterSidebar } from '../components/search/FilterSidebar';
import { MobileFilterDrawer } from '../components/search/MobileFilterDrawer';
import { VendorGrid } from '../components/vendor/VendorGrid';
import { vendorService } from '../services/vendorService';
import { FilterState, initialFilterState, countActiveFilters } from '../types/filter';
import { useLanguage } from '../context/LanguageContext';
import { 
  Building2, 
  SlidersHorizontal, 
  Sparkles, 
  MapPin, 
  Calendar, 
  Search, 
  X,
  RotateCcw
} from 'lucide-react';
import { formatDisplayDate } from '../utils/date';

export const WeddingHallsPage: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const [mobileFilterOpen, setMobileFilterOpen] = useState(false);
  const { t, language } = useLanguage();

  // Initialize filters strictly to 'wedding-hall'
  const [filters, setFilters] = useState<FilterState>(() => ({
    ...initialFilterState,
    category: 'wedding-hall',
    location: searchParams.get('location') || '',
    date: searchParams.get('date') || '2026-12-15',
    onlyAvailable: searchParams.get('available') === 'true',
  }));

  const activeFilterCount = countActiveFilters(filters);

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
            <span>{t('weddingHalls')}</span>
          </div>

          <h1 className="font-display text-3xl sm:text-4xl font-extrabold mb-2">
            {language === 'ta' ? 'திருமண மண்டபங்கள்' : 'Wedding Halls (Mandapams)'}
          </h1>
          <p className="text-sm sm:text-base text-plum-200/90 leading-relaxed">
            {language === 'ta'
              ? 'தமிழ்நாட்டின் பாரம்பரிய திருமண மண்டபங்கள், ஏசி மஹால்கள் மற்றும் நால்வர் மண்டபங்களை ஒப்பிட்டு முன்பதிவு செய்யுங்கள்.'
              : 'Find the right venue for your wedding. Compare spacious traditional mandapams, central AC convention halls, and lawn banquet venues across Tamil Nadu.'}
          </p>

          {/* Active criteria chips */}
          <div className="mt-4 flex flex-wrap items-center gap-2 text-xs">
            {filters.location && (
              <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-white/20 text-white">
                <MapPin className="w-3 h-3 text-gold-300" />
                <span>{filters.location}</span>
              </span>
            )}
            {filters.date && (
              <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-white/20 text-white">
                <Calendar className="w-3 h-3 text-gold-300" />
                <span>{formatDisplayDate(filters.date)}</span>
              </span>
            )}
            {filters.onlyAvailable && (
              <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-emerald-400/30 text-emerald-200 border border-emerald-400/40">
                <Sparkles className="w-3 h-3 text-emerald-300" />
                <span>{t('availableOnly')}</span>
              </span>
            )}
            {activeFilterCount > 0 && (
              <button
                type="button"
                onClick={handleResetFilters}
                className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-rose-500/20 text-rose-200 hover:bg-rose-500/30 transition-colors"
              >
                <RotateCcw className="w-3 h-3" />
                <span>{t('clearAll')} ({activeFilterCount})</span>
              </button>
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
          {/* SEARCH & FILTER CONTROLS BAR */}
          <div className="bg-white p-4 rounded-2xl border border-plum-100 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            {/* Search Input Box */}
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder={t('searchPlaceholder', 'Search wedding halls by name or location...')}
                value={filters.searchQuery || ''}
                onChange={(e) => setFilters({ ...filters, searchQuery: e.target.value })}
                className="w-full pl-9 pr-8 py-2.5 text-xs sm:text-sm bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:ring-2 focus:ring-plum-600 focus:outline-none font-medium"
              />
              {filters.searchQuery && (
                <button
                  type="button"
                  onClick={() => setFilters({ ...filters, searchQuery: '' })}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 p-1"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            <div className="flex items-center gap-2 justify-between sm:justify-end">
              {/* Visible Filter Button */}
              <button
                type="button"
                onClick={() => setMobileFilterOpen(true)}
                className="inline-flex items-center gap-2 px-4 py-2.5 bg-plum-50 hover:bg-plum-100 text-plum-900 rounded-xl text-xs sm:text-sm font-bold border border-plum-200 shadow-sm transition-all active:scale-95"
              >
                <SlidersHorizontal className="w-4 h-4 text-plum-700" />
                <span>{t('filter', 'Filter')}</span>
                {activeFilterCount > 0 && (
                  <span className="px-2 py-0.5 rounded-full bg-plum-900 text-white text-xs font-extrabold">
                    {activeFilterCount}
                  </span>
                )}
              </button>

              {/* Sort Dropdown */}
              <select
                value={filters.sortBy}
                onChange={(e) => setFilters({ ...filters, sortBy: e.target.value as any })}
                className="px-3 py-2.5 text-xs sm:text-sm font-semibold bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-1 focus:ring-plum-600 cursor-pointer"
              >
                <option value="recommended">{language === 'ta' ? 'பரிந்துரைக்கப்பட்டது' : 'Sort: Recommended'}</option>
                <option value="price-asc">{language === 'ta' ? 'விலை: குறைவு முதல் அதிகம்' : 'Price: Low to High'}</option>
                <option value="price-desc">{language === 'ta' ? 'விலை: அதிகம் முதல் குறைவு' : 'Price: High to Low'}</option>
                <option value="capacity-desc">{language === 'ta' ? 'அதிகக் கொள்ளளவு' : 'Capacity: Highest'}</option>
                <option value="rating-desc">{language === 'ta' ? 'மதிப்பீடு: அதிகம்' : 'Rating: Highest'}</option>
              </select>
            </div>
          </div>

          {/* Results Summary Header */}
          <div className="flex items-center justify-between text-xs text-slate-500 px-1">
            <span>
              {language === 'ta' ? 'காட்டப்படும் முடிவுகள்' : 'Showing'} <strong className="text-plum-950 font-bold">{weddingHalls.length}</strong> {t('weddingHalls')}
            </span>
            {activeFilterCount > 0 && (
              <button
                type="button"
                onClick={handleResetFilters}
                className="font-semibold text-rose-600 hover:text-rose-800 underline"
              >
                {t('clearAll')}
              </button>
            )}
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
        categoryMode="wedding-hall"
      />
    </div>
  );
};
