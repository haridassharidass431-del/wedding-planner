import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useBookings } from '../context/BookingContext';
import { vendorService } from '../services/vendorService';
import { availabilityService } from '../services/availabilityService';
import { AvailabilityCalendar } from '../components/vendor/AvailabilityCalendar';
import { DemoNoticeBadge } from '../components/common/DemoNoticeBadge';
import { formatINR } from '../utils/currency';
import { formatDisplayDate } from '../utils/date';
import { 
  Store, 
  Calendar, 
  Users, 
  DollarSign, 
  CheckCircle2, 
  XCircle, 
  Clock, 
  Edit3, 
  Check, 
  ShieldAlert,
  Save,
  Building2,
  CalendarCheck,
  TrendingUp,
  MapPin
} from 'lucide-react';
import { BookingStatus } from '../types/booking';

export const VendorDashboardPage: React.FC = () => {
  const { user } = useAuth();
  const { bookings, updateStatus } = useBookings();

  // Find linked vendor profile or default to 'hall-thiruvarur-royal'
  const vendorId = user.vendorId || 'hall-thiruvarur-royal';
  const vendor = vendorService.getById(vendorId) || vendorService.getAll()[0];

  const [activeTab, setActiveTab] = useState<'calendar' | 'enquiries' | 'profile'>('calendar');
  const [selectedCalendarDate, setSelectedCalendarDate] = useState('2026-12-15');

  // Business Profile Form State
  const [profileForm, setProfileForm] = useState({
    name: vendor.name,
    tagline: vendor.tagline,
    location: vendor.location,
    address: vendor.address,
    startingPrice: vendor.startingPrice,
    capacity: vendor.capacity || 1000,
    description: vendor.description,
  });
  const [savedSuccess, setSavedSuccess] = useState(false);

  // Vendor Enquiries
  const vendorEnquiries = bookings.filter(b => b.vendorId === vendor.id);
  const pendingCount = vendorEnquiries.filter(b => b.status === 'pending').length;
  const confirmedCount = vendorEnquiries.filter(b => b.status === 'confirmed').length;

  const handleProfileSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    vendorService.updateVendor(vendor.id, {
      name: profileForm.name,
      tagline: profileForm.tagline,
      location: profileForm.location,
      address: profileForm.address,
      startingPrice: Number(profileForm.startingPrice),
      capacity: Number(profileForm.capacity),
      description: profileForm.description,
    });
    setSavedSuccess(true);
    setTimeout(() => setSavedSuccess(false), 3000);
  };

  const handleStatusChange = (bookingId: string, status: BookingStatus) => {
    updateStatus(bookingId, status);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Top Banner with Demo Badge */}
      <div className="bg-gradient-to-r from-plum-950 via-[#3b0764] to-[#200234] rounded-3xl p-6 sm:p-8 text-white shadow-xl flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="space-y-2">
          <div className="flex items-center gap-2">
            <span className="px-3 py-1 rounded-full bg-gold-400 text-plum-950 text-xs font-bold uppercase tracking-wider">
              Vendor Portal
            </span>
            <span className="text-xs text-plum-200">
              {vendor.categoryLabel} Manager
            </span>
          </div>

          <h1 className="font-display font-extrabold text-2xl sm:text-3xl">
            {vendor.name}
          </h1>

          <p className="text-xs sm:text-sm text-plum-200 flex items-center gap-1.5">
            <MapPin className="w-3.5 h-3.5 text-gold-400" />
            <span>{vendor.address}</span>
          </p>
        </div>

        <div className="flex items-center gap-3">
          <div className="bg-white/10 backdrop-blur-md rounded-2xl p-3 text-center border border-white/15">
            <span className="text-[10px] uppercase font-bold text-gold-300 block">Profile Score</span>
            <span className="text-xl font-bold font-display text-white">95%</span>
          </div>
          <div className="bg-white/10 backdrop-blur-md rounded-2xl p-3 text-center border border-white/15">
            <span className="text-[10px] uppercase font-bold text-gold-300 block">Active Status</span>
            <span className="text-xl font-bold font-display text-emerald-400">Live</span>
          </div>
        </div>
      </div>

      <DemoNoticeBadge variant="banner" />

      {/* KPI METRICS ROW */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white p-5 rounded-3xl border border-plum-100 shadow-sm flex items-center gap-4">
          <div className="p-3 rounded-2xl bg-plum-100 text-plum-900">
            <CalendarCheck className="w-6 h-6" />
          </div>
          <div>
            <span className="text-xs font-semibold text-slate-500 uppercase">Total Enquiries</span>
            <h3 className="font-display font-bold text-2xl text-slate-900">{vendorEnquiries.length}</h3>
          </div>
        </div>

        <div className="bg-white p-5 rounded-3xl border border-plum-100 shadow-sm flex items-center gap-4">
          <div className="p-3 rounded-2xl bg-amber-100 text-amber-900">
            <Clock className="w-6 h-6" />
          </div>
          <div>
            <span className="text-xs font-semibold text-slate-500 uppercase">Pending Review</span>
            <h3 className="font-display font-bold text-2xl text-amber-700">{pendingCount}</h3>
          </div>
        </div>

        <div className="bg-white p-5 rounded-3xl border border-plum-100 shadow-sm flex items-center gap-4">
          <div className="p-3 rounded-2xl bg-emerald-100 text-emerald-900">
            <CheckCircle2 className="w-6 h-6" />
          </div>
          <div>
            <span className="text-xs font-semibold text-slate-500 uppercase">Confirmed Dates</span>
            <h3 className="font-display font-bold text-2xl text-emerald-700">{confirmedCount}</h3>
          </div>
        </div>

        <div className="bg-white p-5 rounded-3xl border border-plum-100 shadow-sm flex items-center gap-4">
          <div className="p-3 rounded-2xl bg-gold-100 text-gold-900">
            <DollarSign className="w-6 h-6" />
          </div>
          <div>
            <span className="text-xs font-semibold text-slate-500 uppercase">Starting Price</span>
            <h3 className="font-display font-bold text-xl text-slate-900">
              {formatINR(vendor.startingPrice)}
            </h3>
          </div>
        </div>
      </div>

      {/* DASHBOARD TABS */}
      <div className="flex items-center gap-2 border-b border-slate-200 pb-2">
        <button
          onClick={() => setActiveTab('calendar')}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-2xl text-xs font-bold transition-all ${
            activeTab === 'calendar'
              ? 'bg-plum-900 text-white shadow-sm'
              : 'text-slate-600 hover:bg-slate-100'
          }`}
        >
          <Calendar className="w-4 h-4" />
          <span>Availability Calendar Manager</span>
        </button>

        <button
          onClick={() => setActiveTab('enquiries')}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-2xl text-xs font-bold transition-all ${
            activeTab === 'enquiries'
              ? 'bg-plum-900 text-white shadow-sm'
              : 'text-slate-600 hover:bg-slate-100'
          }`}
        >
          <Clock className="w-4 h-4" />
          <span>Customer Enquiries ({vendorEnquiries.length})</span>
          {pendingCount > 0 && (
            <span className="w-4 h-4 rounded-full bg-amber-500 text-white text-[9px] flex items-center justify-center font-extrabold">
              {pendingCount}
            </span>
          )}
        </button>

        <button
          onClick={() => setActiveTab('profile')}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-2xl text-xs font-bold transition-all ${
            activeTab === 'profile'
              ? 'bg-plum-900 text-white shadow-sm'
              : 'text-slate-600 hover:bg-slate-100'
          }`}
        >
          <Edit3 className="w-4 h-4" />
          <span>Edit Business Profile</span>
        </button>
      </div>

      {/* TAB 1: AVAILABILITY CALENDAR MANAGER */}
      {activeTab === 'calendar' && (
        <div className="space-y-6">
          <div className="bg-plum-50 p-4 rounded-2xl border border-plum-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
            <div className="flex items-center gap-2 text-plum-900">
              <Calendar className="w-4 h-4 text-plum-700 flex-shrink-0" />
              <span>
                <strong>Smart Calendar Controls:</strong> Click any date on the calendar below to toggle between{' '}
                <span className="text-emerald-700 font-bold">Available</span>,{' '}
                <span className="text-rose-700 font-bold">Booked</span>, or{' '}
                <span className="text-slate-700 font-bold">Blocked</span>.
              </span>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* Interactive Calendar (8 cols) */}
            <div className="lg:col-span-8">
              <AvailabilityCalendar
                vendorId={vendor.id}
                selectedDate={selectedCalendarDate}
                onSelectDate={(dt) => setSelectedCalendarDate(dt)}
                isEditable={true}
              />
            </div>

            {/* Quick Status Control Sidebar for Selected Date (4 cols) */}
            <div className="lg:col-span-4 bg-white rounded-3xl border border-plum-100 p-6 shadow-sm space-y-4">
              <div>
                <span className="text-xs font-semibold text-slate-400 uppercase">Selected Date</span>
                <h4 className="font-display font-bold text-lg text-slate-900">
                  {formatDisplayDate(selectedCalendarDate)}
                </h4>
                <p className="text-xs text-slate-500 mt-1">
                  Current Status:{' '}
                  <strong className="capitalize text-plum-950">
                    {availabilityService.getStatus(vendor.id, selectedCalendarDate)}
                  </strong>
                </p>
              </div>

              <div className="space-y-2 pt-2 border-t border-slate-100">
                <span className="text-xs font-bold text-slate-600 block">Set Date Status</span>

                <button
                  type="button"
                  onClick={() => availabilityService.setStatus(vendor.id, selectedCalendarDate, 'available')}
                  className="w-full py-2.5 px-4 bg-emerald-50 hover:bg-emerald-100 text-emerald-900 font-bold text-xs rounded-xl border border-emerald-200 flex items-center justify-between"
                >
                  <span>Mark as AVAILABLE</span>
                  <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                </button>

                <button
                  type="button"
                  onClick={() => availabilityService.setStatus(vendor.id, selectedCalendarDate, 'booked', 'Booked via Vendor Dashboard')}
                  className="w-full py-2.5 px-4 bg-rose-50 hover:bg-rose-100 text-rose-900 font-bold text-xs rounded-xl border border-rose-200 flex items-center justify-between"
                >
                  <span>Mark as BOOKED</span>
                  <XCircle className="w-4 h-4 text-rose-600" />
                </button>

                <button
                  type="button"
                  onClick={() => availabilityService.setStatus(vendor.id, selectedCalendarDate, 'blocked', 'Blocked by venue management')}
                  className="w-full py-2.5 px-4 bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold text-xs rounded-xl border border-slate-300 flex items-center justify-between"
                >
                  <span>Mark as BLOCKED / MAINTENANCE</span>
                  <ShieldAlert className="w-4 h-4 text-slate-600" />
                </button>
              </div>

              <div className="pt-2 text-[11px] text-slate-400 leading-relaxed">
                Changes take effect instantly and filter live searches on the customer page immediately.
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: CUSTOMER ENQUIRIES */}
      {activeTab === 'enquiries' && (
        <div className="space-y-4">
          {vendorEnquiries.length === 0 ? (
            <div className="bg-white rounded-3xl border border-plum-100 p-12 text-center">
              <Clock className="w-12 h-12 text-plum-300 mx-auto mb-3" />
              <h3 className="font-bold text-lg text-slate-800">No Enquiries Yet</h3>
              <p className="text-xs text-slate-500">Customer booking requests for this hall will appear here.</p>
            </div>
          ) : (
            <div className="space-y-4">
              {vendorEnquiries.map((enq) => (
                <div
                  key={enq.id}
                  className="bg-white rounded-3xl border border-plum-100 p-6 shadow-sm flex flex-col lg:flex-row lg:items-center justify-between gap-6"
                >
                  <div className="space-y-2 max-w-2xl">
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-mono font-bold text-slate-500">
                        {enq.referenceNumber}
                      </span>
                      <span className={`px-2.5 py-0.5 rounded-full text-xs font-bold uppercase ${
                        enq.status === 'confirmed'
                          ? 'bg-emerald-100 text-emerald-800'
                          : enq.status === 'declined'
                          ? 'bg-rose-100 text-rose-800'
                          : enq.status === 'completed'
                          ? 'bg-blue-100 text-blue-800'
                          : 'bg-amber-100 text-amber-800'
                      }`}>
                        {enq.status}
                      </span>
                    </div>

                    <h4 className="font-display font-bold text-lg text-slate-900">
                      {enq.customerName}
                    </h4>

                    <div className="flex flex-wrap items-center gap-4 text-xs text-slate-600">
                      <span>Email: <strong>{enq.customerEmail}</strong></span>
                      <span>Phone: <strong>{enq.customerPhone}</strong></span>
                      <span>Guests: <strong>{enq.guestCount}</strong></span>
                      <span>Event Type: <strong>{enq.eventType}</strong></span>
                    </div>

                    <p className="text-xs text-slate-600 bg-slate-50 p-3 rounded-xl border border-slate-100">
                      "{enq.message}"
                    </p>
                  </div>

                  <div className="flex flex-col items-start lg:items-end gap-3 pt-3 lg:pt-0 border-t lg:border-t-0 border-slate-100">
                    <div>
                      <span className="text-[10px] text-slate-400 block uppercase font-bold">Target Date</span>
                      <span className="text-base font-bold text-plum-950">{formatDisplayDate(enq.eventDate)}</span>
                    </div>

                    {/* Action Buttons for Vendor */}
                    <div className="flex items-center gap-2">
                      {enq.status !== 'confirmed' && (
                        <button
                          type="button"
                          onClick={() => handleStatusChange(enq.id, 'confirmed')}
                          className="px-3.5 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs rounded-xl transition-all flex items-center gap-1"
                        >
                          <Check className="w-3.5 h-3.5" />
                          <span>Accept & Confirm</span>
                        </button>
                      )}

                      {enq.status !== 'declined' && (
                        <button
                          type="button"
                          onClick={() => handleStatusChange(enq.id, 'declined')}
                          className="px-3.5 py-1.5 bg-rose-50 hover:bg-rose-100 text-rose-700 font-bold text-xs rounded-xl transition-all"
                        >
                          Decline
                        </button>
                      )}

                      {enq.status === 'confirmed' && (
                        <button
                          type="button"
                          onClick={() => handleStatusChange(enq.id, 'completed')}
                          className="px-3.5 py-1.5 bg-blue-50 hover:bg-blue-100 text-blue-700 font-bold text-xs rounded-xl transition-all"
                        >
                          Mark Completed
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* TAB 3: BUSINESS PROFILE MANAGER */}
      {activeTab === 'profile' && (
        <div className="bg-white rounded-3xl border border-plum-100 p-6 sm:p-8 max-w-3xl shadow-sm">
          <div className="flex items-center justify-between mb-6 pb-4 border-b border-slate-100">
            <div>
              <h3 className="font-display font-bold text-xl text-slate-900">
                Edit Venue Profile & Pricing
              </h3>
              <p className="text-xs text-slate-500">Update the information visible to customers on Haventra</p>
            </div>
            {savedSuccess && (
              <span className="inline-flex items-center gap-1 text-xs font-bold text-emerald-700 bg-emerald-50 px-3 py-1 rounded-full border border-emerald-200">
                <Check className="w-3.5 h-3.5" />
                <span>Changes Saved!</span>
              </span>
            )}
          </div>

          <form onSubmit={handleProfileSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Venue Name
              </label>
              <input
                type="text"
                required
                value={profileForm.name}
                onChange={(e) => setProfileForm({ ...profileForm, name: e.target.value })}
                className="w-full px-3.5 py-2 text-sm bg-slate-50 border rounded-xl focus:ring-2 focus:ring-plum-600 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Tagline / Highlight
              </label>
              <input
                type="text"
                required
                value={profileForm.tagline}
                onChange={(e) => setProfileForm({ ...profileForm, tagline: e.target.value })}
                className="w-full px-3.5 py-2 text-sm bg-slate-50 border rounded-xl focus:ring-2 focus:ring-plum-600 focus:outline-none"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Town / Region
                </label>
                <input
                  type="text"
                  required
                  value={profileForm.location}
                  onChange={(e) => setProfileForm({ ...profileForm, location: e.target.value })}
                  className="w-full px-3.5 py-2 text-sm bg-slate-50 border rounded-xl focus:ring-2 focus:ring-plum-600 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Starting Price (₹)
                </label>
                <input
                  type="number"
                  required
                  value={profileForm.startingPrice}
                  onChange={(e) => setProfileForm({ ...profileForm, startingPrice: Number(e.target.value) })}
                  className="w-full px-3.5 py-2 text-sm bg-slate-50 border rounded-xl focus:ring-2 focus:ring-plum-600 focus:outline-none"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Seating Guest Capacity
                </label>
                <input
                  type="number"
                  value={profileForm.capacity}
                  onChange={(e) => setProfileForm({ ...profileForm, capacity: Number(e.target.value) })}
                  className="w-full px-3.5 py-2 text-sm bg-slate-50 border rounded-xl focus:ring-2 focus:ring-plum-600 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Physical Address
                </label>
                <input
                  type="text"
                  value={profileForm.address}
                  onChange={(e) => setProfileForm({ ...profileForm, address: e.target.value })}
                  className="w-full px-3.5 py-2 text-sm bg-slate-50 border rounded-xl focus:ring-2 focus:ring-plum-600 focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Full Description
              </label>
              <textarea
                rows={4}
                value={profileForm.description}
                onChange={(e) => setProfileForm({ ...profileForm, description: e.target.value })}
                className="w-full px-3.5 py-2 text-sm bg-slate-50 border rounded-xl focus:ring-2 focus:ring-plum-600 focus:outline-none"
              />
            </div>

            <div className="pt-3">
              <button
                type="submit"
                className="px-6 py-3 bg-plum-900 hover:bg-plum-950 text-white text-xs font-bold rounded-xl shadow flex items-center gap-2 transition-all active:scale-95"
              >
                <Save className="w-4 h-4" />
                <span>Save Profile Updates</span>
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
