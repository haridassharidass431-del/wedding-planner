import React from 'react';
import { FilterState } from '../../types/filter';
import { TAMIL_NADU_LOCATIONS } from '../../data/locations';
import { FACILITIES_LIST } from '../../data/facilities';
import { 
  Calendar, 
  MapPin, 
  RotateCcw, 
  Sparkles, 
  Check, 
  DollarSign, 
  Users, 
  Building,
  CheckCircle2
} from 'lucide-react';
import { formatINR } from '../../utils/currency';

interface FilterSidebarProps {
  filters: FilterState;
  onChange: (updated: FilterState) => void;
  onReset: () => void;
  totalResults: number;
  categoryMode?: 'wedding-hall' | 'party-hall' | 'general';
}

export const FilterSidebar: React.FC<FilterSidebarProps> = ({
  filters,
  onChange,
  onReset,
  totalResults,
  categoryMode = 'wedding-hall',
}) => {
  const updateFilter = <K extends keyof FilterState>(key: K, value: FilterState[K]) => {
    onChange({ ...filters, [key]: value });
  };

  const toggleFacility = (facilityLabel: string) => {
    const current = filters.selectedFacilities || [];
    const exists = current.includes(facilityLabel);
    const next = exists ? current.filter(f => f !== facilityLabel) : [...current, facilityLabel];
    updateFilter('selectedFacilities', next);
  };

  return (
    <aside className="w-full bg-white rounded-3xl border border-plum-100 p-5 shadow-sm space-y-6">
      {/* Top Header */}
      <div className="flex items-center justify-between pb-4 border-b border-slate-100">
        <div>
          <h3 className="font-display font-bold text-lg text-plum-950 flex items-center gap-2">
            <span>Filter Venues</span>
            <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-plum-100 text-plum-800">
              {totalResults}
            </span>
          </h3>
          <p className="text-xs text-slate-500">Refine your search criteria</p>
        </div>

        <button
          onClick={onReset}
          className="inline-flex items-center gap-1 text-xs font-semibold text-plum-700 hover:text-plum-900 transition-colors"
          title="Reset all filters"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span>Reset</span>
        </button>
      </div>

      {/* 1. SMART DATE AVAILABILITY SECTION */}
      <div className="bg-gradient-to-br from-plum-50/90 to-gold-50/50 p-4 rounded-2xl border border-plum-100 space-y-3">
        <div className="flex items-center gap-2">
          <Calendar className="w-4 h-4 text-plum-700" />
          <h4 className="font-bold text-xs uppercase tracking-wider text-plum-900">
            Smart Date Availability
          </h4>
        </div>

        <div>
          <label className="block text-[11px] font-medium text-slate-600 mb-1">
            Target Wedding / Event Date
          </label>
          <input
            type="date"
            value={filters.date}
            onChange={(e) => updateFilter('date', e.target.value)}
            className="w-full px-3 py-2 text-sm bg-white border border-plum-200 rounded-xl focus:ring-2 focus:ring-plum-600 focus:outline-none"
          />
        </div>

        {/* Show Available Only Toggle */}
        <label className="flex items-start gap-2.5 p-2 rounded-xl bg-white/90 border border-plum-200/80 cursor-pointer select-none hover:bg-white transition-all">
          <input
            type="checkbox"
            checked={filters.onlyAvailable}
            onChange={(e) => updateFilter('onlyAvailable', e.target.checked)}
            className="w-4 h-4 mt-0.5 text-plum-800 rounded focus:ring-plum-600 cursor-pointer accent-plum-800"
          />
          <div className="text-xs">
            <span className="font-bold text-plum-950 block">Show Available Only</span>
            <span className="text-[11px] text-slate-500">
              Only venues marked as AVAILABLE on {filters.date ? filters.date : 'selected date'}
            </span>
          </div>
        </label>
      </div>

      {/* 2. LOCATION */}
      <div className="space-y-2">
        <label className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-slate-500">
          <MapPin className="w-3.5 h-3.5 text-plum-600" />
          <span>Location</span>
        </label>
        <select
          value={filters.location}
          onChange={(e) => updateFilter('location', e.target.value)}
          className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-plum-600 focus:outline-none cursor-pointer"
        >
          <option value="">All Locations</option>
          {TAMIL_NADU_LOCATIONS.map((loc) => (
            <option key={loc.id} value={loc.name}>
              {loc.name}
            </option>
          ))}
        </select>
      </div>

      {/* 3. BUDGET / PRICE FILTER */}
      <div className="space-y-3 pt-2 border-t border-slate-100">
        <div className="flex items-center justify-between">
          <label className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-slate-500">
            <DollarSign className="w-3.5 h-3.5 text-gold-600" />
            <span>Budget / Starting Price</span>
          </label>
          <span className="text-[11px] text-slate-400">Starting from</span>
        </div>

        {/* Preset chips */}
        <div className="grid grid-cols-2 gap-1.5 text-xs">
          {[
            { id: 'all', label: 'All Budgets' },
            { id: '0-50000', label: 'Below ₹50,000' },
            { id: '50000-100000', label: '₹50k – ₹1 Lakh' },
            { id: '100000-200000', label: '₹1 Lakh – ₹2 Lakh' },
            { id: '200000-plus', label: 'Above ₹2 Lakh' },
            { id: 'custom', label: 'Custom Range' },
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

        {/* Custom Min / Max inputs if Custom selected */}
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

      {/* 4. GUEST CAPACITY */}
      <div className="space-y-2 pt-2 border-t border-slate-100">
        <label className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-slate-500">
          <Users className="w-3.5 h-3.5 text-plum-600" />
          <span>Guest Capacity</span>
        </label>
        <div className="grid grid-cols-2 gap-1.5 text-xs">
          {[
            { id: 'all', label: 'Any Capacity' },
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

      {/* 5. VENUE TIER (Luxury, Premium, Standard, Budget) */}
      <div className="space-y-2 pt-2 border-t border-slate-100">
        <label className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-slate-500">
          <Sparkles className="w-3.5 h-3.5 text-gold-500" />
          <span>Tier / Experience</span>
        </label>
        <div className="flex flex-wrap gap-1.5">
          {[
            { id: 'all', label: 'All' },
            { id: 'luxury', label: 'Luxury' },
            { id: 'premium', label: 'Premium' },
            { id: 'standard', label: 'Standard' },
            { id: 'budget', label: 'Budget-friendly' },
          ].map((tier) => (
            <button
              key={tier.id}
              type="button"
              onClick={() => updateFilter('priceTier', tier.id as any)}
              className={`px-3 py-1 rounded-full text-xs font-medium border transition-all ${
                filters.priceTier === tier.id
                  ? 'bg-gold-500 text-slate-950 font-bold border-gold-600 shadow-sm'
                  : 'bg-white border-slate-200 text-slate-600 hover:border-slate-300'
              }`}
            >
              {tier.label}
            </button>
          ))}
        </div>
      </div>

      {/* 6. INDOOR / OUTDOOR / BOTH */}
      <div className="space-y-2 pt-2 border-t border-slate-100">
        <label className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-slate-500">
          <Building className="w-3.5 h-3.5 text-plum-600" />
          <span>Hall Type</span>
        </label>
        <div className="grid grid-cols-3 gap-1.5 text-xs">
          {[
            { id: 'all', label: 'All' },
            { id: 'indoor', label: 'Indoor AC' },
            { id: 'both', label: 'Lawn / Open' },
          ].map((type) => (
            <button
              key={type.id}
              type="button"
              onClick={() => updateFilter('hallType', type.id as any)}
              className={`px-2 py-1.5 rounded-xl border text-center font-medium transition-all ${
                filters.hallType === type.id
                  ? 'bg-plum-900 text-white border-plum-900 font-semibold'
                  : 'bg-slate-50 border-slate-200 text-slate-700'
              }`}
            >
              {type.label}
            </button>
          ))}
        </div>
      </div>

      {/* 7. QUICK ESSENTIAL AMENITIES */}
      <div className="space-y-2.5 pt-2 border-t border-slate-100">
        <label className="block text-xs font-bold uppercase tracking-wider text-slate-500">
          Essential Facilities
        </label>
        <div className="space-y-2 text-xs">
          <label className="flex items-center gap-2 cursor-pointer select-none text-slate-700">
            <input
              type="checkbox"
              checked={filters.acOnly}
              onChange={(e) => updateFilter('acOnly', e.target.checked)}
              className="w-4 h-4 rounded text-plum-800 accent-plum-800 cursor-pointer"
            />
            <span>Centralized AC Hall</span>
          </label>

          <label className="flex items-center gap-2 cursor-pointer select-none text-slate-700">
            <input
              type="checkbox"
              checked={filters.parkingOnly}
              onChange={(e) => updateFilter('parkingOnly', e.target.checked)}
              className="w-4 h-4 rounded text-plum-800 accent-plum-800 cursor-pointer"
            />
            <span>Dedicated Parking (100+ Cars)</span>
          </label>

          <label className="flex items-center gap-2 cursor-pointer select-none text-slate-700">
            <input
              type="checkbox"
              checked={filters.diningOnly}
              onChange={(e) => updateFilter('diningOnly', e.target.checked)}
              className="w-4 h-4 rounded text-plum-800 accent-plum-800 cursor-pointer"
            />
            <span>Spacious Dining Hall</span>
          </label>
        </div>
      </div>

      {/* 8. DETAILED FACILITIES CHECKBOXES */}
      <div className="space-y-2 pt-2 border-t border-slate-100">
        <label className="block text-xs font-bold uppercase tracking-wider text-slate-500">
          Other Facilities
        </label>
        <div className="space-y-1.5 max-h-48 overflow-y-auto pr-1 text-xs">
          {FACILITIES_LIST.map((fac) => {
            const isChecked = (filters.selectedFacilities || []).includes(fac.label);
            return (
              <label
                key={fac.id}
                className="flex items-center gap-2 text-slate-600 hover:text-slate-900 cursor-pointer select-none py-1"
              >
                <input
                  type="checkbox"
                  checked={isChecked}
                  onChange={() => toggleFacility(fac.label)}
                  className="w-3.5 h-3.5 rounded text-plum-800 accent-plum-800"
                />
                <span className="truncate">{fac.label}</span>
              </label>
            );
          })}
        </div>
      </div>
    </aside>
  );
};
