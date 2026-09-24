import { Vendor, ServiceCategory } from '../types/vendor';
import { FilterState } from '../types/filter';
import { DEMO_VENDORS } from '../data/demoVendors';
import { availabilityService } from './availabilityService';
import { getStorageItem, setStorageItem, subscribeStorage } from './storageService';

const STORAGE_KEY = 'haventra_vendors_data';

export const vendorService = {
  /**
   * Initializes vendor storage with default sample demo data if empty.
   */
  init(): void {
    const existing = getStorageItem<Vendor[] | null>(STORAGE_KEY, null);
    if (!existing || existing.length === 0) {
      setStorageItem(STORAGE_KEY, DEMO_VENDORS);
    }
  },

  getAll(): Vendor[] {
    this.init();
    return getStorageItem<Vendor[]>(STORAGE_KEY, DEMO_VENDORS);
  },

  getById(id: string): Vendor | undefined {
    return this.getAll().find(v => v.id === id);
  },

  getByCategory(category: ServiceCategory): Vendor[] {
    return this.getAll().filter(v => v.category === category);
  },

  /**
   * Powerful multi-criteria filter engine.
   */
  filter(filters: Partial<FilterState>): Vendor[] {
    let list = this.getAll();

    // 1. Strict Category filter
    if (filters.category && filters.category !== 'all') {
      list = list.filter(v => v.category === filters.category);
    }

    // 2. Location filter
    if (filters.location && filters.location.trim() !== '') {
      const loc = filters.location.trim().toLowerCase();
      list = list.filter(v => v.location.toLowerCase().includes(loc));
    }

    // 3. Search query
    if (filters.searchQuery && filters.searchQuery.trim() !== '') {
      const q = filters.searchQuery.trim().toLowerCase();
      list = list.filter(v => 
        v.name.toLowerCase().includes(q) ||
        v.tagline.toLowerCase().includes(q) ||
        v.location.toLowerCase().includes(q) ||
        v.categoryLabel.toLowerCase().includes(q) ||
        v.description.toLowerCase().includes(q)
      );
    }

    // 4. Smart Date Availability filter
    if (filters.date && filters.onlyAvailable) {
      list = list.filter(v => availabilityService.isAvailable(v.id, filters.date!));
    }

    // 5. Price Preset filter
    if (filters.pricePreset && filters.pricePreset !== 'all' && filters.pricePreset !== 'custom') {
      switch (filters.pricePreset) {
        case '0-50000':
          list = list.filter(v => v.startingPrice <= 50000);
          break;
        case '50000-100000':
          list = list.filter(v => v.startingPrice >= 50000 && v.startingPrice <= 100000);
          break;
        case '100000-200000':
          list = list.filter(v => v.startingPrice >= 100000 && v.startingPrice <= 200000);
          break;
        case '200000-plus':
          list = list.filter(v => v.startingPrice >= 200000);
          break;
      }
    }

    // Custom Min / Max Price
    if (filters.minPrice != null && !isNaN(filters.minPrice)) {
      list = list.filter(v => v.startingPrice >= filters.minPrice!);
    }
    if (filters.maxPrice != null && !isNaN(filters.maxPrice)) {
      list = list.filter(v => v.startingPrice <= filters.maxPrice!);
    }

    // 6. Capacity Preset filter
    if (filters.capacityPreset && filters.capacityPreset !== 'all') {
      switch (filters.capacityPreset) {
        case '0-300':
          list = list.filter(v => (v.capacity || 0) <= 300);
          break;
        case '300-600':
          list = list.filter(v => (v.capacity || 0) >= 300 && (v.capacity || 0) <= 600);
          break;
        case '600-1000':
          list = list.filter(v => (v.capacity || 0) >= 600 && (v.capacity || 0) <= 1000);
          break;
        case '1000-plus':
          list = list.filter(v => (v.capacity || 0) >= 1000);
          break;
      }
    }

    // 7. Hall Type
    if (filters.hallType && filters.hallType !== 'all') {
      list = list.filter(v => v.hallType === filters.hallType || v.hallType === 'both');
    }

    // 8. Price Tier (Luxury, Premium, Standard, Budget)
    if (filters.priceTier && filters.priceTier !== 'all') {
      list = list.filter(v => v.priceTier === filters.priceTier);
    }

    // 9. Minimum Rating filter
    if (filters.minRating != null && filters.minRating > 0) {
      list = list.filter(v => v.demoRating >= filters.minRating!);
    }

    // 10. Amenities / Facilities booleans
    if (filters.acOnly) {
      list = list.filter(v => v.isAC === true);
    }
    if (filters.parkingOnly) {
      list = list.filter(v => v.hasParking === true);
    }
    if (filters.diningOnly) {
      list = list.filter(v => 
        (v.diningCapacity && v.diningCapacity > 0) || 
        v.facilities.some(f => f.toLowerCase().includes('dining'))
      );
    }
    if (filters.roomsOnly) {
      list = list.filter(v => 
        (v.roomsAvailable && v.roomsAvailable > 0) || 
        v.facilities.some(f => f.toLowerCase().includes('room') || f.toLowerCase().includes('suite'))
      );
    }
    if (filters.stageOnly) {
      list = list.filter(v => 
        v.facilities.some(f => f.toLowerCase().includes('stage'))
      );
    }
    if (filters.decorationAvailable) {
      list = list.filter(v => 
        v.facilities.some(f => f.toLowerCase().includes('decor') || f.toLowerCase().includes('lighting') || f.toLowerCase().includes('arch'))
      );
    }

    // 11. Photography Specific Filter
    if (filters.photographyType && filters.photographyType !== 'all') {
      const pKey = filters.photographyType.toLowerCase();
      list = list.filter(v => 
        v.facilities.some(f => f.toLowerCase().includes(pKey)) ||
        v.tagline.toLowerCase().includes(pKey) ||
        v.description.toLowerCase().includes(pKey)
      );
    }

    // 12. Catering Specific Filters
    if (filters.foodType && filters.foodType !== 'all') {
      if (filters.foodType === 'veg') {
        list = list.filter(v => 
          v.facilities.some(f => f.toLowerCase().includes('pure vegetarian') || f.toLowerCase().includes('vegetarian'))
        );
      } else if (filters.foodType === 'non-veg') {
        list = list.filter(v => 
          v.facilities.some(f => f.toLowerCase().includes('non-veg'))
        );
      }
    }
    if (filters.cateringServiceType && filters.cateringServiceType !== 'all') {
      const sKey = filters.cateringServiceType === 'banana-leaf' ? 'banana leaf' : 'buffet';
      list = list.filter(v => 
        v.facilities.some(f => f.toLowerCase().includes(sKey)) ||
        v.description.toLowerCase().includes(sKey)
      );
    }

    // 13. Decoration Specific Filter
    if (filters.decorationType && filters.decorationType !== 'all') {
      let dKey = 'flower';
      if (filters.decorationType === 'traditional') dKey = 'temple';
      else if (filters.decorationType === 'palace-theme') dKey = 'palace';
      list = list.filter(v => 
        v.facilities.some(f => f.toLowerCase().includes(dKey) || f.toLowerCase().includes(filters.decorationType!)) ||
        v.description.toLowerCase().includes(dKey) ||
        v.tagline.toLowerCase().includes(dKey)
      );
    }

    // Specific facility tags
    if (filters.selectedFacilities && filters.selectedFacilities.length > 0) {
      list = list.filter(v => 
        filters.selectedFacilities!.every(reqFac => 
          v.facilities.some(f => f.toLowerCase().includes(reqFac.toLowerCase()))
        )
      );
    }

    // 10. Sorting
    if (filters.sortBy) {
      switch (filters.sortBy) {
        case 'price-asc':
          list.sort((a, b) => a.startingPrice - b.startingPrice);
          break;
        case 'price-desc':
          list.sort((a, b) => b.startingPrice - a.startingPrice);
          break;
        case 'capacity-desc':
          list.sort((a, b) => (b.capacity || 0) - (a.capacity || 0));
          break;
        case 'rating-desc':
          list.sort((a, b) => b.demoRating - a.demoRating);
          break;
        case 'recommended':
        default:
          list.sort((a, b) => (b.featured ? 1 : 0) - (a.featured ? 1 : 0));
          break;
      }
    }

    return list;
  },

  /**
   * Add a demo vendor (Admin feature)
   */
  addVendor(vendor: Omit<Vendor, 'id' | 'createdAt' | 'updatedAt' | 'isDemo'>): Vendor {
    const all = this.getAll();
    const newVendor: Vendor = {
      ...vendor,
      id: `demo-vendor-${Date.now()}`,
      isDemo: true,
      demoRating: 4.5,
      demoReviewCount: 1,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };

    setStorageItem(STORAGE_KEY, [newVendor, ...all]);
    return newVendor;
  },

  /**
   * Update a vendor (Admin or Vendor)
   */
  updateVendor(id: string, updates: Partial<Vendor>): Vendor | null {
    const all = this.getAll();
    const index = all.findIndex(v => v.id === id);
    if (index === -1) return null;

    const updated: Vendor = {
      ...all[index],
      ...updates,
      updatedAt: new Date().toISOString()
    };

    all[index] = updated;
    setStorageItem(STORAGE_KEY, [...all]);
    return updated;
  },

  /**
   * Delete a vendor (Admin feature)
   */
  deleteVendor(id: string): boolean {
    const all = this.getAll();
    const filtered = all.filter(v => v.id !== id);
    if (filtered.length === all.length) return false;

    setStorageItem(STORAGE_KEY, filtered);
    return true;
  },

  /**
   * Reset data to default factory demo vendors
   */
  resetToDefaults(): void {
    setStorageItem(STORAGE_KEY, DEMO_VENDORS);
  },

  subscribe(callback: (items: Vendor[]) => void): () => void {
    return subscribeStorage(STORAGE_KEY, callback);
  }
};
