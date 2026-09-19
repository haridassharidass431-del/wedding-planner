export interface FacilityOption {
  id: string;
  label: string;
  iconName?: string;
  category: 'essential' | 'comfort' | 'hospitality';
}

export const FACILITIES_LIST: FacilityOption[] = [
  { id: 'ac', label: 'Centralized Air Conditioning', iconName: 'Wind', category: 'comfort' },
  { id: 'parking', label: 'Dedicated Car Parking (100+ Cars)', iconName: 'Car', category: 'essential' },
  { id: 'dining', label: 'Spacious Dining Hall', iconName: 'Utensils', category: 'essential' },
  { id: 'generator', label: '100% Power Generator Backup', iconName: 'Zap', category: 'essential' },
  { id: 'green-rooms', label: 'Bride & Groom AC Suites', iconName: 'Home', category: 'comfort' },
  { id: 'guest-rooms', label: 'Guest Accommodation Rooms', iconName: 'Bed', category: 'hospitality' },
  { id: 'kitchen', label: 'Full Commercial Kitchen', iconName: 'Flame', category: 'essential' },
  { id: 'elevator', label: 'Elevator & Wheelchair Access', iconName: 'ArrowUpDown', category: 'comfort' },
  { id: 'sound-lights', label: 'Stage Sound & Lighting', iconName: 'Music', category: 'comfort' },
  { id: 'cctv', label: '24/7 CCTV & Security', iconName: 'Shield', category: 'essential' },
];
