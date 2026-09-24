import React, { useState } from 'react';
import { Modal } from '../common/Modal';
import { Vendor } from '../../types/vendor';
import { BookingFormData, BookingEnquiry } from '../../types/booking';
import { useBookings } from '../../context/BookingContext';
import { useAuth } from '../../context/AuthContext';
import { useLanguage } from '../../context/LanguageContext';
import { availabilityService } from '../../services/availabilityService';
import { formatDisplayDate } from '../../utils/date';
import { formatINR } from '../../utils/currency';
import { 
  Calendar as CalendarIcon, 
  ChevronLeft, 
  ChevronRight, 
  CheckCircle2, 
  AlertCircle, 
  Clock, 
  Users, 
  Mail, 
  Phone, 
  ArrowRight, 
  ArrowLeft,
  Building,
  ShieldCheck,
  Send
} from 'lucide-react';
import { Link } from 'react-router-dom';

interface HallBookingCalendarModalProps {
  isOpen: boolean;
  onClose: () => void;
  vendor: Vendor;
  initialDate?: string;
}

export const HallBookingCalendarModal: React.FC<HallBookingCalendarModalProps> = ({
  isOpen,
  onClose,
  vendor,
  initialDate
}) => {
  const { user } = useAuth();
  const { t, language } = useLanguage();
  const { createEnquiry } = useBookings();

  // Calendar Navigation State
  const initialDateObj = initialDate ? new Date(initialDate) : new Date();
  const [currentYear, setCurrentYear] = useState(initialDateObj.getFullYear());
  const [currentMonth, setCurrentMonth] = useState(initialDateObj.getMonth()); // 0-indexed

  // Booking Flow Steps: 1: Select Date, 2: Details Form, 3: Submitted Summary
  const [step, setStep] = useState<'calendar' | 'details' | 'success'>('calendar');
  const [selectedDate, setSelectedDate] = useState<string | null>(initialDate || null);
  const [dateWarning, setDateWarning] = useState<string | null>(null);

  // Form Data
  const [formData, setFormData] = useState<BookingFormData>({
    customerName: user?.name || (user?.firstName && user?.lastName ? `${user.firstName} ${user.lastName}` : 'Karthik & Priya'),
    customerEmail: user?.email || 'karthik.priya.demo@haventra.test',
    customerPhone: user?.phone || '+91 98000 00001',
    eventDate: initialDate || '',
    eventTime: 'Full Day',
    eventType: 'Wedding & Reception',
    guestCount: vendor.capacity ? Math.min(vendor.capacity, 500) : 500,
    message: '',
  });

  const [formError, setFormError] = useState<string | null>(null);
  const [submittedEnquiry, setSubmittedEnquiry] = useState<BookingEnquiry | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Month navigation helpers
  const handlePrevMonth = () => {
    if (currentMonth === 0) {
      setCurrentMonth(11);
      setCurrentYear(prev => prev - 1);
    } else {
      setCurrentMonth(prev => prev - 1);
    }
  };

  const handleNextMonth = () => {
    if (currentMonth === 11) {
      setCurrentMonth(0);
      setCurrentYear(prev => prev + 1);
    } else {
      setCurrentMonth(prev => prev + 1);
    }
  };

  // Calendar Day Generation
  const daysInMonth = new Date(currentYear, currentMonth + 1, 0).getDate();
  const firstDayWeekday = new Date(currentYear, currentMonth, 1).getDay(); // 0 = Sun

  const monthNamesEn = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  const monthNamesTa = ['ஜனவரி', 'பிப்ரவரி', 'மார்ச்', 'ஏப்ரல்', 'மே', 'ஜூன்', 'ஜூலை', 'ஆகஸ்ட்', 'செப்டம்பர்', 'அக்டோபர்', 'நவம்பர்', 'டிசம்பர்'];
  const weekDaysEn = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  const weekDaysTa = ['ஞாயிறு', 'திங்கள்', 'செவ்வாய்', 'புதன்', 'வியாழன்', 'வெள்ளி', 'சனி'];

  const monthLabel = language === 'ta' ? `${monthNamesTa[currentMonth]} ${currentYear}` : `${monthNamesEn[currentMonth]} ${currentYear}`;

  const handleDayClick = (dateStr: string) => {
    setDateWarning(null);
    const state = availabilityService.getDateVisualState(vendor.id, dateStr);

    if (state === 'past') {
      setDateWarning(language === 'ta' ? 'கடந்த தேதியை தேர்ந்தெடுக்க முடியாது.' : 'Past dates cannot be selected.');
      return;
    }

    if (state === 'booked') {
      setDateWarning(t('thisDateUnavailable', 'This date is unavailable or already booked.'));
      return;
    }

    // Date is green / available
    setSelectedDate(dateStr);
    setFormData(prev => ({ ...prev, eventDate: dateStr }));
  };

  const handleProceedToDetails = () => {
    if (!selectedDate) {
      setDateWarning(language === 'ta' ? 'தயவுசெய்து கிடைக்கும் தேதியைத் தேர்ந்தெடுக்கவும்.' : 'Please select an available green date on the calendar.');
      return;
    }
    const state = availabilityService.getDateVisualState(vendor.id, selectedDate);
    if (state !== 'available') {
      setDateWarning(t('thisDateUnavailable', 'This date is unavailable or already booked.'));
      return;
    }
    setDateWarning(null);
    setStep('details');
  };

  const handleSubmitRequest = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    if (!formData.customerName.trim()) {
      setFormError(language === 'ta' ? 'பெயர் கட்டாயமாகும்.' : 'Customer Name is required.');
      return;
    }
    if (!formData.customerPhone.trim()) {
      setFormError(language === 'ta' ? 'தொலைபேசி எண் கட்டாயமாகும்.' : 'Phone number is required.');
      return;
    }
    if (!formData.eventDate) {
      setFormError(language === 'ta' ? 'நிகழ்ச்சி தேதி தேவை.' : 'Event Date is required.');
      return;
    }

    setIsSubmitting(true);
    setTimeout(() => {
      const enquiry = createEnquiry(formData, vendor);
      setSubmittedEnquiry(enquiry);
      setIsSubmitting(false);
      setStep('success');
    }, 400);
  };

  const handleResetAndClose = () => {
    setStep('calendar');
    setSelectedDate(null);
    setDateWarning(null);
    setSubmittedEnquiry(null);
    onClose();
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={handleResetAndClose}
      title={
        step === 'success'
          ? (language === 'ta' ? 'முன்பதிவு கோரிக்கை சமர்ப்பிக்கப்பட்டது!' : 'Booking Request Submitted!')
          : step === 'details'
          ? (language === 'ta' ? 'நிகழ்ச்சி & வாடிக்கையாளர் விவரங்கள்' : 'Event & Customer Details')
          : t('selectBookingDate', 'Select Booking Date')
      }
      subtitle={
        step === 'success'
          ? (language === 'ta' ? `குறிப்பு எண்: ${submittedEnquiry?.referenceNumber}` : `Reference ID: ${submittedEnquiry?.referenceNumber}`)
          : `${vendor.name} • ${vendor.location}`
      }
      maxWidth="lg"
    >
      {/* STEP 1: INTERACTIVE AVAILABILITY CALENDAR */}
      {step === 'calendar' && (
        <div className="space-y-6">
          {/* Top Banner with Venue Info & Pricing */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-3.5 rounded-2xl bg-plum-50/80 border border-plum-100 text-xs">
            <div className="flex items-center gap-2">
              <Building className="w-4 h-4 text-plum-700 flex-shrink-0" />
              <span className="font-semibold text-plum-950">{vendor.name}</span>
              <span className="text-slate-500">({vendor.categoryLabel})</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-slate-500">{t('startingFrom', 'Starting from')}:</span>
              <strong className="text-plum-950 font-display text-sm">{formatINR(vendor.startingPrice)}</strong>
            </div>
          </div>

          {/* Month Header Controls */}
          <div className="flex items-center justify-between px-2">
            <h3 className="font-display font-bold text-base sm:text-lg text-slate-900">
              {monthLabel}
            </h3>
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={handlePrevMonth}
                className="p-2 rounded-xl hover:bg-slate-100 text-slate-600 transition-colors"
                title="Previous Month"
              >
                <ChevronLeft className="w-5 h-5" />
              </button>
              <button
                type="button"
                onClick={handleNextMonth}
                className="p-2 rounded-xl hover:bg-slate-100 text-slate-600 transition-colors"
                title="Next Month"
              >
                <ChevronRight className="w-5 h-5" />
              </button>
            </div>
          </div>

          {/* Weekday Headers */}
          <div className="grid grid-cols-7 gap-1 sm:gap-2 text-center text-xs font-bold text-slate-400">
            {(language === 'ta' ? weekDaysTa : weekDaysEn).map((day, idx) => (
              <div key={idx} className="py-1">
                {day}
              </div>
            ))}
          </div>

          {/* Days Grid */}
          <div className="grid grid-cols-7 gap-1 sm:gap-2">
            {/* Blank offset days */}
            {Array.from({ length: firstDayWeekday }).map((_, idx) => (
              <div key={`blank-${idx}`} className="h-11 sm:h-13 rounded-xl bg-transparent" />
            ))}

            {/* Month Days */}
            {Array.from({ length: daysInMonth }).map((_, idx) => {
              const dayNum = idx + 1;
              const monthStr = String(currentMonth + 1).padStart(2, '0');
              const dayStr = String(dayNum).padStart(2, '0');
              const dateStr = `${currentYear}-${monthStr}-${dayStr}`;

              const visualState = availabilityService.getDateVisualState(vendor.id, dateStr);
              const isSelected = selectedDate === dateStr;

              // Visual styling logic per requirements:
              // GREEN = Available
              // RED = Already booked / unavailable (disabled, cannot select)
              // GRAY = Past date / cannot be selected
              let btnClasses = '';
              let badgeDot = '';

              if (visualState === 'past') {
                btnClasses = 'bg-slate-100 text-slate-400 cursor-not-allowed border-slate-200 opacity-60';
                badgeDot = '⚪';
              } else if (visualState === 'booked') {
                btnClasses = 'bg-rose-50 border-rose-300 text-rose-700 cursor-not-allowed font-semibold opacity-80 hover:bg-rose-100';
                badgeDot = '🔴';
              } else {
                // Available (Green)
                if (isSelected) {
                  btnClasses = 'bg-emerald-700 text-white font-extrabold border-emerald-800 shadow-md ring-2 ring-plum-800 scale-105';
                  badgeDot = '✓';
                } else {
                  btnClasses = 'bg-emerald-50 hover:bg-emerald-100 border-emerald-300 text-emerald-950 font-bold hover:scale-102';
                  badgeDot = '🟢';
                }
              }

              return (
                <button
                  key={dateStr}
                  type="button"
                  disabled={visualState === 'past' || visualState === 'booked'}
                  onClick={() => handleDayClick(dateStr)}
                  className={`h-11 sm:h-13 rounded-xl border flex flex-col items-center justify-center transition-all relative ${btnClasses}`}
                  title={
                    visualState === 'past'
                      ? 'Past date (Cannot be selected)'
                      : visualState === 'booked'
                      ? 'Unavailable / Already Booked'
                      : 'Available for booking'
                  }
                >
                  <span className="text-xs sm:text-sm font-semibold">{dayNum}</span>
                  <span className="text-[8px] sm:text-[9px] leading-none">
                    {visualState === 'available' && !isSelected ? '●' : visualState === 'booked' ? '✕' : ''}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Visual Legend */}
          <div className="flex flex-wrap items-center justify-center gap-4 sm:gap-6 pt-3 pb-2 border-t border-slate-100 text-xs">
            <div className="flex items-center gap-1.5 font-medium text-emerald-800">
              <span className="w-3 h-3 rounded-full bg-emerald-500 inline-block"></span>
              <span>{t('availableStatus', 'Available')}</span>
            </div>
            <div className="flex items-center gap-1.5 font-medium text-rose-800">
              <span className="w-3 h-3 rounded-full bg-rose-500 inline-block"></span>
              <span>{t('unavailableStatus', 'Unavailable')}</span>
            </div>
            <div className="flex items-center gap-1.5 font-medium text-slate-500">
              <span className="w-3 h-3 rounded-full bg-slate-300 inline-block"></span>
              <span>{t('pastDateStatus', 'Past Date')}</span>
            </div>
          </div>

          {/* Date Warning notice if clicked red/gray */}
          {dateWarning && (
            <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-xs flex items-center gap-2 animate-in fade-in">
              <AlertCircle className="w-4 h-4 text-rose-600 flex-shrink-0" />
              <span>{dateWarning}</span>
            </div>
          )}

          {/* Selected Date Summary & CTA */}
          <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <span className="text-xs text-slate-500 block">
                {language === 'ta' ? 'தேர்ந்தெடுக்கப்பட்ட தேதி' : 'Selected Date'}:
              </span>
              <p className="font-bold text-slate-900 text-sm">
                {selectedDate ? formatDisplayDate(selectedDate) : (language === 'ta' ? 'தேதி எதுவும் தேர்ந்தெடுக்கப்படவில்லை' : 'No date selected yet')}
              </p>
            </div>

            <button
              type="button"
              disabled={!selectedDate}
              onClick={handleProceedToDetails}
              className={`inline-flex items-center justify-center gap-2 px-6 py-2.5 rounded-xl font-bold text-xs sm:text-sm transition-all shadow-sm ${
                selectedDate
                  ? 'bg-plum-900 hover:bg-plum-950 text-white active:scale-95'
                  : 'bg-slate-200 text-slate-400 cursor-not-allowed'
              }`}
            >
              <span>{language === 'ta' ? 'விவரங்களை உள்ளிடவும்' : 'Enter Booking Details'}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* STEP 2: EVENT & CUSTOMER DETAILS FORM */}
      {step === 'details' && (
        <form onSubmit={handleSubmitRequest} className="space-y-5">
          {/* Chosen Date Bar */}
          <div className="p-3.5 rounded-2xl bg-emerald-50 border border-emerald-200 flex items-center justify-between">
            <div className="flex items-center gap-2 text-emerald-950 text-xs">
              <CalendarIcon className="w-4 h-4 text-emerald-700 flex-shrink-0" />
              <span>
                <strong>{t('targetDate', 'Event Date')}:</strong> {formatDisplayDate(formData.eventDate)}
              </span>
            </div>
            <button
              type="button"
              onClick={() => setStep('calendar')}
              className="text-xs font-bold text-emerald-800 hover:text-emerald-950 underline"
            >
              {language === 'ta' ? 'தேதி மாற்ற' : 'Change Date'}
            </button>
          </div>

          {formError && (
            <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-xs flex items-center gap-2">
              <AlertCircle className="w-4 h-4 text-rose-600 flex-shrink-0" />
              <span>{formError}</span>
            </div>
          )}

          {/* Event Type & Slot */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">
                {language === 'ta' ? 'நிகழ்ச்சி வகை' : 'Event Type'} *
              </label>
              <select
                value={formData.eventType}
                onChange={(e) => setFormData({ ...formData, eventType: e.target.value })}
                className="w-full px-3.5 py-2.5 text-xs sm:text-sm bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:ring-2 focus:ring-plum-600 focus:outline-none"
              >
                <option value="Wedding & Reception">Wedding & Reception / திருமணம் & வரவேற்பு</option>
                <option value="Muhurtham Only">Muhurtham Only / முகூர்த்தம் மட்டும்</option>
                <option value="Evening Reception">Evening Reception / மாலை வரவேற்பு</option>
                <option value="Engagement / Sangeet">Engagement / Sangeet / நிச்சயதார்த்தம்</option>
                <option value="Birthday / Family Gathering">Birthday / Family Party / பிறந்தநாள்</option>
                <option value="Corporate / Community Meeting">Corporate / சமுதாயக் கூட்டம்</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">
                {t('timeSlot', 'Event Time Slot')} *
              </label>
              <select
                value={formData.eventTime}
                onChange={(e) => setFormData({ ...formData, eventTime: e.target.value })}
                className="w-full px-3.5 py-2.5 text-xs sm:text-sm bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:ring-2 focus:ring-plum-600 focus:outline-none"
              >
                <option value="Full Day">{t('fullDay', 'Full Day (24 Hours)')}</option>
                <option value="Morning Muhurtham (6 AM - 2 PM)">{t('morningSlot', 'Morning Muhurtham (6 AM - 2 PM)')}</option>
                <option value="Evening Reception (4 PM - 11 PM)">{t('eveningSlot', 'Evening Reception (4 PM - 11 PM)')}</option>
              </select>
            </div>
          </div>

          {/* Guest Count & Customer Phone */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">
                {t('estimatedGuests', 'Estimated Guest Count')} *
              </label>
              <input
                type="number"
                min={20}
                required
                value={formData.guestCount}
                onChange={(e) => setFormData({ ...formData, guestCount: Number(e.target.value) })}
                className="w-full px-3.5 py-2.5 text-xs sm:text-sm bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:ring-2 focus:ring-plum-600 focus:outline-none"
              />
              <span className="text-[10px] text-slate-400 mt-1 block">
                Venue capacity: {vendor.capacity || 1000} guests
              </span>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">
                {t('phoneNumber', 'Phone Number')} *
              </label>
              <input
                type="tel"
                required
                value={formData.customerPhone}
                onChange={(e) => setFormData({ ...formData, customerPhone: e.target.value })}
                placeholder="+91 98400 12345"
                className="w-full px-3.5 py-2.5 text-xs sm:text-sm bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:ring-2 focus:ring-plum-600 focus:outline-none"
              />
            </div>
          </div>

          {/* Customer Name & Read-Only Email */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">
                {t('fullName', 'Customer Name')} *
              </label>
              <input
                type="text"
                required
                value={formData.customerName}
                onChange={(e) => setFormData({ ...formData, customerName: e.target.value })}
                className="w-full px-3.5 py-2.5 text-xs sm:text-sm bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:ring-2 focus:ring-plum-600 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">
                Email Address (Account Linked)
              </label>
              <input
                type="email"
                disabled
                value={formData.customerEmail}
                className="w-full px-3.5 py-2.5 text-xs sm:text-sm bg-slate-100 border border-slate-200 rounded-xl text-slate-500 cursor-not-allowed font-medium"
              />
            </div>
          </div>

          {/* Special Requirements */}
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1.5">
              {t('specialRequirements', 'Special Requirements / Notes')} (Optional)
            </label>
            <textarea
              rows={3}
              value={formData.message}
              onChange={(e) => setFormData({ ...formData, message: e.target.value })}
              placeholder="e.g. Need 8 guest rooms, vegetarian banana leaf dining, generator backup for AC..."
              className="w-full px-3.5 py-2.5 text-xs sm:text-sm bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:ring-2 focus:ring-plum-600 focus:outline-none"
            />
          </div>

          {/* Pending Status Notice */}
          <div className="p-3.5 rounded-2xl bg-amber-50 border border-amber-200 text-amber-900 text-xs flex items-start gap-2.5">
            <Clock className="w-4 h-4 text-amber-600 flex-shrink-0 mt-0.5" />
            <div>
              <strong className="block font-bold">{t('statusPending', 'Pending Review')}:</strong>
              <span>{t('bookingPendingNotice', 'Your booking request is submitted with status PENDING. The venue manager will review and confirm.')}</span>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex items-center justify-between pt-2">
            <button
              type="button"
              onClick={() => setStep('calendar')}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl border border-slate-300 text-slate-700 hover:bg-slate-50 text-xs font-semibold"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>{language === 'ta' ? 'காலண்டருக்கு திரும்பு' : 'Back to Calendar'}</span>
            </button>

            <button
              type="submit"
              disabled={isSubmitting}
              className="inline-flex items-center gap-2 px-6 py-2.5 bg-plum-900 hover:bg-plum-950 text-white text-xs sm:text-sm font-bold rounded-xl shadow-md transition-all active:scale-95 disabled:opacity-50"
            >
              <Send className="w-4 h-4" />
              <span>{isSubmitting ? (language === 'ta' ? 'சமர்ப்பிக்கிறது...' : 'Submitting...') : t('submitBookingRequest', 'Submit Booking Request')}</span>
            </button>
          </div>
        </form>
      )}

      {/* STEP 3: SUCCESS CONFIRMATION */}
      {step === 'success' && submittedEnquiry && (
        <div className="text-center py-4 space-y-5">
          <div className="w-16 h-16 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center mx-auto shadow-sm">
            <CheckCircle2 className="w-10 h-10" />
          </div>

          <div className="space-y-1">
            <h4 className="font-display font-bold text-xl text-slate-900">
              {language === 'ta' ? 'முன்பதிவு கோரிக்கை அனுப்பப்பட்டது!' : 'Booking Request Sent to Venue!'}
            </h4>
            <p className="text-xs text-slate-500 max-w-sm mx-auto">
              {language === 'ta' 
                ? 'உங்கள் கோரிக்கை PENDING நிலையில் உள்ளது. மண்டப மேலாளர் இதனை மதிப்பாய்வு செய்து உறுதி செய்வார்.'
                : 'Your booking request is recorded with status PENDING. The venue manager will review and confirm your date.'}
            </p>
          </div>

          {/* Reference Card */}
          <div className="bg-slate-50 border border-slate-200 rounded-2xl p-4 text-left text-xs space-y-2.5 max-w-md mx-auto">
            <div className="flex justify-between items-center pb-2 border-b border-slate-200">
              <span className="text-slate-500">Booking Reference:</span>
              <strong className="text-plum-950 font-mono text-sm">{submittedEnquiry.referenceNumber}</strong>
            </div>

            <div className="flex justify-between items-center">
              <span className="text-slate-500">Venue:</span>
              <span className="font-semibold text-slate-800">{submittedEnquiry.vendorName}</span>
            </div>

            <div className="flex justify-between items-center">
              <span className="text-slate-500">Event Date:</span>
              <span className="font-semibold text-emerald-800">{formatDisplayDate(submittedEnquiry.eventDate)}</span>
            </div>

            <div className="flex justify-between items-center">
              <span className="text-slate-500">Current Status:</span>
              <span className="px-2.5 py-0.5 rounded-full text-xs font-bold uppercase bg-amber-100 text-amber-800">
                PENDING
              </span>
            </div>
          </div>

          {/* Action links */}
          <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
            <Link
              to="/bookings"
              onClick={handleResetAndClose}
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-2.5 bg-plum-900 hover:bg-plum-950 text-white font-bold text-xs rounded-xl shadow-sm transition-all"
            >
              <span>{t('myBookings', 'My Bookings')}</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>

            <button
              type="button"
              onClick={handleResetAndClose}
              className="w-full sm:w-auto px-5 py-2.5 border border-slate-300 text-slate-700 hover:bg-slate-100 font-semibold text-xs rounded-xl"
            >
              {language === 'ta' ? 'முடிந்தது' : 'Done'}
            </button>
          </div>
        </div>
      )}
    </Modal>
  );
};
