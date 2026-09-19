export type BookingStatus = 'pending' | 'confirmed' | 'declined' | 'completed';

export interface BookingEnquiry {
  id: string;
  referenceNumber: string;
  vendorId: string;
  vendorName: string;
  vendorLocation: string;
  vendorCategory: string;
  vendorImage: string;
  customerId: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  eventDate: string; // YYYY-MM-DD
  eventType: string; // 'Wedding' | 'Reception' | 'Engagement' | 'Birthday / Party' | 'Other'
  guestCount: number;
  message: string;
  status: BookingStatus;
  createdAt: string;
  updatedAt: string;
}

export interface BookingFormData {
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  eventDate: string;
  eventType: string;
  guestCount: number;
  message: string;
}
