import React, { useState, useMemo } from 'react';
import { useParams, Link } from 'react-router-dom';
import { CATEGORIES } from '../data/categories';
import { vendorService } from '../services/vendorService';
import { VendorCard } from '../components/vendor/VendorCard';
import { ServiceCategory } from '../types/vendor';
import { Sparkles, ArrowRight, Layers } from 'lucide-react';

export const CategoryExplorePage: React.FC = () => {
  const { categorySlug } = useParams<{ categorySlug?: string }>();
  const [selectedCat, setSelectedCat] = useState<string>(categorySlug || 'all');

  const currentCategory = CATEGORIES.find(c => c.id === selectedCat);

  const vendors = useMemo(() => {
    if (!selectedCat || selectedCat === 'all') {
      return vendorService.getAll();
    }
    return vendorService.getByCategory(selectedCat as ServiceCategory);
  }, [selectedCat]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Header */}
      <div className="text-center max-w-2xl mx-auto">
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-plum-100 text-plum-900 text-xs font-semibold mb-3">
          <Layers className="w-3.5 h-3.5 text-plum-700" />
          <span>All Wedding Services</span>
        </div>
        <h1 className="font-display text-3xl sm:text-4xl font-extrabold text-slate-900 mb-2">
          {currentCategory ? currentCategory.name : 'Explore All Categories'}
        </h1>
        <p className="text-sm text-slate-500 leading-relaxed">
          {currentCategory ? currentCategory.description : 'Discover verified demo vendors across catering, photography, decoration, bridal makeup and wedding venues.'}
        </p>
      </div>

      {/* Category Pill Tabs */}
      <div className="flex items-center justify-start sm:justify-center gap-2 overflow-x-auto pb-2 scrollbar-none">
        <button
          onClick={() => setSelectedCat('all')}
          className={`px-4 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition-all ${
            selectedCat === 'all'
              ? 'bg-plum-900 text-white shadow-sm'
              : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-50'
          }`}
        >
          All Services ({vendorService.getAll().length})
        </button>

        {CATEGORIES.map((cat) => {
          const count = vendorService.getByCategory(cat.id).length;
          const isSelected = selectedCat === cat.id;
          return (
            <button
              key={cat.id}
              onClick={() => setSelectedCat(cat.id)}
              className={`px-4 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition-all ${
                isSelected
                  ? 'bg-plum-900 text-white shadow-sm'
                  : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-50'
              }`}
            >
              <span>{cat.name}</span>
              <span className={`ml-1.5 text-[10px] px-1.5 py-0.2 rounded-full ${
                isSelected ? 'bg-white/20 text-white' : 'bg-slate-100 text-slate-600'
              }`}>
                {count}
              </span>
            </button>
          );
        })}
      </div>

      {/* Vendors Grid */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
            Showing {vendors.length} demo vendors
          </span>
          <span className="text-xs text-amber-700 bg-amber-50 px-2.5 py-1 rounded-full border border-amber-200">
            Fictional demo data for testing
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {vendors.map((v) => (
            <VendorCard key={v.id} vendor={v} />
          ))}
        </div>
      </div>
    </div>
  );
};
