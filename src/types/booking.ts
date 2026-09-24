export type BookingStatus = 'pending' | 'confirmed' | 'declined' | 'cancelled' | 'completed';

export interface BookingEnquiry {
  id: string;
  referenceNumber: string;
  vendorId: string;
  hallId?: string; // Specific hall alias / ID
  vendorName: string;
  vendorLocation: string;
  vendorCategory: string;
  vendorImage: string;
  customerId: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  eventDate: string; // YYYY-MM-DD
  eventTime?: string; // 'Full Day' | 'Morning Muhurtham (6 AM - 2 PM)' | 'Evening Reception (4 PM - 11 PM)'
  eventType: string; // 'Wedding' | 'Reception' | 'Engagement' | 'Birthday / Party' | 'Other'
  guestCount: number;
  message: string;
  status: BookingStatus;
  declineReason?: string;
  vendorResponse?: string;
  createdAt: string;
  updatedAt: string;
}

export interface BookingFormData {
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  eventDate: string;
  eventTime?: string;
  eventType: string;
  guestCount: number;
  message: string;
}
