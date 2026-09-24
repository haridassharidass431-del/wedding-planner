import React from 'react';
import { FilterState, countActiveFilters } from '../../types/filter';
import { TAMIL_NADU_LOCATIONS } from '../../data/locations';
import { useLanguage } from '../../context/LanguageContext';
import { 
  Calendar, 
  MapPin, 
  RotateCcw, 
  Sparkles, 
  DollarSign, 
  Users, 
  Star,
  Camera,
  Utensils,
  Palette,
  Building,
  Check
} from 'lucide-react';
import { formatINR } from '../../utils/currency';

interface FilterSidebarProps {
  filters: FilterState;
  onChange: (updated: FilterState) => void;
  onReset: () => void;
  totalResults: number;
  categoryMode?: 'wedding-hall' | 'party-hall' | 'catering' | 'photography' | 'decoration' | 'general';
  onApply?: () => void;
}

export const FilterSidebar: React.FC<FilterSidebarProps> = ({
  filters,
  onChange,
  onReset,
  totalResults,
  categoryMode = 'wedding-hall',
  onApply,
}) => {
  const { t, language } = useLanguage();
  const activeCount = countActiveFilters(filters);

  const updateFilter = <K extends keyof FilterState>(key: K, value: FilterState[K]) => {
    onChange({ ...filters, [key]: value });
  };

  const isHalls = categoryMode === 'wedding-hall' || categoryMode === 'party-hall' || (categoryMode === 'general' && (filters.category === 'wedding-hall' || filters.category === 'party-hall'));
  const isPhoto = categoryMode === 'photography' || (categoryMode === 'general' && filters.category === 'photography');
  const isCatering = categoryMode === 'catering' || (categoryMode === 'general' && filters.category === 'catering');
  const isDecor = categoryMode === 'decoration' || (categoryMode === 'general' && filters.category === 'decoration');

  return (
    <aside className="w-full bg-white rounded-3xl border border-plum-100 p-5 shadow-sm space-y-6">
      {/* Top Header */}
      <div className="flex items-center justify-between pb-4 border-b border-slate-100">
        <div>
          <h3 className="font-display font-bold text-lg text-plum-950 flex items-center gap-2">
            <span>{t('filters', 'Filters')}</span>
            {activeCount > 0 && (
              <span className="text-xs font-bold px-2 py-0.5 rounded-full bg-plum-900 text-white">
                {activeCount}
              </span>
            )}
            <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-plum-100 text-plum-800">
              {totalResults} {t('showingResults', 'Results')}
            </span>
          </h3>
          <p className="text-xs text-slate-500">
            {language === 'ta' ? 'தேர்ந்தெடுத்த வகைக்கு ஏற்ற வடிகட்டிகள்' : 'Tailored filters for selected category'}
          </p>
        </div>

        <button
          type="button"
          onClick={onReset}
          className="inline-flex items-center gap-1 text-xs font-semibold text-plum-700 hover:text-plum-950 transition-colors"
          title="Clear all filters"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span>{t('clearAll', 'Clear All')}</span>
        </button>
      </div>

      {/* 1. LOCATION FILTER (All Categories) */}
      <div className="space-y-2">
        <label className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-slate-500">
          <MapPin className="w-3.5 h-3.5 text-plum-600" />
          <span>{t('location', 'Location')}</span>
        </label>
        <select
          value={filters.location}
          onChange={(e) => updateFilter('location', e.target.value)}
          className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-plum-600 focus:outline-none cursor-pointer font-medium"
        >
          <option value="">{t('allLocations', 'All Locations')}</option>
          {TAMIL_NADU_LOCATIONS.map((loc) => (
            <option key={loc.id} value={loc.name}>
              {language === 'ta' && loc.nameTa ? `${loc.nameTa} (${loc.name})` : `${loc.name} (${loc.district})`}
            </option>
          ))}
        </select>
      </div>

      {/* 2. DATE AVAILABILITY (Halls & General) */}
      <div className="bg-gradient-to-br from-plum-50/90 to-gold-50/50 p-4 rounded-2xl border border-plum-100 space-y-3">
        <div className="flex items-center gap-2">
          <Calendar className="w-4 h-4 text-plum-700" />
          <h4 className="font-bold text-xs uppercase tracking-wider text-plum-900">
            {t('availability', 'Date Availability')}
          </h4>
        </div>

        <div>
          <label className="block text-[11px] font-medium text-slate-600 mb-1">
            {t('targetDate', 'Target Wedding / Event Date')}
          </label>
          <input
            type="date"
            value={filters.date}
            onChange={(e) => updateFilter('date', e.target.value)}
            className="w-full px-3 py-2 text-sm bg-white border border-plum-200 rounded-xl focus:ring-2 focus:ring-plum-600 focus:outline-none"
          />
        </div>

        <label className="flex items-start gap-2.5 p-2 rounded-xl bg-white/90 border border-plum-200/80 cursor-pointer select-none hover:bg-white transition-all">
          <input
            type="checkbox"
            checked={filters.onlyAvailable}
            onChange={(e) => updateFilter('onlyAvailable', e.target.checked)}
            className="w-4 h-4 mt-0.5 text-plum-800 rounded focus:ring-plum-600 cursor-pointer accent-plum-800"
          />
          <div className="text-xs">
            <span className="font-bold text-plum-950 block">{t('availableOnly', 'Show Available Only')}</span>
            <span className="text-[11px] text-slate-500">
              {language === 'ta' ? 'தேர்ந்தெடுத்த தேதியில் முன்பதிவு செய்யக் கிடைக்கின்றவை' : 'Only vendors available on selected date'}
            </span>
          </div>
        </label>
      </div>

      {/* 3. BUDGET / PRICE RANGE */}
      <div className="space-y-3 pt-2 border-t border-slate-100">
        <div className="flex items-center justify-between">
          <label className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-slate-500">
            <DollarSign className="w-3.5 h-3.5 text-gold-600" />
            <span>{t('budget', 'Budget / Starting Price')}</span>
          </label>
        </div>

        {/* Preset chips */}
        <div className="grid grid-cols-2 gap-1.5 text-xs">
          {[
            { id: 'all', label: t('allBudgets', 'All Budgets') },
            { id: '0-50000', label: 'Below ₹50,000' },
            { id: '50000-100000', label: '₹50k – ₹1 Lakh' },
            { id: '100000-200000', label: '₹1 Lakh – ₹2 Lakh' },
            { id: '200000-plus', label: 'Above ₹2 Lakh' },
            { id: 'custom', label: language === 'ta' ? 'சொந்த விலை' : 'Custom Range' },
          ].map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => updateFilter('pricePreset', item.id)}
              className={`px-2.5 py-1.5 rounded-xl border text-left font-medium transition-all ${
                filters.pricePreset === item.id
                  ? 'bg-plum-900 text-white border-plum-900 shadow-sm font-semibold'
                  : 'bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>

        {/* Custom Min / Max inputs */}
        {filters.pricePreset === 'custom' && (
          <div className="grid grid-cols-2 gap-2 pt-1">
            <div>
              <span className="text-[10px] text-slate-400">Min Price (₹)</span>
              <input
                type="number"
                placeholder="₹0"
                value={filters.minPrice ?? ''}
                onChange={(e) => updateFilter('minPrice', e.target.value ? Number(e.target.value) : undefined)}
                className="w-full px-2.5 py-1.5 text-xs border rounded-lg focus:ring-1 focus:ring-plum-600"
              />
            </div>
            <div>
              <span className="text-[10px] text-slate-400">Max Price (₹)</span>
              <input
                type="number"
                placeholder="₹3,00,000"
                value={filters.maxPrice ?? ''}
                onChange={(e) => updateFilter('maxPrice', e.target.value ? Number(e.target.value) : undefined)}
                className="w-full px-2.5 py-1.5 text-xs border rounded-lg focus:ring-1 focus:ring-plum-600"
              />
            </div>
          </div>
        )}
      </div>

      {/* 4. RATING FILTER */}
      <div className="space-y-2 pt-2 border-t border-slate-100">
        <label className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-slate-500">
          <Star className="w-3.5 h-3.5 text-amber-500" />
          <span>{t('rating', 'Customer Rating')}</span>
        </label>
        <div className="grid grid-cols-4 gap-1.5 text-xs">
          {[
            { value: undefined, label: t('anyRating', 'All') },
            { value: 4.0, label: '4.0★ +' },
            { value: 4.5, label: '4.5★ +' },
            { value: 4.8, label: '4.8★ +' },
          ].map((r, idx) => {
            const isSelected = filters.minRating === r.value || (r.value === undefined && (filters.minRating === undefined || filters.minRating === 0));
            return (
              <button
                key={idx}
                type="button"
                onClick={() => updateFilter('minRating', r.value)}
                className={`py-1.5 px-2 rounded-xl border text-center font-medium transition-all ${
                  isSelected
                    ? 'bg-amber-500 text-slate-950 font-bold border-amber-600 shadow-sm'
                    : 'bg-slate-50 border-slate-200 text-slate-600 hover:bg-slate-100'
                }`}
              >
                {r.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* 5. WEDDING & PARTY HALL SPECIFIC: CAPACITY & ESSENTIALS */}
      {isHalls && (
        <>
          {/* Guest Capacity */}
          <div className="space-y-2 pt-2 border-t border-slate-100">
            <label className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-slate-500">
              <Users className="w-3.5 h-3.5 text-plum-600" />
              <span>{t('capacity', 'Guest Capacity')}</span>
            </label>
            <div className="grid grid-cols-2 gap-1.5 text-xs">
              {[
                { id: 'all', label: t('anyCapacity', 'Any Capacity') },
                { id: '0-300', label: 'Up to 300' },
                { id: '300-600', label: '300 – 600' },
                { id: '600-1000', label: '600 – 1,000' },
                { id: '1000-plus', label: '1,000+ Guests' },
              ].map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => updateFilter('capacityPreset', item.id)}
                  className={`px-2.5 py-1.5 rounded-xl border text-left font-medium transition-all ${
                    filters.capacityPreset === item.id
                      ? 'bg-plum-900 text-white border-plum-900 shadow-sm font-semibold'
                      : 'bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100'
                  }`}
                >
                  {item.label}
                </button>
              ))}
            </div>
          </div>

          {/* Hall Facilities Checklist */}
          <div className="space-y-2 pt-2 border-t border-slate-100">
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-500">
              {t('facilities', 'Hall Facilities')}
            </label>
            <div className="space-y-2 text-xs">
              <label className="flex items-center gap-2 cursor-pointer select-none text-slate-700">
                <input
                  type="checkbox"
                  checked={filters.acOnly}
                  onChange={(e) => updateFilter('acOnly', e.target.checked)}
                  className="w-4 h-4 rounded text-plum-800 accent-plum-800 cursor-pointer"
                />
                <span>{t('ac', 'Centralized AC')}</span>
              </label>

              <label className="flex items-center gap-2 cursor-pointer select-none text-slate-700">
                <input
                  type="checkbox"
                  checked={filters.parkingOnly}
                  onChange={(e) => updateFilter('parkingOnly', e.target.checked)}
                  className="w-4 h-4 rounded text-plum-800 accent-plum-800 cursor-pointer"
                />
                <span>{t('parking', 'Car Parking')}</span>
              </label>

              <label className="flex items-center gap-2 cursor-pointer select-none text-slate-700">
                <input
                  type="checkbox"
                  checked={filters.diningOnly}
                  onChange={(e) => updateFilter('diningOnly', e.target.checked)}
                  className="w-4 h-4 rounded text-plum-800 accent-plum-800 cursor-pointer"
                />
                <span>{t('dining', 'Dining Hall')}</span>
              </label>

              <label className="flex items-center gap-2 cursor-pointer select-none text-slate-700">
                <input
                  type="checkbox"
                  checked={filters.roomsOnly}
                  onChange={(e) => updateFilter('roomsOnly', e.target.checked)}
                  className="w-4 h-4 rounded text-plum-800 accent-plum-800 cursor-pointer"
                />
                <span>{t('rooms', 'Guest Rooms Available')}</span>
              </label>

              <label className="flex items-center gap-2 cursor-pointer select-none text-slate-700">
                <input
                  type="checkbox"
                  checked={filters.stageOnly}
                  onChange={(e) => updateFilter('stageOnly', e.target.checked)}
                  className="w-4 h-4 rounded text-plum-800 accent-plum-800 cursor-pointer"
                />
                <span>{t('stage', 'Elevated Stage with Lights')}</span>
              </label>

              <label className="flex items-center gap-2 cursor-pointer select-none text-slate-700">
                <input
                  type="checkbox"
                  checked={filters.decorationAvailable}
                  onChange={(e) => updateFilter('decorationAvailable', e.target.checked)}
                  className="w-4 h-4 rounded text-plum-800 accent-plum-800 cursor-pointer"
                />
                <span>{t('decorationAvailable', 'Decoration Services Available')}</span>
              </label>
            </div>
          </div>
        </>
      )}

      {/* 6. PHOTOGRAPHY SPECIFIC FILTERS */}
      {isPhoto && (
        <div className="space-y-2 pt-2 border-t border-slate-100">
          <label className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-slate-500">
            <Camera className="w-3.5 h-3.5 text-plum-600" />
            <span>{t('photographyType', 'Photography Style')}</span>
          </label>
          <div className="grid grid-cols-2 gap-1.5 text-xs">
            {[
              { id: 'all', label: 'All Styles' },
              { id: 'candid', label: t('candid', 'Candid') },
              { id: 'traditional', label: t('traditional', 'Traditional') },
              { id: 'drone', label: t('drone', 'Drone Shoot') },
              { id: 'cinematic', label: t('cinematic', 'Cinematic Film') },
            ].map((p) => (
              <button
                key={p.id}
                type="button"
                onClick={() => updateFilter('photographyType', p.id)}
                className={`px-2.5 py-1.5 rounded-xl border text-left font-medium transition-all ${
                  (filters.photographyType || 'all') === p.id
                    ? 'bg-plum-900 text-white border-plum-900 shadow-sm font-semibold'
                    : 'bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100'
                }`}
              >
                {p.label}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* 7. CATERING SPECIFIC FILTERS */}
      {isCatering && (
        <div className="space-y-4 pt-2 border-t border-slate-100">
          {/* Food Type */}
          <div className="space-y-2">
            <label className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-slate-500">
              <Utensils className="w-3.5 h-3.5 text-plum-600" />
              <span>{t('foodType', 'Food Type')}</span>
            </label>
            <div className="grid grid-cols-3 gap-1.5 text-xs">
              {[
                { id: 'all', label: 'All' },
                { id: 'veg', label: t('pureVeg', 'Pure Veg') },
                { id: 'non-veg', label: t('vegAndNonVeg', 'Veg & Non-Veg') },
              ].map((f) => (
                <button
                  key={f.id}
                  type="button"
                  onClick={() => updateFilter('foodType', f.id)}
                  className={`px-2 py-1.5 rounded-xl border text-center font-medium transition-all ${
                    (filters.foodType || 'all') === f.id
                      ? 'bg-plum-900 text-white border-plum-900 font-semibold'
                      : 'bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100'
                  }`}
                >
                  {f.label}
                </button>
              ))}
            </div>
          </div>

          {/* Service Style */}
          <div className="space-y-2">
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-500">
              {t('serviceType', 'Service Style')}
            </label>
            <div className="grid grid-cols-2 gap-1.5 text-xs">
              {[
                { id: 'all', label: 'All Service' },
                { id: 'banana-leaf', label: t('bananaLeaf', 'Banana Leaf') },
                { id: 'buffet', label: t('buffet', 'Buffet') },
              ].map((s) => (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => updateFilter('cateringServiceType', s.id)}
                  className={`px-2.5 py-1.5 rounded-xl border text-left font-medium transition-all ${
                    (filters.cateringServiceType || 'all') === s.id
                      ? 'bg-plum-900 text-white border-plum-900 font-semibold'
                      : 'bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100'
                  }`}
                >
                  {s.label}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* 8. DECORATION SPECIFIC FILTERS */}
      {isDecor && (
        <div className="space-y-2 pt-2 border-t border-slate-100">
          <label className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-slate-500">
            <Palette className="w-3.5 h-3.5 text-plum-600" />
            <span>{t('decorationType', 'Decoration Style')}</span>
          </label>
          <div className="grid grid-cols-2 gap-1.5 text-xs">
            {[
              { id: 'all', label: 'All Decor' },
              { id: 'floral', label: t('floral', 'Fresh Floral') },
              { id: 'traditional', label: t('traditionalTemple', 'Temple Heritage') },
              { id: 'palace-theme', label: t('themeLighting', 'Palace & LED') },
            ].map((d) => (
              <button
                key={d.id}
                type="button"
                onClick={() => updateFilter('decorationType', d.id)}
                className={`px-2.5 py-1.5 rounded-xl border text-left font-medium transition-all ${
                  (filters.decorationType || 'all') === d.id
                    ? 'bg-plum-900 text-white border-plum-900 font-semibold'
                    : 'bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100'
                }`}
              >
                {d.label}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Apply / Reset Actions */}
      <div className="pt-3 border-t border-slate-100 flex gap-2">
        <button
          type="button"
          onClick={onApply}
          className="flex-1 py-3 px-4 bg-plum-900 hover:bg-plum-950 text-white font-bold rounded-2xl text-xs sm:text-sm shadow-md transition-all active:scale-95"
        >
          {t('applyFilters', 'Apply Filters')} ({totalResults})
        </button>
        <button
          type="button"
          onClick={onReset}
          className="py-3 px-3.5 border border-slate-200 hover:bg-slate-100 text-slate-600 rounded-2xl text-xs font-semibold"
          title="Clear all"
        >
          {t('reset', 'Reset')}
        </button>
      </div>
    </aside>
  );
};
