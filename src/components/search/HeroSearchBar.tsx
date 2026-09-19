import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { MapPin, Calendar, Layers, Search, Sparkles } from 'lucide-react';
import { TAMIL_NADU_LOCATIONS } from '../../data/locations';
import { CATEGORIES } from '../../data/categories';
import { ServiceCategory } from '../../types/vendor';

interface HeroSearchBarProps {
  initialLocation?: string;
  initialDate?: string;
  initialCategory?: string;
  onSearch?: (loc: string, date: string, cat: string) => void;
  className?: string;
}

export const HeroSearchBar: React.FC<HeroSearchBarProps> = ({
  initialLocation = '',
  initialDate = '2026-12-15', // Default to requested demo testing date
  initialCategory = 'wedding-hall',
  onSearch,
  className = ''
}) => {
  const [location, setLocation] = useState(initialLocation);
  const [date, setDate] = useState(initialDate);
  const [category, setCategory] = useState(initialCategory);
  const navigate = useNavigate();

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();

    if (onSearch) {
      onSearch(location, date, category);
      return;
    }

    // Build navigation URL
    const params = new URLSearchParams();
    if (location) params.set('location', location);
    if (date) params.set('date', date);

    if (category === 'wedding-hall') {
      navigate(`/wedding-halls?${params.toString()}`);
    } else if (category === 'party-hall') {
      navigate(`/party-halls?${params.toString()}`);
    } else if (category && category !== 'all') {
      navigate(`/category/${category}?${params.toString()}`);
    } else {
      navigate(`/explore?${params.toString()}`);
    }
  };

  const handleQuickPreset = (presetLoc: string, presetDate: string, presetCat: string) => {
    setLocation(presetLoc);
    setDate(presetDate);
    setCategory(presetCat);
  };

  return (
    <div className={`w-full max-w-4xl mx-auto ${className}`}>
      {/* Search Container Card */}
      <div className="bg-white rounded-3xl p-3 sm:p-4 shadow-2xl shadow-plum-950/10 border border-plum-100">
        <form onSubmit={handleSearch} className="grid grid-cols-1 md:grid-cols-12 gap-2.5 sm:gap-3 items-center">
          
          {/* Location Picker */}
          <div className="md:col-span-4 flex items-center gap-3 px-4 py-3 bg-slate-50 hover:bg-plum-50/40 rounded-2xl border border-slate-200/80 transition-all focus-within:border-plum-600 focus-within:ring-2 focus-within:ring-plum-600/20">
            <div className="p-2 rounded-xl bg-plum-100 text-plum-900 flex-shrink-0">
              <MapPin className="w-4 h-4" />
            </div>
            <div className="flex-1 min-w-0">
              <label htmlFor="search-location" className="block text-[10px] font-bold uppercase tracking-wider text-slate-400">
                Location
              </label>
              <select
                id="search-location"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                className="w-full bg-transparent text-sm font-semibold text-slate-800 focus:outline-none cursor-pointer truncate"
              >
                <option value="">All Tamil Nadu Locations</option>
                {TAMIL_NADU_LOCATIONS.map((loc) => (
                  <option key={loc.id} value={loc.name}>
                    {loc.name} {loc.district ? `(${loc.district})` : ''}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Wedding Date Picker */}
          <div className="md:col-span-3 flex items-center gap-3 px-4 py-3 bg-slate-50 hover:bg-plum-50/40 rounded-2xl border border-slate-200/80 transition-all focus-within:border-plum-600 focus-within:ring-2 focus-within:ring-plum-600/20">
            <div className="p-2 rounded-xl bg-gold-100 text-gold-900 flex-shrink-0">
              <Calendar className="w-4 h-4" />
            </div>
            <div className="flex-1 min-w-0">
              <label htmlFor="search-date" className="block text-[10px] font-bold uppercase tracking-wider text-slate-400">
                Wedding Date
              </label>
              <input
                id="search-date"
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="w-full bg-transparent text-sm font-semibold text-slate-800 focus:outline-none cursor-pointer"
              />
            </div>
          </div>

          {/* Service Category Picker */}
          <div className="md:col-span-3 flex items-center gap-3 px-4 py-3 bg-slate-50 hover:bg-plum-50/40 rounded-2xl border border-slate-200/80 transition-all focus-within:border-plum-600 focus-within:ring-2 focus-within:ring-plum-600/20">
            <div className="p-2 rounded-xl bg-plum-100 text-plum-900 flex-shrink-0">
              <Layers className="w-4 h-4" />
            </div>
            <div className="flex-1 min-w-0">
              <label htmlFor="search-category" className="block text-[10px] font-bold uppercase tracking-wider text-slate-400">
                Service Category
              </label>
              <select
                id="search-category"
                value={category}
                onChange={(e) => setCategory(e.target.value as ServiceCategory)}
                className="w-full bg-transparent text-sm font-semibold text-slate-800 focus:outline-none cursor-pointer truncate"
              >
                <option value="wedding-hall">Wedding Hall</option>
                <option value="party-hall">Party Hall</option>
                <option value="catering">Catering</option>
                <option value="photography">Photography</option>
                <option value="decoration">Decoration</option>
                <option value="makeup">Makeup & Beauty</option>
                <option value="wedding-cars">Wedding Cars</option>
                <option value="all">All Services</option>
              </select>
            </div>
          </div>

          {/* Search Button */}
          <div className="md:col-span-2">
            <button
              type="submit"
              className="w-full h-14 flex items-center justify-center gap-2 bg-gradient-to-r from-plum-900 to-plum-950 hover:from-plum-950 hover:to-plum-900 text-white font-bold text-sm rounded-2xl shadow-lg shadow-plum-950/20 hover:shadow-xl transition-all active:scale-95"
            >
              <Search className="w-4 h-4" />
              <span>Search</span>
            </button>
          </div>
        </form>
      </div>

      {/* Suggested Quick Test Query Pill */}
      <div className="mt-3 flex flex-wrap items-center justify-center gap-2 text-xs text-slate-500">
        <span className="flex items-center gap-1 font-medium text-plum-900">
          <Sparkles className="w-3.5 h-3.5 text-gold-500" />
          Quick Test:
        </span>
        <button
          type="button"
          onClick={() => handleQuickPreset('Thiruvarur', '2026-12-15', 'wedding-hall')}
          className="px-3 py-1 bg-white hover:bg-plum-50 text-plum-900 font-medium rounded-full border border-plum-200 shadow-sm transition-colors"
        >
          Thiruvarur • 15 Dec 2026 • Wedding Hall
        </button>
        <button
          type="button"
          onClick={() => handleQuickPreset('Thanjavur', '2026-12-15', 'party-hall')}
          className="px-3 py-1 bg-white hover:bg-gold-50 text-gold-900 font-medium rounded-full border border-gold-200 shadow-sm transition-colors"
        >
          Thanjavur • 15 Dec 2026 • Party Hall
        </button>
      </div>
    </div>
  );
};
