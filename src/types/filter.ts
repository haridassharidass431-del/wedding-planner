import { HallType, PriceTier, ServiceCategory } from './vendor';

export interface FilterState {
  searchQuery: string;
  location: string;
  category: ServiceCategory | 'all';
  date: string;
  onlyAvailable: boolean;
  pricePreset: string; // 'all' | '0-50000' | '50000-100000' | '100000-200000' | '200000-plus' | 'custom'
  minPrice?: number;
  maxPrice?: number;
  minRating?: number; // 0, 3.5, 4.0, 4.5
  capacityPreset: string; // 'all' | '0-300' | '300-600' | '600-1000' | '1000-plus'
  hallType: 'all' | HallType;
  priceTier: 'all' | PriceTier;
  
  // Wedding / Party Hall Facilities
  acOnly: boolean;
  parkingOnly: boolean;
  diningOnly: boolean;
  roomsOnly: boolean;
  stageOnly: boolean;
  decorationAvailable: boolean;
  selectedFacilities: string[];

  // Photography Filters
  photographyType?: string; // 'all' | 'candid' | 'traditional' | 'drone' | 'cinematic'

  // Catering Filters
  foodType?: string; // 'all' | 'veg' | 'non-veg' | 'both'
  cateringServiceType?: string; // 'all' | 'banana-leaf' | 'buffet'

  // Decoration Filters
  decorationType?: string; // 'all' | 'floral' | 'traditional' | 'palace-theme'

  sortBy: 'recommended' | 'price-asc' | 'price-desc' | 'capacity-desc' | 'rating-desc';
}

export const initialFilterState: FilterState = {
  searchQuery: '',
  location: '',
  category: 'all',
  date: '',
  onlyAvailable: false,
  pricePreset: 'all',
  minPrice: undefined,
  maxPrice: undefined,
  minRating: undefined,
  capacityPreset: 'all',
  hallType: 'all',
  priceTier: 'all',
  acOnly: false,
  parkingOnly: false,
  diningOnly: false,
  roomsOnly: false,
  stageOnly: false,
  decorationAvailable: false,
  selectedFacilities: [],
  photographyType: 'all',
  foodType: 'all',
  cateringServiceType: 'all',
  decorationType: 'all',
  sortBy: 'recommended',
};

/**
 * Calculates number of currently active non-default filters
 */
export function countActiveFilters(filters: FilterState): number {
  let count = 0;
  if (filters.searchQuery && filters.searchQuery.trim() !== '') count++;
  if (filters.location && filters.location.trim() !== '') count++;
  if (filters.date && filters.date.trim() !== '') count++;
  if (filters.onlyAvailable) count++;
  if (filters.pricePreset !== 'all') count++;
  if (filters.minPrice != null || filters.maxPrice != null) count++;
  if (filters.minRating != null && filters.minRating > 0) count++;
  if (filters.capacityPreset !== 'all') count++;
  if (filters.hallType !== 'all') count++;
  if (filters.priceTier !== 'all') count++;
  if (filters.acOnly) count++;
  if (filters.parkingOnly) count++;
  if (filters.diningOnly) count++;
  if (filters.roomsOnly) count++;
  if (filters.stageOnly) count++;
  if (filters.decorationAvailable) count++;
  if (filters.selectedFacilities && filters.selectedFacilities.length > 0) {
    count += filters.selectedFacilities.length;
  }
  if (filters.photographyType && filters.photographyType !== 'all') count++;
  if (filters.foodType && filters.foodType !== 'all') count++;
  if (filters.cateringServiceType && filters.cateringServiceType !== 'all') count++;
  if (filters.decorationType && filters.decorationType !== 'all') count++;
  return count;
}
