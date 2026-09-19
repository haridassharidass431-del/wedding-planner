import React from 'react';
import { FilterSidebar } from './FilterSidebar';
import { FilterState } from '../../types/filter';
import { X, SlidersHorizontal } from 'lucide-react';

interface MobileFilterDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  filters: FilterState;
  onChange: (updated: FilterState) => void;
  onReset: () => void;
  totalResults: number;
}

export const MobileFilterDrawer: React.FC<MobileFilterDrawerProps> = ({
  isOpen,
  onClose,
  filters,
  onChange,
  onReset,
  totalResults,
}) => {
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
      <div className="relative w-full max-w-sm bg-white h-full shadow-2xl flex flex-col z-10 animate-in slide-in-from-right duration-200">
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b border-slate-100 bg-plum-50/50">
          <div className="flex items-center gap-2">
            <SlidersHorizontal className="w-5 h-5 text-plum-900" />
            <h3 className="font-display font-bold text-base text-plum-950">
              Filters & Date Check
            </h3>
          </div>
          <button
            onClick={onClose}
            className="p-2 text-slate-400 hover:text-slate-600 rounded-full hover:bg-slate-100"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Scrollable Filters Content */}
        <div className="flex-1 overflow-y-auto p-4">
          <FilterSidebar
            filters={filters}
            onChange={onChange}
            onReset={onReset}
            totalResults={totalResults}
          />
        </div>

        {/* Sticky Apply Button */}
        <div className="p-4 border-t border-slate-100 bg-white">
          <button
            onClick={onClose}
            className="w-full py-3 bg-plum-900 text-white font-bold rounded-2xl shadow-lg hover:bg-plum-950 transition-all text-sm"
          >
            Show {totalResults} Results
          </button>
        </div>
      </div>
    </div>
  );
};
