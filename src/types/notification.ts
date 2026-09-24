export type NotificationType = 
  | 'booking_request'
  | 'booking_confirmed'
  | 'booking_declined'
  | 'booking_cancelled'
  | 'system';

export interface InAppNotification {
  id: string;
  recipientId: string;
  recipientRole: 'customer' | 'vendor' | 'admin';
  title: string;
  titleTa?: string;
  message: string;
  messageTa?: string;
  bookingId?: string;
  bookingReference?: string;
  vendorName?: string;
  customerName?: string;
  eventDate?: string;
  isRead: boolean;
  createdAt: string;
  type: NotificationType;
}
