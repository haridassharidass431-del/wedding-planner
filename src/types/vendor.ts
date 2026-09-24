export type ServiceCategory = 
  | 'wedding-hall'
  | 'party-hall'
  | 'catering'
  | 'photography'
  | 'decoration'
  | 'makeup'
  | 'wedding-cars'
  | 'wedding-shopping'
  | 'invitations';

export type HallType = 'indoor' | 'outdoor' | 'both';
export type PriceTier = 'budget' | 'standard' | 'premium' | 'luxury';

export interface Vendor {
  id: string;
  name: string;
  category: ServiceCategory;
  categoryLabel: string;
  isDemo: boolean;
  tagline: string;
  description: string;
  location: string;
  address: string;
  startingPrice: number;
  priceUnit: string; // e.g., 'per day', 'per event', 'per plate'
  priceTier: PriceTier;
  capacity?: number;
  diningCapacity?: number;
  hallType?: HallType;
  isAC?: boolean;
  hasParking?: boolean;
  parkingCapacity?: number;
  roomsAvailable?: number;
  facilities: string[];
  images: string[];
  primaryImage: string;
  demoRating: number;
  demoReviewCount: number;
  contactPerson: string;
  ownerFirstName?: string;
  ownerLastName?: string;
  contactPhone: string;
  contactEmail: string;
  city?: string;
  district?: string;
  pincode?: string;
  maxPrice?: number;
  mapCoordinates?: string;
  preferredLanguage?: 'en' | 'ta';
  featured?: boolean;
  createdAt: string;
  updatedAt: string;
}
