import { BookingEnquiry, BookingFormData, BookingStatus } from '../types/booking';
import { Vendor } from '../types/vendor';
import { getStorageItem, setStorageItem, subscribeStorage } from './storageService';
import { availabilityService } from './availabilityService';
import { notificationService } from './notificationService';
import { formatDisplayDate } from '../utils/date';

const STORAGE_KEY = 'haventra_bookings_data';

const SEED_BOOKINGS: BookingEnquiry[] = [
  {
    id: 'enq-seed-001',
    referenceNumber: 'HV-2026-1082',
    vendorId: 'hall-thiruvarur-royal',
    hallId: 'hall-thiruvarur-royal',
    vendorName: 'Royal Cauvery Grand Mahal (Demo Venue)',
    vendorLocation: 'Thiruvarur',
    vendorCategory: 'Wedding Hall',
    vendorImage: 'https://images.unsplash.com/photo-1519167758481-83f550bb49b3?auto=format&fit=crop&w=400&q=80',
    customerId: 'cust-demo-1',
    customerName: 'Karthik & Priya (Sample User)',
    customerEmail: 'karthik.priya.demo@haventra.test',
    customerPhone: '+91 98000 00001',
    eventDate: '2026-12-15',
    eventTime: 'Morning Muhurtham (6 AM - 2 PM)',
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
    hallId: 'hall-thanjavur-heritage',
    vendorName: 'Brihadeeswara Heritage Palace (Demo Venue)',
    vendorLocation: 'Thanjavur',
    vendorCategory: 'Wedding Hall',
    vendorImage: 'https://images.unsplash.com/photo-1545232979-8bf68ee9b1af?auto=format&fit=crop&w=400&q=80',
    customerId: 'cust-demo-1',
    customerName: 'Karthik & Priya (Sample User)',
    customerEmail: 'karthik.priya.demo@haventra.test',
    customerPhone: '+91 98000 00001',
    eventDate: '2026-11-20',
    eventTime: 'Evening Reception (4 PM - 11 PM)',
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
    hallId: 'party-thiruvarur-celebration',
    vendorName: 'Celebration Banquet & Rooftop (Demo Venue)',
    vendorLocation: 'Thiruvarur',
    vendorCategory: 'Party Hall',
    vendorImage: 'https://images.unsplash.com/photo-1511795409834-ef04bbd61622?auto=format&fit=crop&w=400&q=80',
    customerId: 'cust-demo-2',
    customerName: 'Meenakshi Sundaram',
    customerEmail: 'meenakshi.s@haventra.test',
    customerPhone: '+91 98000 00002',
    eventDate: '2026-10-18',
    eventTime: 'Full Day',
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

  getById(id: string): BookingEnquiry | null {
    return this.getAll().find(b => b.id === id) || null;
  },

  /**
   * Creates a new booking request with status = 'pending'.
   * Dispatches in-app notifications to both the vendor and customer.
   */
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
      hallId: vendor.id,
      vendorName: vendor.name,
      vendorLocation: vendor.location,
      vendorCategory: vendor.categoryLabel,
      vendorImage: vendor.primaryImage,
      customerId,
      customerName: form.customerName,
      customerEmail: form.customerEmail,
      customerPhone: form.customerPhone,
      eventDate: form.eventDate,
      eventTime: form.eventTime || 'Full Day',
      eventType: form.eventType,
      guestCount: Number(form.guestCount) || 100,
      message: form.message,
      status: 'pending',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };

    setStorageItem(STORAGE_KEY, [newEnquiry, ...all]);

    // Dispatch in-app notification to Vendor
    notificationService.addNotification({
      recipientId: vendor.id,
      recipientRole: 'vendor',
      title: 'New Booking Request Received',
      titleTa: 'புதிய முன்பதிவு கோரிக்கை வந்துள்ளது',
      message: `${form.customerName} requested ${vendor.name} for ${formatDisplayDate(form.eventDate)} (${form.guestCount} guests).`,
      messageTa: `${form.customerName} ${vendor.name} மண்டபத்தை ${formatDisplayDate(form.eventDate)} தேதிக்கு (${form.guestCount} விருந்தினர்கள்) கோரியுள்ளார்.`,
      bookingId: newEnquiry.id,
      bookingReference: newEnquiry.referenceNumber,
      vendorName: vendor.name,
      customerName: form.customerName,
      eventDate: form.eventDate,
      type: 'booking_request'
    });

    // Dispatch in-app confirmation notification to Customer
    notificationService.addNotification({
      recipientId: customerId,
      recipientRole: 'customer',
      title: 'Booking Request Submitted',
      titleTa: 'முன்பதிவு கோரிக்கை சமர்ப்பிக்கப்பட்டது',
      message: `Your booking request for ${vendor.name} on ${formatDisplayDate(form.eventDate)} has been submitted with status PENDING. Awaiting venue review.`,
      messageTa: `${vendor.name} மண்டபத்திற்கு ${formatDisplayDate(form.eventDate)} தேதிக்கான உங்கள் கோரிக்கை சமர்ப்பிக்கப்பட்டது. மண்டப நிர்வாகத்தின் முடிவிற்காக காத்திருக்கிறது.`,
      bookingId: newEnquiry.id,
      bookingReference: newEnquiry.referenceNumber,
      vendorName: vendor.name,
      customerName: form.customerName,
      eventDate: form.eventDate,
      type: 'booking_request'
    });

    return newEnquiry;
  },

  /**
   * Vendor accepts a booking request.
   * 1. Verifies that the requested date is not already booked.
   * 2. Prevents double-booking via atomic lockDate.
   * 3. Changes status to 'confirmed'.
   * 4. Dispatches notification to customer.
   */
  acceptBooking(id: string): { success: boolean; message?: string; booking?: BookingEnquiry } {
    const all = this.getAll();
    const index = all.findIndex(b => b.id === id);
    if (index === -1) {
      return { success: false, message: 'Booking request not found.' };
    }

    const targetBooking = all[index];

    // Verify date availability & lock
    const lockResult = availabilityService.lockDate(targetBooking.vendorId, targetBooking.eventDate);
    if (!lockResult.success) {
      return { 
        success: false, 
        message: lockResult.message || 'Cannot accept booking: Date is already booked or unavailable.' 
      };
    }

    const updated: BookingEnquiry = {
      ...targetBooking,
      status: 'confirmed',
      updatedAt: new Date().toISOString()
    };

    all[index] = updated;
    setStorageItem(STORAGE_KEY, [...all]);

    // Notify Customer
    notificationService.addNotification({
      recipientId: targetBooking.customerId,
      recipientRole: 'customer',
      title: 'Booking Request Accepted!',
      titleTa: 'முன்பதிவு ஏற்கப்பட்டது!',
      message: `Great news! ${targetBooking.vendorName} has ACCEPTED and CONFIRMED your wedding booking for ${formatDisplayDate(targetBooking.eventDate)}.`,
      messageTa: `மகிழ்ச்சியான செய்தி! ${targetBooking.vendorName} உங்கள் ${formatDisplayDate(targetBooking.eventDate)} தேதிக்கான முன்பதிவை ஏற்று உறுதி செய்தது.`,
      bookingId: targetBooking.id,
      bookingReference: targetBooking.referenceNumber,
      vendorName: targetBooking.vendorName,
      customerName: targetBooking.customerName,
      eventDate: targetBooking.eventDate,
      type: 'booking_confirmed'
    });

    return { success: true, booking: updated };
  },

  /**
   * Vendor declines a booking request with an optional reason.
   * Changes status to 'declined' and notifies customer.
   * Leaves the date available for other enquiries.
   */
  declineBooking(id: string, reason?: string): { success: boolean; booking?: BookingEnquiry } {
    const all = this.getAll();
    const index = all.findIndex(b => b.id === id);
    if (index === -1) return { success: false };

    const targetBooking = all[index];
    const updated: BookingEnquiry = {
      ...targetBooking,
      status: 'declined',
      declineReason: reason?.trim() || 'Venue is unavailable or booked for private maintenance.',
      updatedAt: new Date().toISOString()
    };

    all[index] = updated;
    setStorageItem(STORAGE_KEY, [...all]);

    // If this booking was somehow previously marked booked in availability, release it
    availabilityService.releaseDate(targetBooking.vendorId, targetBooking.eventDate);

    // Notify Customer
    notificationService.addNotification({
      recipientId: targetBooking.customerId,
      recipientRole: 'customer',
      title: 'Booking Request Declined',
      titleTa: 'முன்பதிவு நிராகரிக்கப்பட்டது',
      message: `${targetBooking.vendorName} was unable to accept your booking for ${formatDisplayDate(targetBooking.eventDate)}.${reason ? ' Reason: ' + reason : ''}`,
      messageTa: `${targetBooking.vendorName} உங்கள் ${formatDisplayDate(targetBooking.eventDate)} தேதிக்கான முன்பதிவை நிராகரித்துள்ளது.${reason ? ' காரணம்: ' + reason : ''}`,
      bookingId: targetBooking.id,
      bookingReference: targetBooking.referenceNumber,
      vendorName: targetBooking.vendorName,
      customerName: targetBooking.customerName,
      eventDate: targetBooking.eventDate,
      type: 'booking_declined'
    });

    return { success: true, booking: updated };
  },

  /**
   * Cancels a booking (Customer or Vendor).
   * Releases the locked date if it was confirmed.
   */
  cancelBooking(id: string, cancelledBy: 'customer' | 'vendor'): { success: boolean; booking?: BookingEnquiry } {
    const all = this.getAll();
    const index = all.findIndex(b => b.id === id);
    if (index === -1) return { success: false };

    const targetBooking = all[index];
    const wasConfirmed = targetBooking.status === 'confirmed';

    const updated: BookingEnquiry = {
      ...targetBooking,
      status: 'cancelled',
      updatedAt: new Date().toISOString()
    };

    all[index] = updated;
    setStorageItem(STORAGE_KEY, [...all]);

    if (wasConfirmed) {
      availabilityService.releaseDate(targetBooking.vendorId, targetBooking.eventDate);
    }

    // Notify other party
    if (cancelledBy === 'customer') {
      notificationService.addNotification({
        recipientId: targetBooking.vendorId,
        recipientRole: 'vendor',
        title: 'Booking Cancelled by Customer',
        titleTa: 'வாடிக்கையாளரால் முன்பதிவு ரத்து செய்யப்பட்டது',
        message: `${targetBooking.customerName} cancelled their booking for ${formatDisplayDate(targetBooking.eventDate)}. The date has been released.`,
        messageTa: `${targetBooking.customerName} ${formatDisplayDate(targetBooking.eventDate)} தேதிக்கான முன்பதிவை ரத்து செய்துள்ளார். தேதி விடுவிக்கப்பட்டது.`,
        bookingId: targetBooking.id,
        bookingReference: targetBooking.referenceNumber,
        vendorName: targetBooking.vendorName,
        customerName: targetBooking.customerName,
        eventDate: targetBooking.eventDate,
        type: 'booking_cancelled'
      });
    } else {
      notificationService.addNotification({
        recipientId: targetBooking.customerId,
        recipientRole: 'customer',
        title: 'Booking Cancelled by Venue',
        titleTa: 'மண்டபத்தால் முன்பதிவு ரத்து செய்யப்பட்டது',
        message: `${targetBooking.vendorName} cancelled the booking for ${formatDisplayDate(targetBooking.eventDate)}.`,
        messageTa: `${targetBooking.vendorName} ${formatDisplayDate(targetBooking.eventDate)} தேதிக்கான முன்பதிவை ரத்து செய்துள்ளது.`,
        bookingId: targetBooking.id,
        bookingReference: targetBooking.referenceNumber,
        vendorName: targetBooking.vendorName,
        customerName: targetBooking.customerName,
        eventDate: targetBooking.eventDate,
        type: 'booking_cancelled'
      });
    }

    return { success: true, booking: updated };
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
