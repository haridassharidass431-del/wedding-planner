import React, { useState, useRef } from 'react';
import { useAuth } from '../context/AuthContext';
import { useBookings } from '../context/BookingContext';
import { useFavorites } from '../context/FavoritesContext';
import { vendorService } from '../services/vendorService';
import { VendorCard } from '../components/vendor/VendorCard';
import { 
  User as UserIcon, 
  Mail, 
  Phone, 
  MapPin, 
  CalendarCheck, 
  Heart, 
  Edit3, 
  Check, 
  Clock, 
  CheckCircle2, 
  XCircle, 
  Camera,
  Calendar,
  Lock,
  Save,
  X,
  AlertCircle,
  ShieldCheck,
  Upload,
  Trash2,
  Ban,
  Languages
} from 'lucide-react';
import { formatDisplayDate } from '../utils/date';
import { Link } from 'react-router-dom';
import { TAMIL_NADU_LOCATIONS } from '../data/locations';
import { useLanguage } from '../context/LanguageContext';
import { BookingStatus } from '../types/booking';

const AVATAR_PRESETS = [
  'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=300&q=80',
  'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=300&q=80',
  'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=300&q=80',
  'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=300&q=80',
];

const DEFAULT_AVATAR = 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=300&q=80';

export const CustomerProfilePage: React.FC = () => {
  const { t, language } = useLanguage();
  const { user, updateProfile } = useAuth();
  const { customerBookings, cancelBooking } = useBookings();
  const { savedVendorIds } = useFavorites();

  const [activeTab, setActiveTab] = useState<'bookings' | 'saved' | 'profile'>('profile');
  const [bookingFilter, setBookingFilter] = useState<'all' | BookingStatus>('all');
  const [isEditing, setIsEditing] = useState(false);

  // File input ref for photo upload
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Helper to split user.name into first and last name if not explicitly set
  const initialFirstName = user?.firstName || user?.name.split(' ')[0] || '';
  const initialLastName = user?.lastName || user?.name.split(' ').slice(1).join(' ') || '';

  // Form State
  const [firstName, setFirstName] = useState(initialFirstName);
  const [lastName, setLastName] = useState(initialLastName);
  const [phone, setPhone] = useState(user?.phone || '');
  const [location, setLocation] = useState(user?.location || 'Thiruvarur');
  const [city, setCity] = useState(user?.city || user?.location || 'Thiruvarur');
  const [district, setDistrict] = useState(user?.district || 'Thiruvarur');
  const [pincode, setPincode] = useState(user?.pincode || '');
  const [address, setAddress] = useState(user?.address || '');
  const [dateOfBirth, setDateOfBirth] = useState(user?.dateOfBirth || '');
  const [weddingDate, setWeddingDate] = useState(user?.weddingDate || '');
  const [preferredLanguage, setPreferredLanguage] = useState<'en' | 'ta'>(user?.preferredLanguage || 'en');
  const [bio, setBio] = useState(user?.bio || '');
  const [avatarUrl, setAvatarUrl] = useState(user?.avatarUrl || AVATAR_PRESETS[0]);

  // Validation & feedback state
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [saveSuccess, setSaveSuccess] = useState(false);

  // Booking Cancellation State
  const [cancelModalBooking, setCancelModalBooking] = useState<{ id: string; ref: string; venue: string; date: string } | null>(null);

  if (!user) {
    return null;
  }

  const savedVendors = savedVendorIds
    .map(id => vendorService.getById(id))
    .filter((v): v is NonNullable<typeof v> => v != null);

  const validatePhone = (val: string) => {
    if (!val) return true;
    return /^(\+91[\-\s]?)?[6-9]\d{9}$/.test(val.replace(/\s+/g, ''));
  };

  const validatePincode = (val: string) => {
    if (!val) return true;
    return /^[1-9][0-9]{5}$/.test(val.trim());
  };

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 2 * 1024 * 1024) {
        setErrorMsg(language === 'ta' ? 'புகைப்பட அளவு 2MB க்கும் குறைவாக இருக்க வேண்டும்.' : 'Image size must be less than 2MB.');
        return;
      }
      const reader = new FileReader();
      reader.onloadend = () => {
        if (typeof reader.result === 'string') {
          setAvatarUrl(reader.result);
        }
      };
      reader.readAsDataURL(file);
    }
  };

  const handleRemovePhoto = () => {
    setAvatarUrl(DEFAULT_AVATAR);
  };

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    if (!firstName.trim()) {
      setErrorMsg(language === 'ta' ? 'முதல் பெயர் காலியாக இருக்க முடியாது.' : 'First Name cannot be empty.');
      return;
    }

    if (phone.trim() && !validatePhone(phone.trim())) {
      setErrorMsg(language === 'ta' ? 'சரியான 10 இலக்க செல்போன் எண்ணை உள்ளிடவும்.' : 'Please provide a valid 10-digit mobile number.');
      return;
    }

    if (pincode.trim() && !validatePincode(pincode.trim())) {
      setErrorMsg(language === 'ta' ? 'சரியான 6 இலக்க அஞ்சல் குறியீட்டை உள்ளிடவும்.' : 'Please enter a valid 6-digit postal pincode.');
      return;
    }

    const compiledFullName = `${firstName.trim()} ${lastName.trim()}`.trim();

    updateProfile({
      name: compiledFullName,
      firstName: firstName.trim(),
      lastName: lastName.trim() || undefined,
      phone: phone.trim() || undefined,
      location,
      city: city.trim() || location,
      district: district.trim() || undefined,
      pincode: pincode.trim() || undefined,
      address: address.trim() || undefined,
      dateOfBirth: dateOfBirth || undefined,
      weddingDate: weddingDate || undefined,
      preferredLanguage,
      bio: bio.trim() || undefined,
      avatarUrl,
    });

    setIsEditing(false);
    setSaveSuccess(true);
    setTimeout(() => setSaveSuccess(false), 4000);
  };

  const handleCancel = () => {
    const fName = user.firstName || user.name.split(' ')[0] || '';
    const lName = user.lastName || user.name.split(' ').slice(1).join(' ') || '';
    setFirstName(fName);
    setLastName(lName);
    setPhone(user.phone || '');
    setLocation(user.location || 'Thiruvarur');
    setCity(user.city || user.location || 'Thiruvarur');
    setDistrict(user.district || 'Thiruvarur');
    setPincode(user.pincode || '');
    setAddress(user.address || '');
    setDateOfBirth(user.dateOfBirth || '');
    setWeddingDate(user.weddingDate || '');
    setPreferredLanguage(user.preferredLanguage || 'en');
    setBio(user.bio || '');
    setAvatarUrl(user.avatarUrl || AVATAR_PRESETS[0]);
    setIsEditing(false);
    setErrorMsg(null);
  };

  const handleConfirmCancelBooking = () => {
    if (!cancelModalBooking) return;
    cancelBooking(cancelModalBooking.id, 'customer');
    setCancelModalBooking(null);
  };

  const getStatusBadge = (status: BookingStatus) => {
    switch (status) {
      case 'confirmed':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold bg-emerald-100 text-emerald-800">
            <CheckCircle2 className="w-3.5 h-3.5" />
            <span>{t('statusConfirmed')}</span>
          </span>
        );
      case 'declined':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold bg-rose-100 text-rose-800">
            <XCircle className="w-3.5 h-3.5" />
            <span>{t('statusDeclined')}</span>
          </span>
        );
      case 'cancelled':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold bg-slate-200 text-slate-700">
            <Ban className="w-3.5 h-3.5" />
            <span>{t('statusCancelled')}</span>
          </span>
        );
      case 'completed':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold bg-blue-100 text-blue-800">
            <Check className="w-3.5 h-3.5" />
            <span>{t('statusCompleted')}</span>
          </span>
        );
      case 'pending':
      default:
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold bg-amber-100 text-amber-800">
            <Clock className="w-3.5 h-3.5" />
            <span>{t('statusPending')}</span>
          </span>
        );
    }
  };

  // Filter bookings
  const filteredBookings = customerBookings.filter(b => {
    if (bookingFilter === 'all') return true;
    return b.status === bookingFilter;
  });

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-6 sm:space-y-8">
      {/* Profile Header Summary Card */}
      <div className="bg-white rounded-3xl border border-plum-100 p-6 sm:p-8 shadow-sm flex flex-col sm:flex-row items-center sm:items-start justify-between gap-6">
        <div className="flex flex-col sm:flex-row items-center sm:items-start gap-5 text-center sm:text-left">
          {/* Avatar with luxury ring */}
          <div className="relative group">
            <div className="w-20 h-20 sm:w-24 sm:h-24 rounded-3xl overflow-hidden border-2 border-plum-300 shadow-md bg-plum-100 flex-shrink-0">
              <img
                src={avatarUrl}
                alt={user.name}
                className="w-full h-full object-cover"
              />
            </div>
            {isEditing && (
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                title="Change Photo"
                className="absolute -bottom-2 -right-2 p-1.5 rounded-full bg-plum-900 text-white shadow-lg hover:bg-plum-950 transition-all"
              >
                <Camera className="w-4 h-4" />
              </button>
            )}
          </div>

          <div className="space-y-1.5">
            <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2">
              <h1 className="font-display font-extrabold text-2xl sm:text-3xl text-slate-900">
                {user.firstName ? `${user.firstName} ${user.lastName || ''}`.trim() : user.name}
              </h1>
              <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-plum-100 text-plum-900 uppercase">
                {t('customerAccount')}
              </span>
            </div>

            <div className="flex flex-wrap items-center justify-center sm:justify-start gap-3 sm:gap-4 text-xs sm:text-sm text-slate-500 pt-1">
              <span className="flex items-center gap-1.5">
                <Mail className="w-3.5 h-3.5 text-plum-600 flex-shrink-0" />
                <span className="font-medium text-slate-700">{user.email}</span>
                <span title="Protected Email" className="inline-flex items-center">
                  <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
                </span>
              </span>
              {user.phone && (
                <span className="flex items-center gap-1.5">
                  <Phone className="w-3.5 h-3.5 text-plum-600 flex-shrink-0" />
                  <span>{user.phone}</span>
                </span>
              )}
              {user.location && (
                <span className="flex items-center gap-1.5">
                  <MapPin className="w-3.5 h-3.5 text-plum-600 flex-shrink-0" />
                  <span>{user.city || user.location}{user.district ? `, ${user.district}` : ''}</span>
                </span>
              )}
            </div>

            {user.weddingDate && (
              <div className="pt-1 flex items-center justify-center sm:justify-start gap-1.5 text-xs text-amber-900 font-semibold">
                <Calendar className="w-3.5 h-3.5 text-gold-600" />
                <span>Wedding Date: {formatDisplayDate(user.weddingDate)}</span>
              </div>
            )}
          </div>
        </div>

        {/* Quick Edit Action Button */}
        {!isEditing ? (
          <button
            onClick={() => {
              setIsEditing(true);
              setActiveTab('profile');
            }}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-2xl bg-plum-50 hover:bg-plum-100 text-plum-900 border border-plum-200 text-xs sm:text-sm font-bold shadow-sm transition-all active:scale-95"
          >
            <Edit3 className="w-4 h-4" />
            <span>{t('editProfile')}</span>
          </button>
        ) : (
          <div className="flex gap-2">
            <button
              onClick={handleCancel}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-slate-300 text-slate-600 hover:bg-slate-50 text-xs font-semibold"
            >
              <X className="w-3.5 h-3.5" />
              <span>{t('cancel')}</span>
            </button>
          </div>
        )}
      </div>

      {/* Save Success Notice */}
      {saveSuccess && (
        <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs sm:text-sm flex items-center gap-2 shadow-sm animate-in fade-in">
          <CheckCircle2 className="w-5 h-5 text-emerald-600 flex-shrink-0" />
          <span className="font-semibold">
            {language === 'ta' 
              ? 'உங்கள் வாடிக்கையாளர் விவரங்கள் வெற்றிகரமாக சேமிக்கப்பட்டன.' 
              : 'Your customer profile details have been saved successfully.'}
          </span>
        </div>
      )}

      {/* Navigation Tabs */}
      <div className="flex border-b border-plum-100 space-x-4 sm:space-x-8 text-sm font-semibold overflow-x-auto whitespace-nowrap">
        <button
          onClick={() => setActiveTab('profile')}
          className={`pb-3 border-b-2 flex items-center gap-2 transition-colors ${
            activeTab === 'profile'
              ? 'border-plum-800 text-plum-950 font-bold'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          <UserIcon className="w-4 h-4" />
          <span>{t('profile')}</span>
        </button>

        <button
          onClick={() => setActiveTab('bookings')}
          className={`pb-3 border-b-2 flex items-center gap-2 transition-colors relative ${
            activeTab === 'bookings'
              ? 'border-plum-800 text-plum-950 font-bold'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          <CalendarCheck className="w-4 h-4" />
          <span>{t('myBookings')}</span>
          <span className="ml-1 px-2 py-0.5 rounded-full text-xs bg-plum-100 text-plum-900 font-bold">
            {customerBookings.length}
          </span>
        </button>

        <button
          onClick={() => setActiveTab('saved')}
          className={`pb-3 border-b-2 flex items-center gap-2 transition-colors ${
            activeTab === 'saved'
              ? 'border-plum-800 text-plum-950 font-bold'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          <Heart className="w-4 h-4" />
          <span>Saved Venues</span>
          <span className="ml-1 px-2 py-0.5 rounded-full text-xs bg-slate-100 text-slate-700 font-bold">
            {savedVendors.length}
          </span>
        </button>
      </div>

      {/* TAB 1: EDIT / VIEW PROFILE */}
      {activeTab === 'profile' && (
        <div className="bg-white rounded-3xl border border-plum-100 p-6 sm:p-8 shadow-sm space-y-6">
          <div className="flex items-center justify-between">
            <h2 className="font-display font-bold text-xl text-slate-900">
              {isEditing ? t('editProfile') : 'Customer Account Information'}
            </h2>
            {!isEditing && (
              <button
                onClick={() => setIsEditing(true)}
                className="text-xs font-bold text-plum-700 hover:text-plum-950 underline"
              >
                {t('editProfile')} →
              </button>
            )}
          </div>

          {errorMsg && (
            <div className="p-3.5 rounded-2xl bg-rose-50 border border-rose-200 text-rose-800 text-xs flex items-center gap-2">
              <AlertCircle className="w-4 h-4 text-rose-600 flex-shrink-0" />
              <span>{errorMsg}</span>
            </div>
          )}

          {isEditing ? (
            <form onSubmit={handleSaveProfile} className="space-y-6">
              {/* Profile Photo Controls: Upload, Presets, URL, Remove */}
              <div className="space-y-3 p-4 bg-slate-50 rounded-2xl border border-slate-200/80">
                <div className="flex items-center justify-between">
                  <label className="block text-xs font-bold text-slate-800">
                    {t('photosLabel')} ({t('editProfile')})
                  </label>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white border border-slate-300 text-slate-700 hover:bg-slate-100 text-xs font-semibold shadow-xs"
                    >
                      <Upload className="w-3.5 h-3.5 text-plum-700" />
                      <span>{t('uploadPhoto')}</span>
                    </button>
                    <button
                      type="button"
                      onClick={handleRemovePhoto}
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-white border border-slate-300 text-rose-600 hover:bg-rose-50 text-xs font-semibold shadow-xs"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      <span>{t('removePhoto')}</span>
                    </button>
                  </div>
                </div>

                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handlePhotoUpload}
                  className="hidden"
                />

                {/* Preset Avatars */}
                <div className="space-y-1.5">
                  <span className="text-[11px] text-slate-500 font-medium">Or choose a preset portrait:</span>
                  <div className="flex flex-wrap items-center gap-3">
                    {AVATAR_PRESETS.map((preset, idx) => (
                      <button
                        key={idx}
                        type="button"
                        onClick={() => setAvatarUrl(preset)}
                        className={`w-14 h-14 rounded-2xl overflow-hidden border-2 transition-all ${
                          avatarUrl === preset
                            ? 'border-plum-800 ring-2 ring-plum-600 scale-105'
                            : 'border-slate-200 opacity-70 hover:opacity-100'
                        }`}
                      >
                        <img src={preset} alt="preset" className="w-full h-full object-cover" />
                      </button>
                    ))}
                  </div>
                </div>

                {/* Custom Photo URL */}
                <div>
                  <span className="text-[11px] text-slate-500 font-medium block mb-1">Custom Photo URL:</span>
                  <input
                    type="url"
                    value={avatarUrl}
                    onChange={(e) => setAvatarUrl(e.target.value)}
                    placeholder="https://images.unsplash.com/..."
                    className="w-full px-3.5 py-2 bg-white border border-slate-200 rounded-xl text-xs focus:ring-2 focus:ring-plum-600 focus:outline-none"
                  />
                </div>
              </div>

              {/* 1. First Name & Last Name */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1.5">
                    {t('firstName')} *
                  </label>
                  <input
                    type="text"
                    required
                    value={firstName}
                    onChange={(e) => setFirstName(e.target.value)}
                    placeholder="e.g. Ramesh"
                    className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:bg-white focus:ring-2 focus:ring-plum-600 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1.5">
                    {t('lastName')}
                  </label>
                  <input
                    type="text"
                    value={lastName}
                    onChange={(e) => setLastName(e.target.value)}
                    placeholder="e.g. Sundaram"
                    className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:bg-white focus:ring-2 focus:ring-plum-600 focus:outline-none"
                  />
                </div>
              </div>

              {/* 2. Date of Birth & Read-Only Protected Email */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1.5">
                    {t('dateOfBirth')}
                  </label>
                  <input
                    type="date"
                    value={dateOfBirth}
                    onChange={(e) => setDateOfBirth(e.target.value)}
                    className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:bg-white focus:ring-2 focus:ring-plum-600 focus:outline-none"
                  />
                </div>

                <div>
                  <div className="flex justify-between items-center mb-1.5">
                    <label className="text-xs font-bold text-slate-700">
                      Email Address
                    </label>
                    <span className="text-[11px] text-amber-700 font-semibold flex items-center gap-1">
                      <Lock className="w-3 h-3" />
                      <span>{t('emailCannotBeChanged')}</span>
                    </span>
                  </div>
                  <input
                    type="email"
                    disabled
                    value={user.email}
                    className="w-full px-4 py-2.5 bg-slate-100 border border-slate-200 rounded-xl text-sm text-slate-500 cursor-not-allowed font-medium select-none"
                  />
                  <p className="text-[11px] text-slate-400 mt-1">
                    *{t('emailProtectedNotice')}
                  </p>
                </div>
              </div>

              {/* 3. Phone & Hub Location */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1.5">
                    {t('phoneNumber')}
                  </label>
                  <input
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+91 98424 12345"
                    className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:bg-white focus:ring-2 focus:ring-plum-600 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1.5">
                    {t('location')} (Service Hub)
                  </label>
                  <select
                    value={location}
                    onChange={(e) => {
                      setLocation(e.target.value);
                      if (!city) setCity(e.target.value);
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
              </div>

              {/* 4. Full Physical Address */}
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">
                  {t('addressLabel')} (Street / Door No / Area)
                </label>
                <input
                  type="text"
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  placeholder="e.g. No 14, South Street, Near Temple"
                  className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:bg-white focus:ring-2 focus:ring-plum-600 focus:outline-none"
                />
              </div>

              {/* 5. City, District, Pincode */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1.5">
                    {t('city')}
                  </label>
                  <input
                    type="text"
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    placeholder="e.g. Thiruvarur"
                    className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:bg-white focus:ring-2 focus:ring-plum-600 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1.5">
                    {t('district')}
                  </label>
                  <input
                    type="text"
                    value={district}
                    onChange={(e) => setDistrict(e.target.value)}
                    placeholder="e.g. Thiruvarur District"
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
                    value={pincode}
                    onChange={(e) => setPincode(e.target.value)}
                    placeholder="610001"
                    className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:bg-white focus:ring-2 focus:ring-plum-600 focus:outline-none font-mono"
                  />
                </div>
              </div>

              {/* 6. Preferred Language & Planned Wedding Date */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1.5">
                    {t('preferredLanguage')}
                  </label>
                  <select
                    value={preferredLanguage}
                    onChange={(e) => setPreferredLanguage(e.target.value as 'en' | 'ta')}
                    className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:bg-white focus:ring-2 focus:ring-plum-600 focus:outline-none"
                  >
                    <option value="en">English (default)</option>
                    <option value="ta">தமிழ் (Tamil)</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1.5">
                    Planned Wedding Date (Optional)
                  </label>
                  <input
                    type="date"
                    value={weddingDate}
                    onChange={(e) => setWeddingDate(e.target.value)}
                    className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:bg-white focus:ring-2 focus:ring-plum-600 focus:outline-none"
                  />
                </div>
              </div>

              {/* 7. Wedding Vision & Special Notes */}
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">
                  Wedding Vision & Special Notes (Optional)
                </label>
                <textarea
                  rows={3}
                  value={bio}
                  onChange={(e) => setBio(e.target.value)}
                  placeholder="e.g. Traditional Cauvery Delta Muhurtham with 800 guests, vegetarian banana leaf feast..."
                  className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:bg-white focus:ring-2 focus:ring-plum-600 focus:outline-none"
                />
              </div>

              {/* Action Buttons */}
              <div className="flex gap-3 pt-2">
                <button
                  type="submit"
                  className="inline-flex items-center gap-2 px-6 py-3 bg-plum-900 hover:bg-plum-950 text-white text-sm font-bold rounded-xl shadow-md transition-all active:scale-95"
                >
                  <Save className="w-4 h-4" />
                  <span>{t('saveChanges')}</span>
                </button>
                <button
                  type="button"
                  onClick={handleCancel}
                  className="px-5 py-3 border border-slate-300 text-slate-700 hover:bg-slate-50 text-sm font-semibold rounded-xl"
                >
                  {t('cancel')}
                </button>
              </div>
            </form>
          ) : (
            /* VIEW MODE */
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 text-sm">
              <div className="space-y-4">
                <div>
                  <span className="text-xs text-slate-400 font-semibold block">{t('fullName')}</span>
                  <p className="font-bold text-slate-900 text-base">
                    {user.firstName ? `${user.firstName} ${user.lastName || ''}`.trim() : user.name}
                  </p>
                </div>

                <div>
                  <span className="text-xs text-slate-400 font-semibold block">Email Address</span>
                  <p className="font-semibold text-slate-800 flex items-center gap-1.5">
                    <span>{user.email}</span>
                    <span className="inline-flex items-center gap-1 text-[10px] font-bold bg-emerald-100 text-emerald-800 px-2 py-0.5 rounded-md">
                      <ShieldCheck className="w-3 h-3" />
                      Verified
                    </span>
                  </p>
                </div>

                <div>
                  <span className="text-xs text-slate-400 font-semibold block">{t('dateOfBirth')}</span>
                  <p className="font-medium text-slate-800">{user.dateOfBirth ? formatDisplayDate(user.dateOfBirth) : 'Not specified'}</p>
                </div>

                <div>
                  <span className="text-xs text-slate-400 font-semibold block">{t('phoneNumber')}</span>
                  <p className="font-medium text-slate-800">{user.phone || 'Not added yet'}</p>
                </div>
              </div>

              <div className="space-y-4">
                <div>
                  <span className="text-xs text-slate-400 font-semibold block">{t('location')}</span>
                  <p className="font-medium text-slate-800">
                    {user.city || user.location || 'Thiruvarur'}
                    {user.district ? `, ${user.district}` : ''}
                    {user.pincode ? ` - ${user.pincode}` : ''}
                  </p>
                </div>

                <div>
                  <span className="text-xs text-slate-400 font-semibold block">{t('addressLabel')}</span>
                  <p className="font-medium text-slate-800">{user.address || 'Not added yet'}</p>
                </div>

                <div>
                  <span className="text-xs text-slate-400 font-semibold block">{t('preferredLanguage')}</span>
                  <p className="font-medium text-slate-800 flex items-center gap-1.5">
                    <Languages className="w-3.5 h-3.5 text-plum-700" />
                    <span>{user.preferredLanguage === 'ta' ? 'தமிழ் (Tamil)' : 'English'}</span>
                  </p>
                </div>

                <div>
                  <span className="text-xs text-slate-400 font-semibold block">Planned Wedding Date</span>
                  <p className="font-medium text-amber-900 font-semibold">
                    {user.weddingDate ? formatDisplayDate(user.weddingDate) : 'Not specified yet'}
                  </p>
                </div>
              </div>

              {user.bio && (
                <div className="sm:col-span-2 pt-2 border-t border-slate-100">
                  <span className="text-xs text-slate-400 font-semibold block">Wedding Vision / Special Notes</span>
                  <p className="text-xs sm:text-sm text-slate-700 bg-slate-50 p-3 rounded-2xl border border-slate-200/60 mt-1">
                    {user.bio}
                  </p>
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {/* TAB 2: MY BOOKINGS WITH STATUS FILTERS */}
      {activeTab === 'bookings' && (
        <div className="space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h2 className="font-display font-bold text-xl text-slate-900">
                {t('myBookings')} & Enquiries
              </h2>
              <p className="text-xs text-slate-500">
                Track status of your mandapam and service reservations in real-time.
              </p>
            </div>
            <Link
              to="/wedding-halls"
              className="inline-flex items-center gap-1 text-xs font-bold text-plum-700 hover:text-plum-950 underline self-start sm:self-auto"
            >
              + {t('bookHall')}
            </Link>
          </div>

          {/* Filter Status Buttons */}
          <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-none text-xs font-semibold">
            {(['all', 'pending', 'confirmed', 'declined', 'cancelled', 'completed'] as const).map((st) => {
              const count = st === 'all' 
                ? customerBookings.length 
                : customerBookings.filter(b => b.status === st).length;
              return (
                <button
                  key={st}
                  onClick={() => setBookingFilter(st)}
                  className={`px-3.5 py-1.5 rounded-full flex items-center gap-1.5 whitespace-nowrap transition-all ${
                    bookingFilter === st
                      ? 'bg-plum-900 text-white shadow-xs font-bold'
                      : 'bg-white text-slate-600 hover:bg-slate-100 border border-slate-200'
                  }`}
                >
                  <span className="capitalize">{st === 'all' ? 'All' : st}</span>
                  <span className={`px-1.5 py-0.2 rounded-full text-[10px] font-bold ${
                    bookingFilter === st ? 'bg-white/20 text-white' : 'bg-slate-100 text-slate-600'
                  }`}>
                    {count}
                  </span>
                </button>
              );
            })}
          </div>

          {customerBookings.length === 0 ? (
            <div className="bg-white rounded-3xl border border-dashed border-plum-200 p-12 text-center space-y-4">
              <div className="w-16 h-16 rounded-full bg-plum-50 text-plum-900 flex items-center justify-center mx-auto">
                <CalendarCheck className="w-8 h-8" />
              </div>
              <h3 className="font-display font-bold text-lg text-slate-800">No Booking Enquiries Yet</h3>
              <p className="text-sm text-slate-500 max-w-sm mx-auto">
                Discover traditional wedding halls and party banquets in Thiruvarur, Thanjavur, and across the Delta.
              </p>
              <Link
                to="/wedding-halls"
                className="inline-flex items-center gap-2 px-6 py-3 bg-plum-900 text-white rounded-xl text-sm font-bold shadow-md hover:bg-plum-950"
              >
                {t('weddingHalls')}
              </Link>
            </div>
          ) : filteredBookings.length === 0 ? (
            <div className="bg-white rounded-3xl border border-slate-200 p-8 text-center space-y-2">
              <p className="text-sm text-slate-500 font-medium">No bookings found matching "{bookingFilter}" status.</p>
              <button
                onClick={() => setBookingFilter('all')}
                className="text-xs font-bold text-plum-700 underline"
              >
                Clear filter
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {filteredBookings.map((b) => (
                <div
                  key={b.id}
                  className="bg-white rounded-3xl border border-plum-100 p-5 shadow-sm space-y-4 hover:border-plum-300 transition-all flex flex-col justify-between"
                >
                  <div className="space-y-3">
                    <div className="flex items-start justify-between gap-3 pb-3 border-b border-slate-100">
                      <div>
                        <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block font-mono">
                          Ref: {b.referenceNumber}
                        </span>
                        <h4 className="font-display font-bold text-base text-slate-900 mt-0.5">
                          {b.vendorName}
                        </h4>
                        <p className="text-xs text-slate-500">{b.vendorLocation} • {b.vendorCategory}</p>
                      </div>
                      {getStatusBadge(b.status)}
                    </div>

                    <div className="grid grid-cols-2 gap-2 text-xs">
                      <div>
                        <span className="text-slate-400 block">Event Date:</span>
                        <span className="font-bold text-plum-950">{formatDisplayDate(b.eventDate)}</span>
                      </div>
                      <div>
                        <span className="text-slate-400 block">Slot / Time:</span>
                        <span className="font-semibold text-slate-800">{b.eventTime || 'Full Day'}</span>
                      </div>
                      <div>
                        <span className="text-slate-400 block">Occasion:</span>
                        <span className="font-semibold text-slate-800">{b.eventType}</span>
                      </div>
                      <div>
                        <span className="text-slate-400 block">Guests:</span>
                        <span className="font-semibold text-slate-800">{b.guestCount} Guests</span>
                      </div>
                    </div>

                    {b.message && (
                      <div className="p-2.5 bg-slate-50 rounded-xl text-xs text-slate-600 border border-slate-100 italic">
                        "{b.message}"
                      </div>
                    )}

                    {/* Show Decline Reason if Declined */}
                    {b.status === 'declined' && b.declineReason && (
                      <div className="p-3 bg-rose-50 rounded-xl text-xs text-rose-800 border border-rose-200">
                        <span className="font-bold block mb-0.5">Venue Note / Reason:</span>
                        <p>{b.declineReason}</p>
                      </div>
                    )}
                  </div>

                  {/* Card Bottom Actions */}
                  <div className="pt-3 border-t border-slate-100 flex items-center justify-between gap-2">
                    {/* Cancellation Button for Pending and Confirmed */}
                    {(b.status === 'pending' || b.status === 'confirmed') ? (
                      <button
                        type="button"
                        onClick={() => setCancelModalBooking({
                          id: b.id,
                          ref: b.referenceNumber,
                          venue: b.vendorName,
                          date: formatDisplayDate(b.eventDate),
                        })}
                        className="inline-flex items-center gap-1 text-xs font-semibold text-rose-600 hover:text-rose-800 py-1"
                      >
                        <Ban className="w-3.5 h-3.5" />
                        <span>{t('cancelBooking')}</span>
                      </button>
                    ) : (
                      <span className="text-[11px] text-slate-400">
                        Submitted: {new Date(b.createdAt).toLocaleDateString()}
                      </span>
                    )}

                    <Link
                      to={`/vendor/${b.vendorId}`}
                      className="text-xs font-bold text-plum-800 hover:text-plum-950 underline"
                    >
                      {t('viewDetails')} →
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* TAB 3: SAVED VENUES */}
      {activeTab === 'saved' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-display font-bold text-xl text-slate-900">
              Shortlisted Venues & Mandapams
            </h2>
            <span className="text-xs text-slate-500">{savedVendors.length} venues bookmarked</span>
          </div>

          {savedVendors.length === 0 ? (
            <div className="bg-white rounded-3xl border border-dashed border-plum-200 p-12 text-center space-y-4">
              <div className="w-16 h-16 rounded-full bg-plum-50 text-plum-900 flex items-center justify-center mx-auto">
                <Heart className="w-8 h-8" />
              </div>
              <h3 className="font-display font-bold text-lg text-slate-800">No Saved Venues</h3>
              <p className="text-sm text-slate-500 max-w-sm mx-auto">
                Tap the heart icon on any wedding hall to save it here for family discussions.
              </p>
              <Link
                to="/wedding-halls"
                className="inline-flex items-center gap-2 px-6 py-3 bg-plum-900 text-white rounded-xl text-sm font-bold shadow-md hover:bg-plum-950"
              >
                Explore Mandapams
              </Link>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {savedVendors.map((v) => (
                <VendorCard key={v.id} vendor={v} />
              ))}
            </div>
          )}
        </div>
      )}

      {/* CANCEL BOOKING CONFIRMATION MODAL */}
      {cancelModalBooking && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4 animate-in fade-in">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl space-y-4 border border-slate-200 animate-in zoom-in-95">
            <div className="w-12 h-12 rounded-2xl bg-rose-100 text-rose-700 flex items-center justify-center">
              <AlertCircle className="w-6 h-6" />
            </div>

            <div className="space-y-1">
              <h3 className="font-display font-bold text-lg text-slate-900">
                {t('confirmCancelBooking')}
              </h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                Are you sure you want to cancel your booking enquiry <strong>{cancelModalBooking.ref}</strong> for <strong>{cancelModalBooking.venue}</strong> on <strong>{cancelModalBooking.date}</strong>?
              </p>
              <p className="text-[11px] text-slate-400 pt-1">
                The venue owner will be notified and the date will be released.
              </p>
            </div>

            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => setCancelModalBooking(null)}
                className="px-4 py-2 border border-slate-200 rounded-xl text-xs font-semibold text-slate-700 hover:bg-slate-50"
              >
                {t('cancel')}
              </button>
              <button
                type="button"
                onClick={handleConfirmCancelBooking}
                className="px-4 py-2 bg-rose-600 hover:bg-rose-700 text-white rounded-xl text-xs font-bold shadow-sm"
              >
                Yes, Cancel Booking
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
