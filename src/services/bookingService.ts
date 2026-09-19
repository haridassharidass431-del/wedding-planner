import { BookingEnquiry, BookingFormData, BookingStatus } from '../types/booking';
import { Vendor } from '../types/vendor';
import { getStorageItem, setStorageItem, subscribeStorage } from './storageService';

const STORAGE_KEY = 'haventra_bookings_data';

const SEED_BOOKINGS: BookingEnquiry[] = [
  {
    id: 'enq-seed-001',
    referenceNumber: 'HV-2026-1082',
    vendorId: 'hall-thiruvarur-royal',
    vendorName: 'Royal Cauvery Grand Mahal (Demo Venue)',
    vendorLocation: 'Thiruvarur',
    vendorCategory: 'Wedding Hall',
    vendorImage: 'https://images.unsplash.com/photo-1519167758481-83f550bb49b3?auto=format&fit=crop&w=400&q=80',
    customerId: 'cust-demo-1',
    customerName: 'Karthik & Priya (Sample User)',
    customerEmail: 'karthik.priya.demo@haventra.test',
    customerPhone: '+91 98000 00001',
    eventDate: '2026-12-15',
    eventType: 'Wedding & Reception',
    guestCount: 800,
    message: 'Hello, we are planning our wedding on 15th December 2026. Looking for availability of the main mandapam and dining hall along with 10 guest rooms.',
    status: 'pending',
    createdAt: '2026-09-10T14:30:00Z',
    updatedAt: '2026-09-10T14:30:00Z',
  },
  {
    id: 'enq-seed-002',
    referenceNumber: 'HV-2026-0941',
    vendorId: 'hall-thanjavur-heritage',
    vendorName: 'Brihadeeswara Heritage Palace (Demo Venue)',
    vendorLocation: 'Thanjavur',
    vendorCategory: 'Wedding Hall',
    vendorImage: 'https://images.unsplash.com/photo-1545232979-8bf68ee9b1af?auto=format&fit=crop&w=400&q=80',
    customerId: 'cust-demo-1',
    customerName: 'Karthik & Priya (Sample User)',
    customerEmail: 'karthik.priya.demo@haventra.test',
    customerPhone: '+91 98000 00001',
    eventDate: '2026-11-20',
    eventType: 'Engagement & Sangeet',
    guestCount: 350,
    message: 'Enquiring about the outdoor lawn for our evening engagement ceremony.',
    status: 'confirmed',
    createdAt: '2026-09-02T11:00:00Z',
    updatedAt: '2026-09-03T09:15:00Z',
  },
  {
    id: 'enq-seed-003',
    referenceNumber: 'HV-2026-0814',
    vendorId: 'party-thiruvarur-celebration',
    vendorName: 'Celebration Banquet & Rooftop (Demo Venue)',
    vendorLocation: 'Thiruvarur',
    vendorCategory: 'Party Hall',
    vendorImage: 'https://images.unsplash.com/photo-1511795409834-ef04bbd61622?auto=format&fit=crop&w=400&q=80',
    customerId: 'cust-demo-2',
    customerName: 'Meenakshi Sundaram',
    customerEmail: 'meenakshi.s@haventra.test',
    customerPhone: '+91 98000 00002',
    eventDate: '2026-10-18',
    eventType: 'Birthday / Anniversary',
    guestCount: 150,
    message: 'Interested in evening booking with DJ lighting and buffet area.',
    status: 'completed',
    createdAt: '2026-08-20T10:00:00Z',
    updatedAt: '2026-08-21T15:00:00Z',
  }
];

export const bookingService = {
  init(): void {
    const existing = getStorageItem<BookingEnquiry[] | null>(STORAGE_KEY, null);
    if (!existing || existing.length === 0) {
      setStorageItem(STORAGE_KEY, SEED_BOOKINGS);
    }
  },

  getAll(): BookingEnquiry[] {
    this.init();
    return getStorageItem<BookingEnquiry[]>(STORAGE_KEY, SEED_BOOKINGS);
  },

  getByCustomer(customerId: string): BookingEnquiry[] {
    return this.getAll().filter(b => b.customerId === customerId);
  },

  getByVendor(vendorId: string): BookingEnquiry[] {
    return this.getAll().filter(b => b.vendorId === vendorId);
  },

  createEnquiry(
    form: BookingFormData, 
    vendor: Vendor, 
    customerId: string = 'cust-demo-1'
  ): BookingEnquiry {
    const all = this.getAll();
    const randomRef = Math.floor(1000 + Math.random() * 9000);
    const newEnquiry: BookingEnquiry = {
      id: `enq-${Date.now()}`,
      referenceNumber: `HV-2026-${randomRef}`,
      vendorId: vendor.id,
      vendorName: vendor.name,
      vendorLocation: vendor.location,
      vendorCategory: vendor.categoryLabel,
      vendorImage: vendor.primaryImage,
      customerId,
      customerName: form.customerName,
      customerEmail: form.customerEmail,
      customerPhone: form.customerPhone,
      eventDate: form.eventDate,
      eventType: form.eventType,
      guestCount: Number(form.guestCount) || 100,
      message: form.message,
      status: 'pending',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };

    setStorageItem(STORAGE_KEY, [newEnquiry, ...all]);
    return newEnquiry;
  },

  updateStatus(id: string, status: BookingStatus): BookingEnquiry | null {
    const all = this.getAll();
    const index = all.findIndex(b => b.id === id);
    if (index === -1) return null;

    const updated: BookingEnquiry = {
      ...all[index],
      status,
      updatedAt: new Date().toISOString()
    };

    all[index] = updated;
    setStorageItem(STORAGE_KEY, [...all]);
    return updated;
  },

  subscribe(callback: (items: BookingEnquiry[]) => void): () => void {
    return subscribeStorage(STORAGE_KEY, callback);
  }
};
