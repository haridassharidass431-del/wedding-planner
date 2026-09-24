import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useBookings } from '../context/BookingContext';
import { useLanguage } from '../context/LanguageContext';
import { vendorService } from '../services/vendorService';
import { availabilityService } from '../services/availabilityService';
import { AvailabilityCalendar } from '../components/vendor/AvailabilityCalendar';
import { VendorAIAssistantWidget } from '../components/ai/VendorAIAssistantWidget';
import { DemoNoticeBadge } from '../components/common/DemoNoticeBadge';
import { formatINR } from '../utils/currency';
import { formatDisplayDate } from '../utils/date';
import { TAMIL_NADU_LOCATIONS } from '../data/locations';
import { ServiceCategory, Vendor } from '../types/vendor';
import { BookingStatus, BookingEnquiry } from '../types/booking';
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
  MapPin,
  User as UserIcon,
  Phone,
  Image as ImageIcon,
  Plus,
  Trash2,
  Tag,
  Sparkles,
  X,
  AlertCircle,
  AlertTriangle,
  Lock,
  Mail,
  Languages,
  CheckCheck,
  Ban,
  UtensilsCrossed,
  Map
} from 'lucide-react';

const CATEGORY_OPTIONS: { id: ServiceCategory; labelEn: string; labelTa: string }[] = [
  { id: 'wedding-hall', labelEn: 'Wedding Hall', labelTa: 'திருமண மண்டபம்' },
  { id: 'party-hall', labelEn: 'Party Hall / Mini Hall', labelTa: 'பார்ட்டி ஹால்' },
  { id: 'catering', labelEn: 'Catering & Food Service', labelTa: 'உணவு கேட்டரிங்' },
  { id: 'photography', labelEn: 'Photography & Videography', labelTa: 'புகைப்படம் & வீடியோ' },
  { id: 'decoration', labelEn: 'Stage & Mandapam Decoration', labelTa: 'அலங்காரம்' },
  { id: 'makeup', labelEn: 'Bridal Makeup & Styling', labelTa: 'மணப்பெண் அலங்காரம்' },
  { id: 'wedding-cars', labelEn: 'Wedding Cars & Travel', labelTa: 'திருமண வாகனங்கள்' },
  { id: 'wedding-shopping', labelEn: 'Bridal Wear & Shopping', labelTa: 'ஆடைகள்' },
  { id: 'invitations', labelEn: 'Wedding Cards & Invitations', labelTa: 'அழைப்பிதழ்' },
];

const SUGGESTED_SERVICES = [
  'Centralized AC',
  'Spacious Car Parking',
  'Dining Hall (500+)',
  'Air-Conditioned Guest Rooms',
  'Elevated Muhurtham Stage',
  'Full Generator Backup',
  'In-House Sound & Lighting',
  'Drone Aerial Coverage',
  'Traditional Banana Leaf Feast',
  'Modern Buffet Counter',
  'Fresh Floral Mandapam',
  'CCTV & Security Staff',
  'Bridal Dressing Suite',
  'Kitchen Utensils & Gas Stove',
];

const PREDEFINED_DECLINE_REASONS = [
  'Date is already committed for private family event',
  'Hall capacity cannot comfortably accommodate the requested guest count',
  'Mandapam is scheduled for mandatory maintenance and repainting',
  'Required auspicious time slot overlaps with another confirmed booking',
  'Services requested are outside our operational service area'
];

export const VendorDashboardPage: React.FC = () => {
  const { user } = useAuth();
  const { t, language } = useLanguage();
  const { bookings, acceptBooking, declineBooking, updateStatus } = useBookings();

  // Find linked vendor profile or default to 'hall-thiruvarur-royal'
  const vendorId = user?.vendorId || 'hall-thiruvarur-royal';
  const initialVendor = vendorService.getById(vendorId) || vendorService.getAll()[0];
  const [vendor, setVendor] = useState<Vendor>(initialVendor);

  const [activeTab, setActiveTab] = useState<'calendar' | 'enquiries' | 'profile'>('calendar');
  const [selectedCalendarDate, setSelectedCalendarDate] = useState('2026-12-15');

  // Business Profile Form State (Strictly NO Passwords)
  const [isEditingProfile, setIsEditingProfile] = useState(false);
  const [profileForm, setProfileForm] = useState({
    name: vendor.name,
    ownerFirstName: vendor.ownerFirstName || vendor.contactPerson?.split(' ')[0] || '',
    ownerLastName: vendor.ownerLastName || vendor.contactPerson?.split(' ').slice(1).join(' ') || '',
    contactEmail: vendor.contactEmail || user?.email || 'vendor@haventra.test',
    contactPhone: vendor.contactPhone || '',
    address: vendor.address || '',
    location: vendor.location || 'Thiruvarur',
    city: vendor.city || vendor.location || 'Thiruvarur',
    district: vendor.district || 'Thiruvarur',
    pincode: vendor.pincode || '',
    category: vendor.category,
    description: vendor.description || '',
    facilities: [...(vendor.facilities || [])],
    primaryImage: vendor.primaryImage || '',
    images: [...(vendor.images || [])],
    tagline: vendor.tagline || '',
    startingPrice: vendor.startingPrice || 0,
    maxPrice: vendor.maxPrice || (vendor.startingPrice * 1.5) || 0,
    capacity: vendor.capacity || 1000,
    diningCapacity: vendor.diningCapacity || 500,
    mapCoordinates: vendor.mapCoordinates || '',
    preferredLanguage: vendor.preferredLanguage || 'en',
  });

  const [newFacilityInput, setNewFacilityInput] = useState('');
  const [newImageUrlInput, setNewImageUrlInput] = useState('');
  const [formError, setFormError] = useState<string | null>(null);
  const [savedSuccess, setSavedSuccess] = useState(false);

  // Booking Actions Feedback State
  const [bookingActionError, setBookingActionError] = useState<string | null>(null);
  const [bookingActionSuccess, setBookingActionSuccess] = useState<string | null>(null);

  // Decline Modal State
  const [declineModalTarget, setDeclineModalTarget] = useState<BookingEnquiry | null>(null);
  const [selectedDeclineReason, setSelectedDeclineReason] = useState(PREDEFINED_DECLINE_REASONS[0]);
  const [customDeclineReason, setCustomDeclineReason] = useState('');

  // Vendor Enquiries
  const vendorEnquiries = bookings.filter(b => b.vendorId === vendor.id);
  const pendingCount = vendorEnquiries.filter(b => b.status === 'pending').length;
  const confirmedCount = vendorEnquiries.filter(b => b.status === 'confirmed').length;

  // Detect multiple pending requests for same date (conflict detection)
  const pendingByDate: Record<string, number> = {};
  vendorEnquiries.filter(b => b.status === 'pending').forEach(b => {
    pendingByDate[b.eventDate] = (pendingByDate[b.eventDate] || 0) + 1;
  });

  const handleProfileSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    if (!profileForm.name.trim()) {
      setFormError('Business name cannot be empty.');
      return;
    }
    if (!profileForm.ownerFirstName.trim()) {
      setFormError('Owner First Name cannot be empty.');
      return;
    }
    if (!profileForm.contactPhone.trim()) {
      setFormError('Contact phone number is required.');
      return;
    }

    const compiledContactPerson = `${profileForm.ownerFirstName.trim()} ${profileForm.ownerLastName.trim()}`.trim();
    const categoryObj = CATEGORY_OPTIONS.find(c => c.id === profileForm.category);
    const categoryLabel = categoryObj ? (language === 'ta' ? categoryObj.labelTa : categoryObj.labelEn) : profileForm.category;

    const updated = vendorService.updateVendor(vendor.id, {
      name: profileForm.name.trim(),
      contactPerson: compiledContactPerson,
      ownerFirstName: profileForm.ownerFirstName.trim(),
      ownerLastName: profileForm.ownerLastName.trim() || undefined,
      contactPhone: profileForm.contactPhone.trim(),
      address: profileForm.address.trim(),
      location: profileForm.location,
      city: profileForm.city.trim() || profileForm.location,
      district: profileForm.district.trim() || undefined,
      pincode: profileForm.pincode.trim() || undefined,
      category: profileForm.category,
      categoryLabel: categoryLabel,
      tagline: profileForm.tagline.trim() || profileForm.name.trim(),
      startingPrice: Number(profileForm.startingPrice) || 0,
      maxPrice: Number(profileForm.maxPrice) || undefined,
      capacity: Number(profileForm.capacity) || 0,
      diningCapacity: Number(profileForm.diningCapacity) || undefined,
      description: profileForm.description.trim(),
      facilities: profileForm.facilities,
      primaryImage: profileForm.primaryImage.trim() || vendor.primaryImage,
      images: profileForm.images.filter(img => img.trim().length > 0),
      mapCoordinates: profileForm.mapCoordinates.trim() || undefined,
      preferredLanguage: profileForm.preferredLanguage as 'en' | 'ta',
    });

    if (updated) {
      setVendor(updated);
    }
    setIsEditingProfile(false);
    setSavedSuccess(true);
    setTimeout(() => setSavedSuccess(false), 3500);
  };

  const handleCancelProfile = () => {
    setProfileForm({
      name: vendor.name,
      ownerFirstName: vendor.ownerFirstName || vendor.contactPerson?.split(' ')[0] || '',
      ownerLastName: vendor.ownerLastName || vendor.contactPerson?.split(' ').slice(1).join(' ') || '',
      contactEmail: vendor.contactEmail || user?.email || 'vendor@haventra.test',
      contactPhone: vendor.contactPhone || '',
      address: vendor.address || '',
      location: vendor.location || 'Thiruvarur',
      city: vendor.city || vendor.location || 'Thiruvarur',
      district: vendor.district || 'Thiruvarur',
      pincode: vendor.pincode || '',
      category: vendor.category,
      description: vendor.description || '',
      facilities: [...(vendor.facilities || [])],
      primaryImage: vendor.primaryImage || '',
      images: [...(vendor.images || [])],
      tagline: vendor.tagline || '',
      startingPrice: vendor.startingPrice || 0,
      maxPrice: vendor.maxPrice || (vendor.startingPrice * 1.5) || 0,
      capacity: vendor.capacity || 1000,
      diningCapacity: vendor.diningCapacity || 500,
      mapCoordinates: vendor.mapCoordinates || '',
      preferredLanguage: vendor.preferredLanguage || 'en',
    });
    setIsEditingProfile(false);
    setFormError(null);
  };

  const toggleFacility = (facility: string) => {
    setProfileForm(prev => {
      const exists = prev.facilities.includes(facility);
      if (exists) {
        return { ...prev, facilities: prev.facilities.filter(f => f !== facility) };
      } else {
        return { ...prev, facilities: [...prev.facilities, facility] };
      }
    });
  };

  const handleAddCustomFacility = (e: React.KeyboardEvent | React.MouseEvent) => {
    if ('key' in e && e.key !== 'Enter') return;
    e.preventDefault();
    const trimmed = newFacilityInput.trim();
    if (!trimmed) return;
    if (!profileForm.facilities.includes(trimmed)) {
      setProfileForm(prev => ({ ...prev, facilities: [...prev.facilities, trimmed] }));
    }
    setNewFacilityInput('');
  };

  const handleRemoveFacility = (facility: string) => {
    setProfileForm(prev => ({
      ...prev,
      facilities: prev.facilities.filter(f => f !== facility)
    }));
  };

  const handleAddImage = () => {
    const trimmed = newImageUrlInput.trim();
    if (!trimmed) return;
    if (!profileForm.images.includes(trimmed)) {
      setProfileForm(prev => ({ ...prev, images: [...prev.images, trimmed] }));
    }
    setNewImageUrlInput('');
  };

  const handleRemoveImage = (indexToRemove: number) => {
    setProfileForm(prev => ({
      ...prev,
      images: prev.images.filter((_, idx) => idx !== indexToRemove)
    }));
  };

  // Accept with Atomic Date Locking & Concurrency Protection
  const handleAccept = (bookingId: string) => {
    setBookingActionError(null);
    setBookingActionSuccess(null);

    const result = acceptBooking(bookingId);
    if (!result.success) {
      setBookingActionError(result.message || 'Cannot accept booking: Date is already booked or unavailable.');
    } else {
      setBookingActionSuccess(
        `Booking ${result.booking?.referenceNumber} accepted! The date ${formatDisplayDate(result.booking?.eventDate || '')} is locked.`
      );
      setTimeout(() => setBookingActionSuccess(null), 4500);
    }
  };

  // Open Decline Reason Modal
  const handleOpenDecline = (enquiry: BookingEnquiry) => {
    setBookingActionError(null);
    setBookingActionSuccess(null);
    setDeclineModalTarget(enquiry);
    setSelectedDeclineReason(PREDEFINED_DECLINE_REASONS[0]);
    setCustomDeclineReason('');
  };

  // Confirm Decline
  const handleConfirmDecline = () => {
    if (!declineModalTarget) return;
    const finalReason = customDeclineReason.trim() || selectedDeclineReason;
    const result = declineBooking(declineModalTarget.id, finalReason);
    if (result.success) {
      setBookingActionSuccess(`Booking ${declineModalTarget.referenceNumber} has been declined. Customer has been notified.`);
      setTimeout(() => setBookingActionSuccess(null), 4000);
    }
    setDeclineModalTarget(null);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Top Banner with Demo Badge */}
      <div className="bg-gradient-to-r from-plum-950 via-[#3b0764] to-[#200234] rounded-3xl p-6 sm:p-8 text-white shadow-xl flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="space-y-2">
          <div className="flex items-center gap-2">
            <span className="px-3 py-1 rounded-full bg-gold-400 text-plum-950 text-xs font-bold uppercase tracking-wider">
              {t('vendorAccount')}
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
            <span className="text-xl font-bold font-display text-white">98%</span>
          </div>
          <div className="bg-white/10 backdrop-blur-md rounded-2xl p-3 text-center border border-white/15">
            <span className="text-[10px] uppercase font-bold text-gold-300 block">Active Status</span>
            <span className="text-xl font-bold font-display text-emerald-400">Live</span>
          </div>
        </div>
      </div>

      <DemoNoticeBadge variant="banner" />

      {/* Action Notification Banners */}
      {bookingActionSuccess && (
        <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs sm:text-sm flex items-center gap-2 shadow-sm animate-in fade-in">
          <CheckCircle2 className="w-5 h-5 text-emerald-600 flex-shrink-0" />
          <span className="font-semibold">{bookingActionSuccess}</span>
        </div>
      )}

      {bookingActionError && (
        <div className="p-4 rounded-2xl bg-rose-50 border border-rose-200 text-rose-800 text-xs sm:text-sm flex items-center gap-2 shadow-sm animate-in fade-in">
          <AlertTriangle className="w-5 h-5 text-rose-600 flex-shrink-0" />
          <span className="font-semibold">{bookingActionError}</span>
        </div>
      )}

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
            <span className="text-xs font-semibold text-slate-500 uppercase">Price Range</span>
            <h3 className="font-display font-bold text-base sm:text-lg text-slate-900 truncate">
              {formatINR(vendor.startingPrice)} - {formatINR(vendor.maxPrice || vendor.startingPrice * 1.5)}
            </h3>
          </div>
        </div>
      </div>

      {/* DASHBOARD TABS */}
      <div className="flex items-center gap-2 border-b border-slate-200 pb-2 overflow-x-auto whitespace-nowrap">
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
          <span>{t('bookingRequests')} ({vendorEnquiries.length})</span>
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
          <span>{t('profile')} & {t('editProfile')}</span>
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

      {/* TAB 2: CUSTOMER BOOKING REQUESTS & AI INTELLIGENCE */}
      {activeTab === 'enquiries' && (
        <div className="space-y-6">
          {/* AI Decision Support Assistant Widget */}
          <VendorAIAssistantWidget vendorId={vendor.id} />

          {vendorEnquiries.length === 0 ? (
            <div className="bg-white rounded-3xl border border-plum-100 p-12 text-center">
              <Clock className="w-12 h-12 text-plum-300 mx-auto mb-3" />
              <h3 className="font-bold text-lg text-slate-800">No Enquiries Yet</h3>
              <p className="text-xs text-slate-500">Customer booking requests for this hall will appear here.</p>
            </div>
          ) : (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="font-display font-bold text-lg text-slate-900">
                  {t('bookingRequests')} ({vendorEnquiries.length})
                </h3>
                <span className="text-xs text-slate-500">
                  {pendingCount} awaiting your decision
                </span>
              </div>

              {vendorEnquiries.map((enq) => {
                const hasConflict = pendingByDate[enq.eventDate] > 1 && enq.status === 'pending';
                return (
                  <div
                    key={enq.id}
                    className={`bg-white rounded-3xl border p-6 shadow-sm flex flex-col lg:flex-row lg:items-center justify-between gap-6 transition-all ${
                      hasConflict ? 'border-amber-300 ring-2 ring-amber-100' : 'border-plum-100'
                    }`}
                  >
                    <div className="space-y-3 max-w-2xl">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-xs font-mono font-bold text-slate-500 bg-slate-100 px-2 py-0.5 rounded">
                          {enq.referenceNumber}
                        </span>
                        <span className={`px-2.5 py-0.5 rounded-full text-xs font-bold uppercase ${
                          enq.status === 'confirmed'
                            ? 'bg-emerald-100 text-emerald-800'
                            : enq.status === 'declined'
                            ? 'bg-rose-100 text-rose-800'
                            : enq.status === 'cancelled'
                            ? 'bg-slate-200 text-slate-700'
                            : enq.status === 'completed'
                            ? 'bg-blue-100 text-blue-800'
                            : 'bg-amber-100 text-amber-800'
                        }`}>
                          {enq.status}
                        </span>

                        {hasConflict && (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-100 text-amber-800 border border-amber-300 animate-pulse">
                            <AlertTriangle className="w-3 h-3 text-amber-600" />
                            <span>Date Conflict ({pendingByDate[enq.eventDate]} competing enquiries)</span>
                          </span>
                        )}
                      </div>

                      <h4 className="font-display font-bold text-lg text-slate-900">
                        {enq.customerName}
                      </h4>

                      <div className="flex flex-wrap items-center gap-4 text-xs text-slate-600">
                        <span className="flex items-center gap-1">
                          <Mail className="w-3.5 h-3.5 text-plum-600" />
                          <strong>{enq.customerEmail}</strong>
                        </span>
                        <span className="flex items-center gap-1">
                          <Phone className="w-3.5 h-3.5 text-plum-600" />
                          <strong>{enq.customerPhone}</strong>
                        </span>
                        <span>Guests: <strong>{enq.guestCount}</strong></span>
                        <span>Event: <strong>{enq.eventType}</strong></span>
                        <span>Slot: <strong>{enq.eventTime || 'Full Day'}</strong></span>
                      </div>

                      {enq.message && (
                        <p className="text-xs text-slate-600 bg-slate-50 p-3 rounded-xl border border-slate-100 italic">
                          "{enq.message}"
                        </p>
                      )}

                      {enq.status === 'declined' && enq.declineReason && (
                        <div className="p-2.5 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-800">
                          <strong>Decline Reason Given:</strong> {enq.declineReason}
                        </div>
                      )}
                    </div>

                    {/* Right side: Target Date & Decision Buttons */}
                    <div className="flex flex-col items-start lg:items-end gap-3 pt-3 lg:pt-0 border-t lg:border-t-0 border-slate-100 flex-shrink-0">
                      <div>
                        <span className="text-[10px] text-slate-400 block uppercase font-bold lg:text-right">Target Date</span>
                        <span className="text-base font-bold text-plum-950 block">{formatDisplayDate(enq.eventDate)}</span>
                      </div>

                      {/* Action Buttons for Vendor */}
                      <div className="flex flex-wrap items-center gap-2">
                        {enq.status === 'pending' && (
                          <>
                            <button
                              type="button"
                              onClick={() => handleAccept(enq.id)}
                              className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs rounded-xl shadow-xs transition-all flex items-center gap-1.5 active:scale-95"
                            >
                              <Check className="w-4 h-4" />
                              <span>{t('acceptBooking')}</span>
                            </button>

                            <button
                              type="button"
                              onClick={() => handleOpenDecline(enq)}
                              className="px-3.5 py-2 bg-rose-50 hover:bg-rose-100 text-rose-700 font-bold text-xs rounded-xl border border-rose-200 transition-all active:scale-95"
                            >
                              <span>{t('declineBooking')}</span>
                            </button>
                          </>
                        )}

                        {enq.status === 'confirmed' && (
                          <button
                            type="button"
                            onClick={() => updateStatus(enq.id, 'completed')}
                            className="px-3.5 py-2 bg-blue-50 hover:bg-blue-100 text-blue-700 font-bold text-xs rounded-xl transition-all flex items-center gap-1"
                          >
                            <CheckCheck className="w-3.5 h-3.5" />
                            <span>Mark Completed</span>
                          </button>
                        )}

                        {(enq.status === 'declined' || enq.status === 'cancelled') && (
                          <span className="text-xs text-slate-400 italic">
                            Closed
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* TAB 3: BUSINESS PROFILE MANAGER */}
      {activeTab === 'profile' && (
        <div className="space-y-6">
          {/* Success Banner */}
          {savedSuccess && (
            <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs sm:text-sm flex items-center justify-between shadow-sm animate-in fade-in">
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-5 h-5 text-emerald-600 flex-shrink-0" />
                <span className="font-semibold">Business profile updated and saved successfully!</span>
              </div>
              <button
                onClick={() => setSavedSuccess(false)}
                className="text-emerald-700 hover:text-emerald-950 text-xs font-bold"
              >
                Dismiss
              </button>
            </div>
          )}

          {/* Error Banner */}
          {formError && (
            <div className="p-4 rounded-2xl bg-rose-50 border border-rose-200 text-rose-800 text-xs sm:text-sm flex items-center gap-2 shadow-sm animate-in fade-in">
              <AlertCircle className="w-5 h-5 text-rose-600 flex-shrink-0" />
              <span>{formError}</span>
            </div>
          )}

          {!isEditingProfile ? (
            /* VIEW MODE */
            <div className="bg-white rounded-3xl border border-plum-100 p-6 sm:p-8 shadow-sm space-y-8">
              {/* Profile Top Bar */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-slate-100">
                <div className="flex items-center gap-4">
                  <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-2xl overflow-hidden border-2 border-plum-300 shadow-sm flex-shrink-0 bg-slate-100">
                    <img
                      src={vendor.primaryImage}
                      alt={vendor.name}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <h2 className="font-display font-bold text-xl sm:text-2xl text-slate-900">
                        {vendor.name}
                      </h2>
                      <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-plum-100 text-plum-900">
                        {vendor.categoryLabel}
                      </span>
                    </div>
                    <p className="text-xs sm:text-sm text-slate-500 mt-1">
                      {vendor.tagline || 'Verified Haventra Wedding Partner'}
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => setIsEditingProfile(true)}
                  className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-2xl bg-plum-900 hover:bg-plum-950 text-white text-xs sm:text-sm font-bold shadow-md transition-all active:scale-95"
                >
                  <Edit3 className="w-4 h-4" />
                  <span>{t('editProfile')}</span>
                </button>
              </div>

              {/* Vendor Details Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 text-sm">
                <div className="p-4 rounded-2xl bg-slate-50 border border-slate-100 space-y-1">
                  <span className="text-xs font-semibold text-slate-400 block uppercase tracking-wider">
                    {t('businessName')}
                  </span>
                  <p className="font-bold text-slate-900 text-base">{vendor.name}</p>
                </div>

                <div className="p-4 rounded-2xl bg-slate-50 border border-slate-100 space-y-1">
                  <span className="text-xs font-semibold text-slate-400 block uppercase tracking-wider">
                    {t('ownerName')}
                  </span>
                  <p className="font-bold text-slate-900 text-base flex items-center gap-1.5">
                    <UserIcon className="w-4 h-4 text-plum-700" />
                    <span>{vendor.contactPerson || 'Authorized Manager'}</span>
                  </p>
                </div>

                <div className="p-4 rounded-2xl bg-slate-50 border border-slate-100 space-y-1">
                  <span className="text-xs font-semibold text-slate-400 block uppercase tracking-wider">
                    Email (Read-Only)
                  </span>
                  <p className="font-semibold text-slate-800 flex items-center gap-1.5 truncate">
                    <Mail className="w-4 h-4 text-plum-700 flex-shrink-0" />
                    <span className="truncate">{vendor.contactEmail || user?.email}</span>
                  </p>
                </div>

                <div className="p-4 rounded-2xl bg-slate-50 border border-slate-100 space-y-1">
                  <span className="text-xs font-semibold text-slate-400 block uppercase tracking-wider">
                    {t('phoneNumber')}
                  </span>
                  <p className="font-bold text-slate-900 text-base flex items-center gap-1.5">
                    <Phone className="w-4 h-4 text-plum-700" />
                    <span>{vendor.contactPhone || 'Contact details active'}</span>
                  </p>
                </div>

                <div className="p-4 rounded-2xl bg-slate-50 border border-slate-100 space-y-1">
                  <span className="text-xs font-semibold text-slate-400 block uppercase tracking-wider">
                    {t('location')} & Region
                  </span>
                  <p className="font-bold text-slate-900 text-base flex items-center gap-1.5">
                    <MapPin className="w-4 h-4 text-plum-700" />
                    <span>{vendor.city || vendor.location}{vendor.district ? `, ${vendor.district}` : ''}</span>
                  </p>
                </div>

                <div className="p-4 rounded-2xl bg-slate-50 border border-slate-100 space-y-1">
                  <span className="text-xs font-semibold text-slate-400 block uppercase tracking-wider">
                    {t('priceRange')}
                  </span>
                  <p className="font-bold text-slate-900 text-base">
                    {formatINR(vendor.startingPrice)} - {formatINR(vendor.maxPrice || vendor.startingPrice * 1.5)}
                  </p>
                </div>

                <div className="p-4 rounded-2xl bg-slate-50 border border-slate-100 space-y-1">
                  <span className="text-xs font-semibold text-slate-400 block uppercase tracking-wider">
                    Seating Capacity
                  </span>
                  <p className="font-bold text-slate-900 text-base flex items-center gap-1.5">
                    <Users className="w-4 h-4 text-plum-700" />
                    <span>{vendor.capacity || 1000} Guests</span>
                  </p>
                </div>

                <div className="p-4 rounded-2xl bg-slate-50 border border-slate-100 space-y-1">
                  <span className="text-xs font-semibold text-slate-400 block uppercase tracking-wider">
                    Dining Capacity
                  </span>
                  <p className="font-bold text-slate-900 text-base flex items-center gap-1.5">
                    <UtensilsCrossed className="w-4 h-4 text-plum-700" />
                    <span>{vendor.diningCapacity || 500} Guests</span>
                  </p>
                </div>

                <div className="p-4 rounded-2xl bg-slate-50 border border-slate-100 space-y-1">
                  <span className="text-xs font-semibold text-slate-400 block uppercase tracking-wider">
                    {t('preferredLanguage')}
                  </span>
                  <p className="font-bold text-slate-900 text-base flex items-center gap-1.5">
                    <Languages className="w-4 h-4 text-plum-700" />
                    <span>{vendor.preferredLanguage === 'ta' ? 'தமிழ் (Tamil)' : 'English'}</span>
                  </p>
                </div>
              </div>

              {/* Physical Address */}
              <div className="p-4 rounded-2xl bg-slate-50 border border-slate-100 space-y-1">
                <span className="text-xs font-semibold text-slate-400 block uppercase tracking-wider">
                  {t('addressLabel')}
                </span>
                <p className="font-medium text-slate-800 text-sm">
                  {vendor.address} {vendor.pincode ? `- ${vendor.pincode}` : ''}
                </p>
              </div>

              {/* Map Coordinates if added */}
              {vendor.mapCoordinates && (
                <div className="p-4 rounded-2xl bg-slate-50 border border-slate-100 space-y-1">
                  <span className="text-xs font-semibold text-slate-400 block uppercase tracking-wider">
                    {t('mapCoordinates')}
                  </span>
                  <p className="font-mono text-xs text-slate-700 flex items-center gap-1.5">
                    <Map className="w-3.5 h-3.5 text-plum-700" />
                    <span>{vendor.mapCoordinates}</span>
                  </p>
                </div>
              )}

              {/* Description */}
              <div className="p-4 rounded-2xl bg-slate-50 border border-slate-100 space-y-2">
                <span className="text-xs font-semibold text-slate-400 block uppercase tracking-wider">
                  {t('descriptionLabel')}
                </span>
                <p className="text-sm text-slate-700 leading-relaxed whitespace-pre-line">
                  {vendor.description}
                </p>
              </div>

              {/* Services & Facilities */}
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <h4 className="text-xs font-bold text-slate-700 uppercase tracking-wider">
                    {t('services')} & {t('facilities')} ({vendor.facilities?.length || 0})
                  </h4>
                </div>
                <div className="flex flex-wrap gap-2">
                  {vendor.facilities && vendor.facilities.length > 0 ? (
                    vendor.facilities.map((facility, idx) => (
                      <span
                        key={idx}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-plum-50 border border-plum-200 text-plum-900 text-xs font-semibold"
                      >
                        <Check className="w-3.5 h-3.5 text-plum-700" />
                        <span>{facility}</span>
                      </span>
                    ))
                  ) : (
                    <span className="text-xs text-slate-400 italic">No specific services added yet.</span>
                  )}
                </div>
              </div>

              {/* Photos Gallery View */}
              <div className="space-y-3">
                <h4 className="text-xs font-bold text-slate-700 uppercase tracking-wider">
                  {t('photosLabel')} ({1 + (vendor.images?.length || 0)})
                </h4>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  <div className="relative rounded-2xl overflow-hidden border border-slate-200 aspect-video shadow-xs group">
                    <img
                      src={vendor.primaryImage}
                      alt="Primary cover"
                      className="w-full h-full object-cover group-hover:scale-105 transition-all"
                    />
                    <span className="absolute bottom-2 left-2 px-2 py-0.5 rounded-md bg-black/70 text-white text-[10px] font-bold">
                      Primary Cover
                    </span>
                  </div>
                  {vendor.images?.map((img, idx) => (
                    <div
                      key={idx}
                      className="relative rounded-2xl overflow-hidden border border-slate-200 aspect-video shadow-xs group"
                    >
                      <img
                        src={img}
                        alt={`Gallery ${idx + 1}`}
                        className="w-full h-full object-cover group-hover:scale-105 transition-all"
                      />
                    </div>
                  ))}
                </div>
              </div>

              {/* Bottom Quick Edit Trigger */}
              <div className="pt-2 flex justify-end">
                <button
                  type="button"
                  onClick={() => setIsEditingProfile(true)}
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-2xl bg-plum-900 hover:bg-plum-950 text-white text-xs sm:text-sm font-bold shadow-md transition-all active:scale-95"
                >
                  <Edit3 className="w-4 h-4" />
                  <span>{t('editProfile')}</span>
                </button>
              </div>
            </div>
          ) : (
            /* EDIT MODE */
            <div className="bg-white rounded-3xl border border-plum-100 p-6 sm:p-8 shadow-sm">
              <div className="flex items-center justify-between mb-6 pb-4 border-b border-slate-100">
                <div>
                  <h3 className="font-display font-bold text-xl sm:text-2xl text-slate-900">
                    {t('editProfile')}
                  </h3>
                  <p className="text-xs text-slate-500 mt-1">
                    Update all vendor credentials, services, contact and media visible to clients. Strictly no passwords exposed.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={handleCancelProfile}
                  className="p-2 rounded-xl text-slate-400 hover:text-slate-600 hover:bg-slate-100"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <form onSubmit={handleProfileSubmit} className="space-y-6">
                {/* 1. Business Name & Category */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1.5">
                      {t('businessName')} *
                    </label>
                    <input
                      type="text"
                      required
                      value={profileForm.name}
                      onChange={(e) => setProfileForm({ ...profileForm, name: e.target.value })}
                      placeholder="e.g. Royal Thiruvarur Mahal"
                      className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:bg-white focus:ring-2 focus:ring-plum-600 focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1.5">
                      {t('categoryTitle')} *
                    </label>
                    <select
                      value={profileForm.category}
                      onChange={(e) => setProfileForm({ ...profileForm, category: e.target.value as ServiceCategory })}
                      className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:bg-white focus:ring-2 focus:ring-plum-600 focus:outline-none"
                    >
                      {CATEGORY_OPTIONS.map((opt) => (
                        <option key={opt.id} value={opt.id}>
                          {language === 'ta' ? opt.labelTa : opt.labelEn}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                {/* 2. Owner First Name & Last Name */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1.5">
                      {t('ownerFirstName')} *
                    </label>
                    <input
                      type="text"
                      required
                      value={profileForm.ownerFirstName}
                      onChange={(e) => setProfileForm({ ...profileForm, ownerFirstName: e.target.value })}
                      placeholder="e.g. Sundaram"
                      className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:bg-white focus:ring-2 focus:ring-plum-600 focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1.5">
                      {t('ownerLastName')}
                    </label>
                    <input
                      type="text"
                      value={profileForm.ownerLastName}
                      onChange={(e) => setProfileForm({ ...profileForm, ownerLastName: e.target.value })}
                      placeholder="e.g. Kalyanasundaram"
                      className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:bg-white focus:ring-2 focus:ring-plum-600 focus:outline-none"
                    />
                  </div>
                </div>

                {/* 3. Read-Only Email & Phone Number */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <div className="flex items-center justify-between mb-1.5">
                      <label className="text-xs font-bold text-slate-700">
                        Contact Email
                      </label>
                      <span className="text-[10px] text-amber-700 font-semibold flex items-center gap-1">
                        <Lock className="w-3 h-3" />
                        <span>{t('emailCannotBeChanged')}</span>
                      </span>
                    </div>
                    <input
                      type="email"
                      disabled
                      value={profileForm.contactEmail}
                      className="w-full px-4 py-2.5 bg-slate-100 border border-slate-200 rounded-xl text-sm text-slate-500 cursor-not-allowed font-medium select-none"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1.5">
                      {t('phoneNumber')} *
                    </label>
                    <input
                      type="tel"
                      required
                      value={profileForm.contactPhone}
                      onChange={(e) => setProfileForm({ ...profileForm, contactPhone: e.target.value })}
                      placeholder="+91 98424 55667"
                      className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:bg-white focus:ring-2 focus:ring-plum-600 focus:outline-none"
                    />
                  </div>
                </div>

                {/* 4. Location Hub & Full Physical Address */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1.5">
                      {t('location')} (Service Hub) *
                    </label>
                    <select
                      value={profileForm.location}
                      onChange={(e) => {
                        setProfileForm({ 
                          ...profileForm, 
                          location: e.target.value,
                          city: profileForm.city || e.target.value 
                        });
                      }}
                      className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:bg-white focus:ring-2 focus:ring-plum-600 focus:outline-none"
                    >
                      {TAMIL_NADU_LOCATIONS.map((loc) => (
                        <option key={loc.id} value={loc.name}>
                          {loc.name} ({loc.district})
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1.5">
                      {t('addressLabel')} *
                    </label>
                    <input
                      type="text"
                      required
                      value={profileForm.address}
                      onChange={(e) => setProfileForm({ ...profileForm, address: e.target.value })}
                      placeholder="Street, Landmark, Door No"
                      className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:bg-white focus:ring-2 focus:ring-plum-600 focus:outline-none"
                    />
                  </div>
                </div>

                {/* 5. City, District, Pincode */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1.5">
                      {t('city')}
                    </label>
                    <input
                      type="text"
                      value={profileForm.city}
                      onChange={(e) => setProfileForm({ ...profileForm, city: e.target.value })}
                      placeholder="Thiruvarur"
                      className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:bg-white focus:ring-2 focus:ring-plum-600 focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1.5">
                      {t('district')}
                    </label>
                    <input
                      type="text"
                      value={profileForm.district}
                      onChange={(e) => setProfileForm({ ...profileForm, district: e.target.value })}
                      placeholder="Thiruvarur District"
                      className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:bg-white focus:ring-2 focus:ring-plum-600 focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1.5">
                      {t('pincode')}
                    </label>
                    <input
                      type="text"
                      maxLength={6}
                      value={profileForm.pincode}
                      onChange={(e) => setProfileForm({ ...profileForm, pincode: e.target.value })}
                      placeholder="610001"
                      className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:bg-white focus:ring-2 focus:ring-plum-600 focus:outline-none font-mono"
                    />
                  </div>
                </div>

                {/* 6. Starting Price, Max Price, Seating Capacity, Dining Capacity */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1.5">
                      {t('startingPrice')} (₹) *
                    </label>
                    <input
                      type="number"
                      required
                      min={0}
                      value={profileForm.startingPrice}
                      onChange={(e) => setProfileForm({ ...profileForm, startingPrice: Number(e.target.value) })}
                      className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:bg-white focus:ring-2 focus:ring-plum-600 focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1.5">
                      Max Budget (₹)
                    </label>
                    <input
                      type="number"
                      min={0}
                      value={profileForm.maxPrice}
                      onChange={(e) => setProfileForm({ ...profileForm, maxPrice: Number(e.target.value) })}
                      className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:bg-white focus:ring-2 focus:ring-plum-600 focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1.5">
                      Seating {t('capacity')}
                    </label>
                    <input
                      type="number"
                      min={0}
                      value={profileForm.capacity}
                      onChange={(e) => setProfileForm({ ...profileForm, capacity: Number(e.target.value) })}
                      className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:bg-white focus:ring-2 focus:ring-plum-600 focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1.5">
                      Dining {t('capacity')}
                    </label>
                    <input
                      type="number"
                      min={0}
                      value={profileForm.diningCapacity}
                      onChange={(e) => setProfileForm({ ...profileForm, diningCapacity: Number(e.target.value) })}
                      className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:bg-white focus:ring-2 focus:ring-plum-600 focus:outline-none"
                    />
                  </div>
                </div>

                {/* 7. Tagline & Map Coordinates */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1.5">
                      Tagline / Highlight Summary
                    </label>
                    <input
                      type="text"
                      value={profileForm.tagline}
                      onChange={(e) => setProfileForm({ ...profileForm, tagline: e.target.value })}
                      placeholder="e.g. Grand Centralized AC Muhurtham Hall on South Main Street"
                      className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:bg-white focus:ring-2 focus:ring-plum-600 focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1.5">
                      {t('mapCoordinates')} / Google Maps Link
                    </label>
                    <input
                      type="text"
                      value={profileForm.mapCoordinates}
                      onChange={(e) => setProfileForm({ ...profileForm, mapCoordinates: e.target.value })}
                      placeholder="e.g. 10.7725° N, 79.6368° E or Maps URL"
                      className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:bg-white focus:ring-2 focus:ring-plum-600 focus:outline-none"
                    />
                  </div>
                </div>

                {/* 8. Preferred Language */}
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1.5">
                    {t('preferredLanguage')} (Communication)
                  </label>
                  <select
                    value={profileForm.preferredLanguage}
                    onChange={(e) => setProfileForm({ ...profileForm, preferredLanguage: e.target.value as 'en' | 'ta' })}
                    className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:bg-white focus:ring-2 focus:ring-plum-600 focus:outline-none"
                  >
                    <option value="en">English (Default)</option>
                    <option value="ta">தமிழ் (Tamil)</option>
                  </select>
                </div>

                {/* 9. Description */}
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1.5">
                    {t('descriptionLabel')} *
                  </label>
                  <textarea
                    rows={4}
                    required
                    value={profileForm.description}
                    onChange={(e) => setProfileForm({ ...profileForm, description: e.target.value })}
                    placeholder="Provide a thorough, alluring overview of your venue, services, dining capacity, catering policies, parking amenities, etc..."
                    className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:bg-white focus:ring-2 focus:ring-plum-600 focus:outline-none"
                  />
                </div>

                {/* 10. Services & Facilities Checklist */}
                <div className="space-y-3 pt-2">
                  <label className="block text-xs font-bold text-slate-700">
                    {t('services')} & {t('facilities')}
                  </label>
                  <p className="text-[11px] text-slate-500">
                    Select the key facilities you provide to help customers filter and book your venue:
                  </p>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                    {SUGGESTED_SERVICES.map((facility, idx) => {
                      const isChecked = profileForm.facilities.includes(facility);
                      return (
                        <button
                          key={idx}
                          type="button"
                          onClick={() => toggleFacility(facility)}
                          className={`p-2.5 rounded-xl border text-left text-xs font-medium transition-all flex items-center gap-2 ${
                            isChecked
                              ? 'bg-plum-900 border-plum-900 text-white shadow-xs'
                              : 'bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100'
                          }`}
                        >
                          <div
                            className={`w-4 h-4 rounded flex items-center justify-center flex-shrink-0 ${
                              isChecked ? 'bg-white text-plum-900' : 'border border-slate-300'
                            }`}
                          >
                            {isChecked && <Check className="w-3 h-3 stroke-[3]" />}
                          </div>
                          <span className="truncate">{facility}</span>
                        </button>
                      );
                    })}
                  </div>

                  {/* Add Custom Facility */}
                  <div className="flex gap-2 pt-2">
                    <input
                      type="text"
                      value={newFacilityInput}
                      onChange={(e) => setNewFacilityInput(e.target.value)}
                      onKeyDown={handleAddCustomFacility}
                      placeholder="Add custom service (e.g. Valet Parking, Nadaswaram Troupe)..."
                      className="flex-1 px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:bg-white focus:ring-2 focus:ring-plum-600 focus:outline-none"
                    />
                    <button
                      type="button"
                      onClick={handleAddCustomFacility}
                      className="px-4 py-2 bg-plum-100 hover:bg-plum-200 text-plum-900 text-xs font-bold rounded-xl flex items-center gap-1.5"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>Add</span>
                    </button>
                  </div>

                  {/* Active Facility Tags */}
                  {profileForm.facilities.length > 0 && (
                    <div className="flex flex-wrap gap-1.5 pt-1">
                      {profileForm.facilities.map((fac, idx) => (
                        <span
                          key={idx}
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-slate-100 text-slate-700 text-xs"
                        >
                          <span>{fac}</span>
                          <button
                            type="button"
                            onClick={() => handleRemoveFacility(fac)}
                            className="hover:text-rose-600 ml-0.5"
                          >
                            <X className="w-3 h-3" />
                          </button>
                        </span>
                      ))}
                    </div>
                  )}
                </div>

                {/* 11. Photos & Gallery Manager */}
                <div className="space-y-3 pt-2">
                  <label className="block text-xs font-bold text-slate-700">
                    {t('photosLabel')}
                  </label>

                  {/* Primary Cover Image */}
                  <div className="space-y-1.5">
                    <span className="text-[11px] text-slate-500 font-semibold block">
                      Primary Cover Image URL:
                    </span>
                    <div className="flex gap-3 items-center">
                      <input
                        type="url"
                        value={profileForm.primaryImage}
                        onChange={(e) => setProfileForm({ ...profileForm, primaryImage: e.target.value })}
                        placeholder="https://images.unsplash.com/..."
                        className="flex-1 px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:bg-white focus:ring-2 focus:ring-plum-600 focus:outline-none"
                      />
                      {profileForm.primaryImage && (
                        <div className="w-12 h-10 rounded-lg overflow-hidden border border-slate-200 flex-shrink-0">
                          <img
                            src={profileForm.primaryImage}
                            alt="Cover preview"
                            className="w-full h-full object-cover"
                          />
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Add Gallery Photos */}
                  <div className="space-y-1.5 pt-1">
                    <span className="text-[11px] text-slate-500 font-semibold block">
                      Add Additional Gallery Images:
                    </span>
                    <div className="flex gap-2">
                      <input
                        type="url"
                        value={newImageUrlInput}
                        onChange={(e) => setNewImageUrlInput(e.target.value)}
                        placeholder="Paste image URL (https://...)"
                        className="flex-1 px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:bg-white focus:ring-2 focus:ring-plum-600 focus:outline-none"
                      />
                      <button
                        type="button"
                        onClick={handleAddImage}
                        className="px-4 py-2 bg-plum-100 hover:bg-plum-200 text-plum-900 text-xs font-bold rounded-xl flex items-center gap-1.5"
                      >
                        <Plus className="w-3.5 h-3.5" />
                        <span>Add Photo</span>
                      </button>
                    </div>
                  </div>

                  {/* Active Gallery Thumbnails */}
                  {profileForm.images.length > 0 && (
                    <div className="grid grid-cols-3 sm:grid-cols-5 gap-2.5 pt-2">
                      {profileForm.images.map((img, idx) => (
                        <div key={idx} className="relative rounded-xl overflow-hidden border border-slate-200 aspect-video group">
                          <img src={img} alt={`Gallery ${idx}`} className="w-full h-full object-cover" />
                          <button
                            type="button"
                            onClick={() => handleRemoveImage(idx)}
                            className="absolute top-1 right-1 p-1 bg-black/60 hover:bg-rose-600 text-white rounded-lg transition-colors"
                          >
                            <Trash2 className="w-3 h-3" />
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* Form Action Buttons */}
                <div className="pt-4 border-t border-slate-100 flex items-center gap-3">
                  <button
                    type="submit"
                    className="inline-flex items-center gap-2 px-6 py-3 rounded-2xl bg-plum-900 hover:bg-plum-950 text-white text-xs sm:text-sm font-bold shadow-md transition-all active:scale-95"
                  >
                    <Save className="w-4 h-4" />
                    <span>{t('saveChanges')}</span>
                  </button>

                  <button
                    type="button"
                    onClick={handleCancelProfile}
                    className="px-5 py-3 rounded-2xl border border-slate-300 text-slate-700 hover:bg-slate-50 text-xs sm:text-sm font-semibold transition-colors"
                  >
                    {t('cancel')}
                  </button>
                </div>
              </form>
            </div>
          )}
        </div>
      )}

      {/* DECLINE REASON DIALOG MODAL */}
      {declineModalTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4 animate-in fade-in">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 sm:p-7 shadow-2xl space-y-4 border border-slate-200 animate-in zoom-in-95">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div className="flex items-center gap-2 text-rose-700">
                <Ban className="w-5 h-5" />
                <h3 className="font-display font-bold text-lg text-slate-900">
                  {t('declineBooking')}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setDeclineModalTarget(null)}
                className="p-1 rounded-lg text-slate-400 hover:text-slate-600"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-1">
              <p className="text-xs text-slate-600">
                Declining request <strong>{declineModalTarget.referenceNumber}</strong> from <strong>{declineModalTarget.customerName}</strong> for <strong>{formatDisplayDate(declineModalTarget.eventDate)}</strong>.
              </p>
              <p className="text-[11px] text-slate-500">
                Please provide a polite, professional reason. This will be sent as an in-app notification to the customer.
              </p>
            </div>

            {/* Quick Reason Selection */}
            <div className="space-y-2">
              <label className="block text-xs font-bold text-slate-700">
                Select Common Reason:
              </label>
              <div className="space-y-1.5">
                {PREDEFINED_DECLINE_REASONS.map((reason, idx) => (
                  <label
                    key={idx}
                    className={`flex items-start gap-2.5 p-2.5 rounded-xl border text-xs cursor-pointer transition-colors ${
                      selectedDeclineReason === reason && !customDeclineReason
                        ? 'bg-plum-50 border-plum-300 text-plum-950 font-medium'
                        : 'bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100'
                    }`}
                  >
                    <input
                      type="radio"
                      name="declineReason"
                      checked={selectedDeclineReason === reason && !customDeclineReason}
                      onChange={() => {
                        setSelectedDeclineReason(reason);
                        setCustomDeclineReason('');
                      }}
                      className="mt-0.5 text-plum-900 focus:ring-plum-600"
                    />
                    <span>{reason}</span>
                  </label>
                ))}
              </div>
            </div>

            {/* Custom Reason input */}
            <div className="space-y-1.5">
              <label className="block text-xs font-bold text-slate-700">
                Or enter custom explanation:
              </label>
              <textarea
                rows={2}
                value={customDeclineReason}
                onChange={(e) => setCustomDeclineReason(e.target.value)}
                placeholder="Optional specific notes for the customer..."
                className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:bg-white focus:ring-2 focus:ring-plum-600 focus:outline-none"
              />
            </div>

            <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-100">
              <button
                type="button"
                onClick={() => setDeclineModalTarget(null)}
                className="px-4 py-2 border border-slate-200 rounded-xl text-xs font-semibold text-slate-700 hover:bg-slate-50"
              >
                {t('cancel')}
              </button>

              <button
                type="button"
                onClick={handleConfirmDecline}
                className="px-5 py-2 bg-rose-600 hover:bg-rose-700 text-white rounded-xl text-xs font-bold shadow-sm transition-all"
              >
                {t('confirmDecline')}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
