export type AvailabilityStatus = 'available' | 'booked' | 'blocked';

export interface VendorAvailability {
  id?: string;
  vendorId: string;
  date: string; // ISO format YYYY-MM-DD
  status: AvailabilityStatus;
  notes?: string;
  updatedAt?: string;
}

export interface DateAvailabilityFilter {
  date?: string; // YYYY-MM-DD
  onlyAvailable?: boolean;
}
