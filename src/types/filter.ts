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
  capacityPreset: string; // 'all' | '0-300' | '300-600' | '600-1000' | '1000-plus'
  hallType: 'all' | HallType;
  priceTier: 'all' | PriceTier;
  acOnly: boolean;
  parkingOnly: boolean;
  diningOnly: boolean;
  selectedFacilities: string[];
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
  capacityPreset: 'all',
  hallType: 'all',
  priceTier: 'all',
  acOnly: false,
  parkingOnly: false,
  diningOnly: false,
  selectedFacilities: [],
  sortBy: 'recommended',
};
