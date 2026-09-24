import React from 'react';
import { FilterSidebar } from './FilterSidebar';
import { FilterState, countActiveFilters } from '../../types/filter';
import { useLanguage } from '../../context/LanguageContext';
import { X, SlidersHorizontal, RotateCcw } from 'lucide-react';

interface MobileFilterDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  filters: FilterState;
  onChange: (updated: FilterState) => void;
  onReset: () => void;
  totalResults: number;
  categoryMode?: 'wedding-hall' | 'party-hall' | 'catering' | 'photography' | 'decoration' | 'general';
}

export const MobileFilterDrawer: React.FC<MobileFilterDrawerProps> = ({
  isOpen,
  onClose,
  filters,
  onChange,
  onReset,
  totalResults,
  categoryMode = 'wedding-hall',
}) => {
  const { t } = useLanguage();
  const activeCount = countActiveFilters(filters);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 lg:hidden flex justify-end">
      {/* Backdrop */}
      <div 
        className="fixed inset-0 bg-plum-950/60 backdrop-blur-sm transition-opacity"
        onClick={onClose}
        aria-hidden="true"
      />

      {/* Drawer Panel */}
      <div className="relative w-full max-w-md bg-white h-full shadow-2xl flex flex-col z-10 animate-in slide-in-from-right duration-200">
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b border-slate-100 bg-plum-50/50">
          <div className="flex items-center gap-2">
            <SlidersHorizontal className="w-5 h-5 text-plum-900" />
            <h3 className="font-display font-bold text-base text-plum-950 flex items-center gap-1.5">
              <span>{t('filters', 'Filters')}</span>
              {activeCount > 0 && (
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-plum-900 text-white">
                  {activeCount}
                </span>
              )}
            </h3>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onReset}
              className="text-xs font-semibold text-plum-700 hover:text-plum-950 px-2 py-1"
            >
              {t('clearAll', 'Clear All')}
            </button>
            <button
              onClick={onClose}
              className="p-1.5 text-slate-400 hover:text-slate-600 rounded-full hover:bg-slate-100"
              aria-label="Close filters"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Scrollable Filters Content */}
        <div className="flex-1 overflow-y-auto p-4">
          <FilterSidebar
            filters={filters}
            onChange={onChange}
            onReset={onReset}
            totalResults={totalResults}
            categoryMode={categoryMode}
            onApply={onClose}
          />
        </div>

        {/* Sticky Apply Button */}
        <div className="p-4 border-t border-slate-100 bg-white shadow-lg">
          <button
            onClick={onClose}
            className="w-full py-3.5 bg-plum-900 hover:bg-plum-950 active:scale-95 text-white font-bold rounded-2xl shadow-md transition-all text-sm flex items-center justify-center gap-2"
          >
            <span>{t('applyFilters', 'Apply Filters')}</span>
            <span className="px-2 py-0.5 bg-white/20 rounded-full text-xs">
              {totalResults}
            </span>
          </button>
        </div>
      </div>
    </div>
  );
};
