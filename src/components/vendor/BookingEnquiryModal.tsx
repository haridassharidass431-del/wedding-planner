import React, { useState } from 'react';
import { Modal } from '../common/Modal';
import { Vendor } from '../../types/vendor';
import { BookingFormData, BookingEnquiry } from '../../types/booking';
import { useBookings } from '../../context/BookingContext';
import { useAuth } from '../../context/AuthContext';
import { 
  Send, 
  CheckCircle2, 
  Calendar, 
  Users, 
  Mail, 
  Phone, 
  Sparkles,
  ArrowRight
} from 'lucide-react';
import { Link } from 'react-router-dom';

interface BookingEnquiryModalProps {
  isOpen: boolean;
  onClose: () => void;
  vendor: Vendor;
  initialDate?: string;
}

export const BookingEnquiryModal: React.FC<BookingEnquiryModalProps> = ({
  isOpen,
  onClose,
  vendor,
  initialDate = '2026-12-15'
}) => {
  const { user } = useAuth();
  const { createEnquiry } = useBookings();

  const [formData, setFormData] = useState<BookingFormData>({
    customerName: user?.name || 'Karthik & Priya',
    customerEmail: user?.email || 'karthik.priya.demo@haventra.test',
    customerPhone: user?.phone || '+91 98000 00001',
    eventDate: initialDate || '2026-12-15',
    eventType: 'Wedding & Reception',
    guestCount: 500,
    message: 'Hello, we are interested in booking your venue for our upcoming wedding celebration. Please share slot availability and package quotation.',
  });

  const [submittedEnquiry, setSubmittedEnquiry] = useState<BookingEnquiry | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    setTimeout(() => {
      const created = createEnquiry(formData, vendor);
      setSubmittedEnquiry(created);
      setLoading(false);
    }, 400);
  };

  const handleResetAndClose = () => {
    setSubmittedEnquiry(null);
    onClose();
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={handleResetAndClose}
      title={submittedEnquiry ? 'Enquiry Submitted Successfully!' : 'Send Booking Enquiry'}
      subtitle={
        submittedEnquiry 
          ? `Reference ID: ${submittedEnquiry.referenceNumber}` 
          : `For ${vendor.name} (${vendor.location})`
      }
      maxWidth="md"
    >
      {submittedEnquiry ? (
        <div className="text-center py-4 space-y-4">
          <div className="w-16 h-16 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center mx-auto">
            <CheckCircle2 className="w-10 h-10" />
          </div>

          <div>
            <h4 className="font-display font-bold text-xl text-slate-900">
              Enquiry Sent to Venue Manager
            </h4>
            <p className="text-sm text-slate-500 mt-1 max-w-sm mx-auto">
              Your booking request has been recorded in the Haventra system. You can review and track this enquiry in your profile.
            </p>
          </div>

          {/* Reference Card */}
          <div className="bg-plum-50/80 border border-plum-100 rounded-2xl p-4 text-left text-xs space-y-2 max-w-sm mx-auto">
            <div className="flex justify-between pb-1 border-b border-plum-200/50">
              <span className="text-slate-500">Booking Reference:</span>
              <strong className="text-plum-950 font-mono text-sm">{submittedEnquiry.referenceNumber}</strong>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">Venue:</span>
              <span className="font-semibold text-slate-800">{submittedEnquiry.vendorName}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">Target Date:</span>
              <span className="font-semibold text-slate-800">{submittedEnquiry.eventDate}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">Estimated Guests:</span>
              <span className="font-semibold text-slate-800">{submittedEnquiry.guestCount}</span>
            </div>
          </div>

          <div className="pt-2 flex flex-col sm:flex-row gap-2.5">
            <Link
              to="/bookings"
              onClick={handleResetAndClose}
              className="flex-1 py-2.5 px-4 bg-plum-900 hover:bg-plum-950 text-white text-xs font-bold rounded-xl flex items-center justify-center gap-2"
            >
              <span>View in My Bookings</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>

            <button
              type="button"
              onClick={handleResetAndClose}
              className="py-2.5 px-4 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold rounded-xl"
            >
              Done
            </button>
          </div>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="p-3 bg-plum-50 rounded-2xl border border-plum-100 flex items-center gap-3">
            <img
              src={vendor.primaryImage}
              alt={vendor.name}
              className="w-12 h-12 rounded-xl object-cover"
            />
            <div className="min-w-0">
              <h5 className="font-bold text-sm text-plum-950 truncate">{vendor.name}</h5>
              <span className="text-xs text-slate-500">{vendor.location} • {vendor.categoryLabel}</span>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Your Full Name
              </label>
              <input
                type="text"
                required
                value={formData.customerName}
                onChange={(e) => setFormData({ ...formData, customerName: e.target.value })}
                className="w-full px-3 py-2 text-xs bg-slate-50 border rounded-xl focus:ring-1 focus:ring-plum-600 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Phone Number
              </label>
              <input
                type="tel"
                required
                value={formData.customerPhone}
                onChange={(e) => setFormData({ ...formData, customerPhone: e.target.value })}
                className="w-full px-3 py-2 text-xs bg-slate-50 border rounded-xl focus:ring-1 focus:ring-plum-600 focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Email Address
            </label>
            <input
              type="email"
              required
              value={formData.customerEmail}
              onChange={(e) => setFormData({ ...formData, customerEmail: e.target.value })}
              className="w-full px-3 py-2 text-xs bg-slate-50 border rounded-xl focus:ring-1 focus:ring-plum-600 focus:outline-none"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Event Date
              </label>
              <input
                type="date"
                required
                value={formData.eventDate}
                onChange={(e) => setFormData({ ...formData, eventDate: e.target.value })}
                className="w-full px-3 py-2 text-xs bg-slate-50 border rounded-xl focus:ring-1 focus:ring-plum-600 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Event Type
              </label>
              <select
                value={formData.eventType}
                onChange={(e) => setFormData({ ...formData, eventType: e.target.value })}
                className="w-full px-3 py-2 text-xs bg-slate-50 border rounded-xl focus:ring-1 focus:ring-plum-600 focus:outline-none cursor-pointer"
              >
                <option value="Wedding & Reception">Wedding & Reception</option>
                <option value="Muhurtham Only">Muhurtham Only</option>
                <option value="Engagement / Betrothal">Engagement / Betrothal</option>
                <option value="Sangeet / Mehendi">Sangeet / Mehendi</option>
                <option value="Birthday / Anniversary">Birthday / Anniversary</option>
                <option value="Other Celebration">Other Celebration</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Guest Count
              </label>
              <input
                type="number"
                min="10"
                step="50"
                value={formData.guestCount}
                onChange={(e) => setFormData({ ...formData, guestCount: Number(e.target.value) })}
                className="w-full px-3 py-2 text-xs bg-slate-50 border rounded-xl focus:ring-1 focus:ring-plum-600 focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Message or Specific Requirements
            </label>
            <textarea
              rows={3}
              value={formData.message}
              onChange={(e) => setFormData({ ...formData, message: e.target.value })}
              className="w-full px-3 py-2 text-xs bg-slate-50 border rounded-xl focus:ring-1 focus:ring-plum-600 focus:outline-none"
            />
          </div>

          <div className="pt-2">
            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 px-4 bg-plum-900 hover:bg-plum-950 text-white font-bold text-sm rounded-xl shadow-lg shadow-plum-950/20 transition-all flex items-center justify-center gap-2 active:scale-95 disabled:opacity-50"
            >
              <Send className="w-4 h-4" />
              <span>{loading ? 'Sending Enquiry...' : 'Send Enquiry to Venue'}</span>
            </button>
            <p className="text-[11px] text-slate-400 text-center mt-2">
              No payment required at this step. Your enquiry will be saved directly in the Haventra system.
            </p>
          </div>
        </form>
      )}
    </Modal>
  );
};
