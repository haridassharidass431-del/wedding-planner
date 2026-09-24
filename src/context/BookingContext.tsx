import React, { createContext, useContext, useState, useEffect } from 'react';
import { BookingEnquiry, BookingFormData, BookingStatus } from '../types/booking';
import { Vendor } from '../types/vendor';
import { bookingService } from '../services/bookingService';
import { useAuth } from './AuthContext';

interface BookingContextType {
  bookings: BookingEnquiry[];
  customerBookings: BookingEnquiry[];
  vendorBookings: (vendorId: string) => BookingEnquiry[];
  createEnquiry: (formData: BookingFormData, vendor: Vendor) => BookingEnquiry;
  acceptBooking: (id: string) => { success: boolean; message?: string; booking?: BookingEnquiry };
  declineBooking: (id: string, reason?: string) => { success: boolean; booking?: BookingEnquiry };
  cancelBooking: (id: string, cancelledBy?: 'customer' | 'vendor') => { success: boolean; booking?: BookingEnquiry };
  updateStatus: (id: string, status: BookingStatus) => void;
}

const BookingContext = createContext<BookingContextType | undefined>(undefined);

export const BookingProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [bookings, setBookings] = useState<BookingEnquiry[]>(() => bookingService.getAll());
  const { user } = useAuth();

  useEffect(() => {
    const unsubscribe = bookingService.subscribe((updated) => {
      setBookings(updated);
    });
    return unsubscribe;
  }, []);

  const createEnquiry = (formData: BookingFormData, vendor: Vendor): BookingEnquiry => {
    return bookingService.createEnquiry(formData, vendor, user?.id || 'cust-demo-1');
  };

  const acceptBooking = (id: string) => {
    return bookingService.acceptBooking(id);
  };

  const declineBooking = (id: string, reason?: string) => {
    return bookingService.declineBooking(id, reason);
  };

  const cancelBooking = (id: string, cancelledBy: 'customer' | 'vendor' = 'customer') => {
    return bookingService.cancelBooking(id, cancelledBy);
  };

  const updateStatus = (id: string, status: BookingStatus) => {
    bookingService.updateStatus(id, status);
  };

  const customerBookings = user 
    ? bookings.filter(b => b.customerId === user.id || b.customerEmail === user.email) 
    : bookings.filter(b => b.customerId === 'cust-demo-1');

  const vendorBookings = (vendorId: string) => {
    return bookings.filter(b => b.vendorId === vendorId);
  };

  return (
    <BookingContext.Provider
      value={{
        bookings,
        customerBookings,
        vendorBookings,
        createEnquiry,
        acceptBooking,
        declineBooking,
        cancelBooking,
        updateStatus,
      }}
    >
      {children}
    </BookingContext.Provider>
  );
};

export const useBookings = (): BookingContextType => {
  const context = useContext(BookingContext);
  if (!context) {
    throw new Error('useBookings must be used within a BookingProvider');
  }
  return context;
};
