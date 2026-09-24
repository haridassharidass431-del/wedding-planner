import React, { useState } from 'react';
import { useParams, useSearchParams, Link, useNavigate } from 'react-router-dom';
import { vendorService } from '../services/vendorService';
import { availabilityService } from '../services/availabilityService';
import { VendorGallery } from '../components/vendor/VendorGallery';
import { AvailabilityCalendar } from '../components/vendor/AvailabilityCalendar';
import { HallBookingCalendarModal } from '../components/vendor/HallBookingCalendarModal';
import { DemoNoticeBadge } from '../components/common/DemoNoticeBadge';
import { useFavorites } from '../context/FavoritesContext';
import { useLanguage } from '../context/LanguageContext';
import { formatINR } from '../utils/currency';
import { formatDisplayDate } from '../utils/date';
import { 
  MapPin, 
  Users, 
  Heart, 
  Share2, 
  CheckCircle2, 
  Calendar, 
  ArrowLeft,
  Phone,
  Mail,
  Building,
  Sparkles,
  Info,
  ShieldCheck,
  Send
} from 'lucide-react';

export const VendorDetailsPage: React.FC = () => {
  const { vendorId } = useParams<{ vendorId: string }>();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  const [targetDate, setTargetDate] = useState<string>(
    searchParams.get('date') || '2026-12-15'
  );
  const [enquiryModalOpen, setEnquiryModalOpen] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);

  const { isSaved, toggleFavorite } = useFavorites();
  const { t, language } = useLanguage();

  const vendor = vendorService.getById(vendorId || '');

  if (!vendor) {
    return (
      <div className="max-w-xl mx-auto py-20 px-4 text-center">
        <h2 className="text-2xl font-bold text-slate-900 mb-2">Venue Not Found</h2>
        <p className="text-slate-500 mb-6">The requested vendor profile does not exist or has been removed.</p>
        <Link
          to="/wedding-halls"
          className="inline-flex items-center gap-2 px-5 py-2.5 bg-plum-900 text-white rounded-xl font-semibold text-sm"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Venues</span>
        </Link>
      </div>
    );
  }

  const saved = isSaved(vendor.id);
  const dateStatus = availabilityService.getStatus(vendor.id, targetDate);

  const handleShare = () => {
    navigator.clipboard.writeText(window.location.href);
    setCopiedLink(true);
    setTimeout(() => setCopiedLink(false), 2000);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 pb-28 lg:pb-8 space-y-8">
      {/* Top Breadcrumbs & Action Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <Link
          to={vendor.category === 'party-hall' ? '/party-halls' : '/wedding-halls'}
          className="inline-flex items-center gap-2 text-xs font-semibold text-slate-500 hover:text-plum-900 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to {vendor.categoryLabel} Listings</span>
        </Link>

        <div className="flex items-center gap-2">
          {/* Share button */}
          <button
            onClick={handleShare}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-white border border-slate-200 hover:bg-slate-50 rounded-xl text-xs font-semibold text-slate-700 shadow-sm"
          >
            <Share2 className="w-3.5 h-3.5" />
            <span>{copiedLink ? 'Link Copied!' : 'Share'}</span>
          </button>

          {/* Favorite button */}
          <button
            onClick={() => toggleFavorite(vendor.id)}
            className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-semibold border shadow-sm transition-all ${
              saved
                ? 'bg-rose-50 border-rose-200 text-rose-600'
                : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
            }`}
          >
            <Heart className={`w-3.5 h-3.5 ${saved ? 'fill-current' : ''}`} />
            <span>{saved ? 'Saved' : 'Save'}</span>
          </button>
        </div>
      </div>

      {/* Official Demo Vendor Disclaimer Banner */}
      <DemoNoticeBadge variant="banner" className="shadow-sm" />

      {/* Large Image Gallery */}
      <VendorGallery images={vendor.images} vendorName={vendor.name} />

      {/* Main Two-Column Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left Column: Details, Description, Facilities (8 cols) */}
        <div className="lg:col-span-8 space-y-8">
          {/* Header Info */}
          <div className="bg-white rounded-3xl border border-plum-100 p-6 sm:p-8 shadow-sm space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="px-3 py-1 rounded-full bg-plum-50 text-plum-900 text-xs font-bold border border-plum-200">
                {vendor.categoryLabel}
              </span>
              <span className="px-3 py-1 rounded-full bg-gold-50 text-amber-900 text-xs font-bold uppercase tracking-wider border border-gold-200">
                {vendor.priceTier} Tier
              </span>
            </div>

            <h1 className="font-display text-2xl sm:text-4xl font-extrabold text-slate-900 leading-tight">
              {vendor.name}
            </h1>

            <p className="text-base text-slate-600 font-medium leading-relaxed">
              {vendor.tagline}
            </p>

            <div className="flex flex-wrap items-center gap-4 text-xs sm:text-sm text-slate-600 pt-2 border-t border-slate-100">
              <div className="flex items-center gap-1.5 font-semibold text-plum-950">
                <MapPin className="w-4 h-4 text-plum-600" />
                <span>{vendor.address}</span>
              </div>

              {vendor.capacity != null && (
                <div className="flex items-center gap-1.5 font-semibold text-slate-800">
                  <Users className="w-4 h-4 text-gold-600" />
                  <span>Seating Capacity: {vendor.capacity} Guests</span>
                </div>
              )}
            </div>
          </div>

          {/* About Venue Description */}
          <div className="bg-white rounded-3xl border border-plum-100 p-6 sm:p-8 shadow-sm space-y-4">
            <h3 className="font-display font-bold text-xl text-slate-900">
              About This Venue
            </h3>
            <p className="text-sm text-slate-600 leading-relaxed whitespace-pre-line">
              {vendor.description}
            </p>
          </div>

          {/* Facilities & Amenities Checklist */}
          <div className="bg-white rounded-3xl border border-plum-100 p-6 sm:p-8 shadow-sm space-y-4">
            <h3 className="font-display font-bold text-xl text-slate-900 flex items-center gap-2">
              <span>Included Facilities & Amenities</span>
              <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800">
                {vendor.facilities.length}
              </span>
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
              {vendor.facilities.map((fac, idx) => (
                <div
                  key={idx}
                  className="flex items-center gap-2.5 p-3 rounded-2xl bg-slate-50 border border-slate-200/80 text-xs font-semibold text-slate-800"
                >
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 flex-shrink-0" />
                  <span>{fac}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Interactive Date Availability Calendar */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-display font-bold text-xl text-slate-900">
                  Venue Availability Calendar
                </h3>
                <p className="text-xs text-slate-500">
                  View dates marked as Available, Booked, or Blocked. Click any date to test availability.
                </p>
              </div>
            </div>

            <AvailabilityCalendar
              vendorId={vendor.id}
              selectedDate={targetDate}
              onSelectDate={(newDate) => setTargetDate(newDate)}
            />
          </div>
        </div>

        {/* Right Column: Sticky Pricing, Availability Check & Booking CTA (4 cols) */}
        <div className="lg:col-span-4 sticky top-28 space-y-6">
          {/* Booking / Enquiry Action Card */}
          <div className="bg-white rounded-3xl border border-plum-200 p-6 shadow-xl space-y-6">
            <div>
              <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider block">
                Estimated Starting Price
              </span>
              <div className="flex items-baseline gap-2 mt-1">
                <span className="text-3xl font-extrabold text-plum-950 font-display">
                  {formatINR(vendor.startingPrice)}
                </span>
                <span className="text-xs font-medium text-slate-500">/{vendor.priceUnit}</span>
              </div>
              <p className="text-[11px] text-slate-400 mt-1">
                *Prices are indicative starting estimates. Exact quotation provided upon enquiry.
              </p>
            </div>

            {/* Live Date Availability Check Widget */}
            <div className="p-4 rounded-2xl bg-plum-50/80 border border-plum-100 space-y-2.5">
              <label className="block text-xs font-bold uppercase tracking-wider text-plum-900">
                Check Target Date
              </label>
              <input
                type="date"
                value={targetDate}
                onChange={(e) => setTargetDate(e.target.value)}
                className="w-full px-3 py-2 text-xs bg-white border border-plum-200 rounded-xl focus:ring-2 focus:ring-plum-600 focus:outline-none"
              />

              {/* Status outcome */}
              <div className="pt-2 border-t border-plum-200/60 flex items-center justify-between">
                <span className="text-xs text-slate-600">
                  Status for <strong>{formatDisplayDate(targetDate)}</strong>:
                </span>
                <span className={`px-2.5 py-1 rounded-full text-xs font-bold uppercase ${
                  dateStatus === 'available'
                    ? 'bg-emerald-100 text-emerald-800'
                    : dateStatus === 'booked'
                    ? 'bg-rose-100 text-rose-800'
                    : 'bg-slate-200 text-slate-800'
                }`}>
                  {dateStatus}
                </span>
              </div>
            </div>

            {/* Main Action Buttons */}
            <div className="space-y-2.5">
              <button
                onClick={() => setEnquiryModalOpen(true)}
                className="w-full py-3.5 px-4 bg-plum-900 hover:bg-plum-950 text-white font-bold text-sm rounded-2xl shadow-lg shadow-plum-950/20 transition-all flex items-center justify-center gap-2 active:scale-95"
              >
                <Calendar className="w-4 h-4 text-gold-400" />
                <span>{t('bookHall', 'Book Hall')}</span>
              </button>

              <button
                onClick={() => setEnquiryModalOpen(true)}
                className="w-full py-2.5 px-4 bg-plum-50 hover:bg-plum-100 text-plum-900 font-bold text-xs rounded-xl transition-all"
              >
                {t('selectBookingDate', 'Select Booking Date')}
              </button>
            </div>

            {/* Demo Contact Details */}
            <div className="pt-4 border-t border-slate-100 space-y-2 text-xs">
              <div className="font-bold text-slate-900 flex items-center gap-1.5">
                <ShieldCheck className="w-4 h-4 text-emerald-600" />
                <span>Demo Venue Contact</span>
              </div>
              <div className="flex items-center gap-2 text-slate-600">
                <Phone className="w-3.5 h-3.5 text-plum-600" />
                <span>{vendor.contactPhone}</span>
              </div>
              <div className="flex items-center gap-2 text-slate-600">
                <Mail className="w-3.5 h-3.5 text-plum-600" />
                <span>{vendor.contactEmail}</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Mobile Sticky Booking Bottom Bar */}
      <aside 
        aria-label="Mobile Quick Booking Bar"
        className="lg:hidden fixed bottom-14 left-0 right-0 z-30 bg-white/95 backdrop-blur-md border-t border-plum-100 px-4 py-2.5 shadow-[0_-4px_16px_rgba(0,0,0,0.08)] flex items-center justify-between"
      >
        <div>
          <span className="text-[10px] uppercase font-bold text-slate-400 block tracking-wider">Starting from</span>
          <div className="flex items-baseline gap-1">
            <span className="text-base font-extrabold text-plum-950 font-display">
              {formatINR(vendor.startingPrice)}
            </span>
            <span className="text-[10px] text-slate-500 font-medium">/{vendor.priceUnit}</span>
          </div>
        </div>

        <button
          onClick={() => setEnquiryModalOpen(true)}
          className="px-5 py-2.5 bg-plum-900 hover:bg-plum-950 active:scale-95 text-white font-bold text-xs rounded-xl shadow-md flex items-center gap-1.5 transition-all"
        >
          <Calendar className="w-3.5 h-3.5 text-gold-400" />
          <span>{t('bookHall', 'Book Hall')}</span>
        </button>
      </aside>

      {/* Interactive Hall Booking Calendar Modal */}
      <HallBookingCalendarModal
        isOpen={enquiryModalOpen}
        onClose={() => setEnquiryModalOpen(false)}
        vendor={vendor}
        initialDate={targetDate}
      />
    </div>
  );
};
