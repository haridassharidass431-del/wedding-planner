import React from 'react';
import { Vendor } from '../../types/vendor';
import { VendorCard } from './VendorCard';
import { SearchX, RotateCcw } from 'lucide-react';

interface VendorGridProps {
  vendors: Vendor[];
  targetDate?: string;
  onResetFilters?: () => void;
  isLoading?: boolean;
}

export const VendorGrid: React.FC<VendorGridProps> = ({
  vendors,
  targetDate,
  onResetFilters,
  isLoading = false,
}) => {
  if (isLoading) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 animate-pulse">
        {[1, 2, 3, 4, 5, 6].map((i) => (
          <div key={i} className="h-96 bg-slate-100 rounded-3xl" />
        ))}
      </div>
    );
  }

  if (vendors.length === 0) {
    return (
      <div className="bg-white rounded-3xl border border-plum-100 p-12 text-center max-w-lg mx-auto my-8">
        <div className="w-16 h-16 rounded-full bg-plum-50 text-plum-700 flex items-center justify-center mx-auto mb-4">
          <SearchX className="w-8 h-8" />
        </div>
        <h3 className="font-display font-bold text-xl text-slate-900 mb-2">
          No Matching Venues Found
        </h3>
        <p className="text-sm text-slate-500 mb-6 leading-relaxed">
          We couldn't find any demo venues matching your specific filter criteria or selected date availability.
        </p>

        {onResetFilters && (
          <button
            onClick={onResetFilters}
            className="inline-flex items-center gap-2 px-5 py-2.5 bg-plum-900 text-white font-semibold text-sm rounded-xl hover:bg-plum-950 transition-colors shadow-sm"
          >
            <RotateCcw className="w-4 h-4" />
            <span>Clear Filters & Show All</span>
          </button>
        )}
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      {vendors.map((vendor) => (
        <VendorCard
          key={vendor.id}
          vendor={vendor}
          targetDate={targetDate}
        />
      ))}
    </div>
  );
};
