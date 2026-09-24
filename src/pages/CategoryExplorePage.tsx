import React, { useState, useMemo } from 'react';
import { useParams, useSearchParams } from 'react-router-dom';
import { CATEGORIES } from '../data/categories';
import { vendorService } from '../services/vendorService';
import { VendorCard } from '../components/vendor/VendorCard';
import { FilterSidebar } from '../components/search/FilterSidebar';
import { MobileFilterDrawer } from '../components/search/MobileFilterDrawer';
import { ServiceCategory } from '../types/vendor';
import { FilterState, initialFilterState, countActiveFilters } from '../types/filter';
import { useLanguage } from '../context/LanguageContext';
import { 
  Sparkles, 
  Layers, 
  Search, 
  SlidersHorizontal, 
  X, 
  RotateCcw,
  MapPin
} from 'lucide-react';

export const CategoryExplorePage: React.FC = () => {
  const { categorySlug } = useParams<{ categorySlug?: string }>();
  const [searchParams] = useSearchParams();
  const { t, language } = useLanguage();

  const [selectedCat, setSelectedCat] = useState<string>(categorySlug || 'all');
  const [mobileFilterOpen, setMobileFilterOpen] = useState(false);
  const [showDesktopFilters, setShowDesktopFilters] = useState(false);

  const [filters, setFilters] = useState<FilterState>(() => ({
    ...initialFilterState,
    category: (categorySlug && categorySlug !== 'all' ? categorySlug as ServiceCategory : 'all'),
    location: searchParams.get('location') || '',
    date: searchParams.get('date') || '',
  }));

  const activeFilterCount = countActiveFilters(filters);

  // Sync category change with filters
  const handleSelectCategory = (catId: string) => {
    setSelectedCat(catId);
    setFilters(prev => ({
      ...prev,
      category: catId === 'all' ? 'all' : catId as ServiceCategory,
    }));
  };

  const currentCategory = CATEGORIES.find(c => c.id === selectedCat);

  // Filtered vendors using vendorService.filter
  const vendors = useMemo(() => {
    return vendorService.filter({
      ...filters,
      category: selectedCat === 'all' ? undefined : selectedCat as ServiceCategory,
    });
  }, [selectedCat, filters]);

  const handleResetFilters = () => {
    setFilters({
      ...initialFilterState,
      category: selectedCat === 'all' ? 'all' : selectedCat as ServiceCategory,
    });
  };

  const getCategoryMode = () => {
    if (selectedCat === 'wedding-hall') return 'wedding-hall';
    if (selectedCat === 'party-hall') return 'party-hall';
    if (selectedCat === 'photography') return 'photography';
    if (selectedCat === 'catering') return 'catering';
    if (selectedCat === 'decoration') return 'decoration';
    return 'general';
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Header */}
      <div className="text-center max-w-2xl mx-auto">
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-plum-100 text-plum-900 text-xs font-semibold mb-3">
          <Layers className="w-3.5 h-3.5 text-plum-700" />
          <span>{t('explore', 'All Wedding Services')}</span>
        </div>
        <h1 className="font-display text-3xl sm:text-4xl font-extrabold text-slate-900 mb-2">
          {currentCategory ? (language === 'ta' && currentCategory.nameTa ? currentCategory.nameTa : currentCategory.name) : (language === 'ta' ? 'அனைத்து திருமண சேவைகள்' : 'Explore All Categories')}
        </h1>
        <p className="text-sm text-slate-500 leading-relaxed">
          {currentCategory ? currentCategory.description : (language === 'ta' ? 'திருமண மண்டபம், கேட்டரிங், புகைப்படம் மற்றும் அலங்கார சேவைகளை எளிதாகக் கண்டறியுங்கள்.' : 'Discover verified demo vendors across catering, photography, decoration, bridal makeup, and wedding venues.')}
        </p>
      </div>

      {/* Category Pill Tabs */}
      <div className="flex items-center justify-start sm:justify-center gap-2 overflow-x-auto pb-2 scrollbar-none">
        <button
          onClick={() => handleSelectCategory('all')}
          className={`px-4 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition-all ${
            selectedCat === 'all'
              ? 'bg-plum-900 text-white shadow-sm'
              : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-50'
          }`}
        >
          {language === 'ta' ? 'அனைத்து சேவைகளும்' : 'All Services'} ({vendorService.getAll().length})
        </button>

        {CATEGORIES.map((cat) => {
          const count = vendorService.getByCategory(cat.id).length;
          const isSelected = selectedCat === cat.id;
          const displayName = language === 'ta' && cat.nameTa ? cat.nameTa : cat.name;
          return (
            <button
              key={cat.id}
              onClick={() => handleSelectCategory(cat.id)}
              className={`px-4 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition-all ${
                isSelected
                  ? 'bg-plum-900 text-white shadow-sm'
                  : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-50'
              }`}
            >
              <span>{displayName}</span>
              <span className={`ml-1.5 text-[10px] px-1.5 py-0.2 rounded-full ${
                isSelected ? 'bg-white/20 text-white' : 'bg-slate-100 text-slate-600'
              }`}>
                {count}
              </span>
            </button>
          );
        })}
      </div>

      {/* SEARCH AND FILTER BAR */}
      <div className="bg-white p-4 rounded-2xl border border-plum-100 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        {/* Search Input Box */}
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder={t('searchPlaceholder', 'Search vendors by name, service or locality...')}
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
            onClick={() => {
              // Open mobile drawer on mobile, toggle sidebar on desktop
              if (window.innerWidth < 1024) {
                setMobileFilterOpen(true);
              } else {
                setShowDesktopFilters(!showDesktopFilters);
              }
            }}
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
            <option value="rating-desc">{language === 'ta' ? 'மதிப்பீடு: அதிகம்' : 'Rating: Highest'}</option>
          </select>
        </div>
      </div>

      {/* Main Content Layout with Optional Desktop Filters Sidebar */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {showDesktopFilters && (
          <div className="hidden lg:block lg:col-span-4 sticky top-28">
            <FilterSidebar
              filters={filters}
              onChange={setFilters}
              onReset={handleResetFilters}
              totalResults={vendors.length}
              categoryMode={getCategoryMode()}
            />
          </div>
        )}

        <div className={showDesktopFilters ? 'lg:col-span-8 space-y-4' : 'lg:col-span-12 space-y-4'}>
          {/* Status count and clear */}
          <div className="flex items-center justify-between text-xs text-slate-500">
            <span>
              {language === 'ta' ? 'காட்டப்படும் முடிவுகள்' : 'Showing'} <strong className="text-plum-950 font-bold">{vendors.length}</strong> {language === 'ta' ? 'நிறுவனங்கள்' : 'vendors'}
            </span>
            {activeFilterCount > 0 && (
              <button
                type="button"
                onClick={handleResetFilters}
                className="font-semibold text-rose-600 hover:text-rose-800 underline"
              >
                {t('clearAll')} ({activeFilterCount})
              </button>
            )}
          </div>

          {vendors.length === 0 ? (
            <div className="bg-white rounded-3xl border border-plum-100 p-12 text-center space-y-3">
              <p className="text-sm font-semibold text-slate-700">
                {t('noResultsFound', 'No matching vendors found for this criteria.')}
              </p>
              <button
                type="button"
                onClick={handleResetFilters}
                className="px-4 py-2 bg-plum-900 text-white rounded-xl text-xs font-bold"
              >
                {t('clearAll', 'Clear Filters')}
              </button>
            </div>
          ) : (
            <div className={`grid grid-cols-1 md:grid-cols-2 ${showDesktopFilters ? 'lg:grid-cols-2' : 'lg:grid-cols-3'} gap-6`}>
              {vendors.map((v) => (
                <VendorCard key={v.id} vendor={v} targetDate={filters.date} />
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Mobile Filter Drawer */}
      <MobileFilterDrawer
        isOpen={mobileFilterOpen}
        onClose={() => setMobileFilterOpen(false)}
        filters={filters}
        onChange={setFilters}
        onReset={handleResetFilters}
        totalResults={vendors.length}
        categoryMode={getCategoryMode()}
      />
    </div>
  );
};
