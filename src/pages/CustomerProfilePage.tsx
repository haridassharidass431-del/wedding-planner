import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useBookings } from '../context/BookingContext';
import { useFavorites } from '../context/FavoritesContext';
import { vendorService } from '../services/vendorService';
import { VendorCard } from '../components/vendor/VendorCard';
import { 
  User, 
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
  ExternalLink,
  ShieldCheck
} from 'lucide-react';
import { formatDisplayDate } from '../utils/date';
import { Link } from 'react-router-dom';

export const CustomerProfilePage: React.FC = () => {
  const { user, updateProfile } = useAuth();
  const { customerBookings } = useBookings();
  const { savedVendorIds } = useFavorites();

  const [activeTab, setActiveTab] = useState<'bookings' | 'saved' | 'settings'>('bookings');
  const [isEditing, setIsEditing] = useState(false);
  const [name, setName] = useState(user.name);
  const [email, setEmail] = useState(user.email);
  const [phone, setPhone] = useState(user.phone || '+91 98000 00001');
  const [location, setLocation] = useState(user.location || 'Thiruvarur, Tamil Nadu');

  const savedVendors = savedVendorIds
    .map(id => vendorService.getById(id))
    .filter((v): v is NonNullable<typeof v> => v != null);

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    updateProfile({ name, email, phone, location });
    setIsEditing(false);
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'confirmed':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold bg-emerald-100 text-emerald-800">
            <CheckCircle2 className="w-3.5 h-3.5" />
            <span>Confirmed</span>
          </span>
        );
      case 'declined':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold bg-rose-100 text-rose-800">
            <XCircle className="w-3.5 h-3.5" />
            <span>Declined</span>
          </span>
        );
      case 'completed':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold bg-blue-100 text-blue-800">
            <Check className="w-3.5 h-3.5" />
            <span>Completed</span>
          </span>
        );
      case 'pending':
      default:
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold bg-amber-100 text-amber-800">
            <Clock className="w-3.5 h-3.5" />
            <span>Pending Review</span>
          </span>
        );
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Profile Header Card */}
      <div className="bg-white rounded-3xl border border-plum-100 p-6 sm:p-8 shadow-sm flex flex-col sm:flex-row items-center sm:items-start justify-between gap-6">
        <div className="flex flex-col sm:flex-row items-center sm:items-start gap-5 text-center sm:text-left">
          {/* Avatar */}
          <div className="w-20 h-20 rounded-3xl overflow-hidden border-2 border-plum-300 shadow-md bg-plum-100 flex-shrink-0">
            <img
              src={user.avatarUrl || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=200&q=80'}
              alt={user.name}
              className="w-full h-full object-cover"
            />
          </div>

          <div className="space-y-1">
            <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2">
              <h1 className="font-display font-extrabold text-2xl text-slate-900">
                {user.name}
              </h1>
              <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-plum-100 text-plum-900 uppercase">
                {user.role}
              </span>
            </div>

            <div className="flex flex-wrap items-center justify-center sm:justify-start gap-4 text-xs text-slate-500 pt-1">
              <span className="flex items-center gap-1">
                <Mail className="w-3.5 h-3.5 text-plum-600" />
                <span>{user.email}</span>
              </span>
              {user.phone && (
                <span className="flex items-center gap-1">
                  <Phone className="w-3.5 h-3.5 text-plum-600" />
                  <span>{user.phone}</span>
                </span>
              )}
              {user.location && (
                <span className="flex items-center gap-1">
                  <MapPin className="w-3.5 h-3.5 text-plum-600" />
                  <span>{user.location}</span>
                </span>
              )}
            </div>
          </div>
        </div>

        <button
          onClick={() => {
            setActiveTab('settings');
            setIsEditing(true);
          }}
          className="inline-flex items-center gap-2 px-4 py-2 bg-slate-50 hover:bg-slate-100 text-slate-700 font-semibold rounded-xl text-xs border border-slate-200 transition-colors"
        >
          <Edit3 className="w-3.5 h-3.5" />
          <span>Edit Profile</span>
        </button>
      </div>

      {/* Tabs Navigation */}
      <div className="flex items-center gap-2 border-b border-slate-200 pb-2">
        <button
          onClick={() => setActiveTab('bookings')}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-2xl text-xs font-bold transition-all ${
            activeTab === 'bookings'
              ? 'bg-plum-900 text-white shadow-sm'
              : 'text-slate-600 hover:bg-slate-100'
          }`}
        >
          <CalendarCheck className="w-4 h-4" />
          <span>My Enquiries & Bookings ({customerBookings.length})</span>
        </button>

        <button
          onClick={() => setActiveTab('saved')}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-2xl text-xs font-bold transition-all ${
            activeTab === 'saved'
              ? 'bg-plum-900 text-white shadow-sm'
              : 'text-slate-600 hover:bg-slate-100'
          }`}
        >
          <Heart className="w-4 h-4" />
          <span>Saved Venues ({savedVendors.length})</span>
        </button>

        <button
          onClick={() => setActiveTab('settings')}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-2xl text-xs font-bold transition-all ${
            activeTab === 'settings'
              ? 'bg-plum-900 text-white shadow-sm'
              : 'text-slate-600 hover:bg-slate-100'
          }`}
        >
          <User className="w-4 h-4" />
          <span>Account Settings</span>
        </button>
      </div>

      {/* TAB 1: ENQUIRIES & BOOKINGS */}
      {activeTab === 'bookings' && (
        <div className="space-y-4">
          {customerBookings.length === 0 ? (
            <div className="bg-white rounded-3xl border border-plum-100 p-12 text-center">
              <CalendarCheck className="w-12 h-12 text-plum-300 mx-auto mb-3" />
              <h3 className="font-bold text-lg text-slate-800">No Enquiries Yet</h3>
              <p className="text-xs text-slate-500 mb-6">You haven't sent any booking enquiries for wedding halls or party halls yet.</p>
              <Link
                to="/wedding-halls"
                className="inline-flex items-center gap-2 px-5 py-2.5 bg-plum-900 text-white rounded-xl text-xs font-bold"
              >
                Browse Wedding Halls
              </Link>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-4">
              {customerBookings.map((enq) => (
                <div
                  key={enq.id}
                  className="bg-white rounded-3xl border border-plum-100 p-6 shadow-sm hover:shadow-card transition-all flex flex-col md:flex-row md:items-center justify-between gap-6"
                >
                  <div className="flex items-start gap-4">
                    <img
                      src={enq.vendorImage}
                      alt={enq.vendorName}
                      className="w-16 h-16 rounded-2xl object-cover flex-shrink-0"
                    />

                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <span className="text-[11px] font-mono text-slate-400 font-semibold">
                          {enq.referenceNumber}
                        </span>
                        {getStatusBadge(enq.status)}
                      </div>

                      <Link to={`/vendor/${enq.vendorId}`}>
                        <h4 className="font-display font-bold text-base text-slate-900 hover:text-plum-900 transition-colors">
                          {enq.vendorName}
                        </h4>
                      </Link>

                      <p className="text-xs text-slate-500">
                        {enq.vendorLocation} • {enq.vendorCategory} • <strong>{enq.guestCount} Guests</strong>
                      </p>

                      <div className="text-xs text-slate-600 bg-slate-50 p-2.5 rounded-xl border border-slate-100 mt-2 max-w-xl">
                        "{enq.message}"
                      </div>
                    </div>
                  </div>

                  <div className="flex md:flex-col items-center md:items-end justify-between gap-3 pt-3 md:pt-0 border-t md:border-t-0 border-slate-100">
                    <div className="text-right">
                      <span className="text-[10px] text-slate-400 block uppercase font-bold">Event Date</span>
                      <span className="text-sm font-bold text-plum-950">{formatDisplayDate(enq.eventDate)}</span>
                    </div>

                    <Link
                      to={`/vendor/${enq.vendorId}`}
                      className="inline-flex items-center gap-1 text-xs font-semibold text-plum-700 hover:text-plum-900"
                    >
                      <span>View Venue Profile</span>
                      <ExternalLink className="w-3.5 h-3.5" />
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* TAB 2: SAVED VENDORS */}
      {activeTab === 'saved' && (
        <div className="space-y-4">
          {savedVendors.length === 0 ? (
            <div className="bg-white rounded-3xl border border-plum-100 p-12 text-center">
              <Heart className="w-12 h-12 text-rose-300 mx-auto mb-3" />
              <h3 className="font-bold text-lg text-slate-800">No Saved Venues</h3>
              <p className="text-xs text-slate-500 mb-6">Click the heart icon on any wedding hall card to save it for later comparison.</p>
              <Link
                to="/wedding-halls"
                className="inline-flex items-center gap-2 px-5 py-2.5 bg-plum-900 text-white rounded-xl text-xs font-bold"
              >
                Explore Wedding Venues
              </Link>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {savedVendors.map((vendor) => (
                <VendorCard key={vendor.id} vendor={vendor} />
              ))}
            </div>
          )}
        </div>
      )}

      {/* TAB 3: ACCOUNT SETTINGS */}
      {activeTab === 'settings' && (
        <div className="bg-white rounded-3xl border border-plum-100 p-6 sm:p-8 max-w-2xl shadow-sm">
          <h3 className="font-display font-bold text-xl text-slate-900 mb-4">
            Edit Customer Profile
          </h3>

          <form onSubmit={handleSaveProfile} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Full Name
              </label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full px-3.5 py-2 text-sm bg-slate-50 border rounded-xl focus:ring-2 focus:ring-plum-600 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Email Address
              </label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full px-3.5 py-2 text-sm bg-slate-50 border rounded-xl focus:ring-2 focus:ring-plum-600 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Phone Number
              </label>
              <input
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="w-full px-3.5 py-2 text-sm bg-slate-50 border rounded-xl focus:ring-2 focus:ring-plum-600 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Location / Town in Tamil Nadu
              </label>
              <input
                type="text"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                placeholder="e.g. Thiruvarur, Tamil Nadu"
                className="w-full px-3.5 py-2 text-sm bg-slate-50 border rounded-xl focus:ring-2 focus:ring-plum-600 focus:outline-none"
              />
            </div>

            <div className="pt-2 flex items-center gap-3">
              <button
                type="submit"
                className="px-6 py-2.5 bg-plum-900 hover:bg-plum-950 text-white text-xs font-bold rounded-xl shadow transition-all"
              >
                Save Profile Changes
              </button>
              {isEditing && (
                <button
                  type="button"
                  onClick={() => setIsEditing(false)}
                  className="px-4 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold rounded-xl"
                >
                  Cancel
                </button>
              )}
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
