import { AvailabilityStatus, VendorAvailability } from '../types/availability';
import { DEMO_AVAILABILITY } from '../data/demoVendors';
import { getStorageItem, setStorageItem, subscribeStorage } from './storageService';

const STORAGE_KEY = 'haventra_availability_data';

export const availabilityService = {
  /**
   * Initializes availability storage with seed demo records if not already populated.
   */
  init(): void {
    const existing = getStorageItem<VendorAvailability[] | null>(STORAGE_KEY, null);
    if (!existing || existing.length === 0) {
      setStorageItem(STORAGE_KEY, DEMO_AVAILABILITY);
    }
  },

  getAll(): VendorAvailability[] {
    this.init();
    return getStorageItem<VendorAvailability[]>(STORAGE_KEY, DEMO_AVAILABILITY);
  },

  /**
   * Returns availability status ('available' | 'booked' | 'blocked') for a given vendor and date (YYYY-MM-DD).
   */
  getStatus(vendorId: string, dateStr: string): AvailabilityStatus {
    if (!vendorId || !dateStr) return 'available';
    const all = this.getAll();
    const match = all.find(item => item.vendorId === vendorId && item.date === dateStr);
    return match ? match.status : 'available';
  },

  /**
   * Checks if a vendor is open/available on a specific date.
   */
  isAvailable(vendorId: string, dateStr: string): boolean {
    return this.getStatus(vendorId, dateStr) === 'available';
  },

  /**
   * Retrieves all date statuses for a vendor in a given month.
   */
  getMonthMap(vendorId: string, year: number, monthZeroIndexed: number): Record<string, AvailabilityStatus> {
    const all = this.getAll();
    const monthStr = String(monthZeroIndexed + 1).padStart(2, '0');
    const prefix = `${year}-${monthStr}-`;

    const map: Record<string, AvailabilityStatus> = {};
    all
      .filter(item => item.vendorId === vendorId && item.date.startsWith(prefix))
      .forEach(item => {
        map[item.date] = item.status;
      });

    return map;
  },

  /**
   * Updates or inserts availability for a specific vendor and date.
   */
  setStatus(vendorId: string, dateStr: string, status: AvailabilityStatus, notes?: string): void {
    const all = this.getAll();
    const index = all.findIndex(item => item.vendorId === vendorId && item.date === dateStr);

    const updatedItem: VendorAvailability = {
      vendorId,
      date: dateStr,
      status,
      notes,
      updatedAt: new Date().toISOString()
    };

    let updatedList: VendorAvailability[];
    if (index >= 0) {
      updatedList = [...all];
      updatedList[index] = updatedItem;
    } else {
      updatedList = [...all, updatedItem];
    }

    setStorageItem(STORAGE_KEY, updatedList);
  },

  subscribe(callback: (items: VendorAvailability[]) => void): () => void {
    return subscribeStorage(STORAGE_KEY, callback);
  }
};
