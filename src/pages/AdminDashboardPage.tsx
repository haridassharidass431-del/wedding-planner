import React, { useState } from 'react';
import { vendorService } from '../services/vendorService';
import { bookingService } from '../services/bookingService';
import { availabilityService } from '../services/availabilityService';
import { CATEGORIES } from '../data/categories';
import { TAMIL_NADU_LOCATIONS } from '../data/locations';
import { Vendor, ServiceCategory, PriceTier } from '../types/vendor';
import { Modal } from '../components/common/Modal';
import { DemoNoticeBadge } from '../components/common/DemoNoticeBadge';
import { formatINR } from '../utils/currency';
import { formatDisplayDate } from '../utils/date';
import { 
  ShieldCheck, 
  Store, 
  Layers, 
  MapPin, 
  Calendar, 
  Users, 
  Plus, 
  Edit3, 
  Trash2, 
  RotateCcw, 
  CheckCircle2, 
  XCircle, 
  Clock, 
  Eye,
  Building2,
  CalendarCheck,
  Ban,
  AlertTriangle
} from 'lucide-react';
import { BookingStatus } from '../types/booking';

export const AdminDashboardPage: React.FC = () => {
  const [vendors, setVendors] = useState<Vendor[]>(() => vendorService.getAll());
  const [bookings, setBookings] = useState(() => bookingService.getAll());
  const [activeTab, setActiveTab] = useState<'vendors' | 'bookings' | 'categories' | 'locations' | 'users'>('vendors');
  const [searchQuery, setSearchQuery] = useState('');
  const [adminBookingFilter, setAdminBookingFilter] = useState<'all' | BookingStatus>('all');

  // Modals
  const [addModalOpen, setAddModalOpen] = useState(false);
  const [editingVendor, setEditingVendor] = useState<Vendor | null>(null);

  // Form State for Add / Edit
  const [formData, setFormData] = useState({
    name: '',
    category: 'wedding-hall' as ServiceCategory,
    categoryLabel: 'Wedding Hall',
    location: 'Thiruvarur',
    address: '',
    startingPrice: 50000,
    priceUnit: 'per day',
    priceTier: 'standard' as PriceTier,
    capacity: 500,
    tagline: '',
    description: '',
    isAC: true,
    hasParking: true,
    primaryImage: 'https://images.unsplash.com/photo-1519167758481-83f550bb49b3?auto=format&fit=crop&w=800&q=80',
    contactPerson: 'Demo Venue Incharge',
    contactPhone: '+91 00000 00099 (Demo)',
    contactEmail: 'demo-admin@haventra.test',
  });

  const refreshVendors = () => {
    setVendors(vendorService.getAll());
  };

  const handleOpenAdd = () => {
    setFormData({
      name: '',
      category: 'wedding-hall',
      categoryLabel: 'Wedding Hall',
      location: 'Thiruvarur',
      address: 'Main Road, Thiruvarur (Demo Address)',
      startingPrice: 75000,
      priceUnit: 'per day',
      priceTier: 'standard',
      capacity: 800,
      tagline: 'Modern spacious wedding mandapam with AC dining',
      description: 'Newly added demo wedding hall equipped with traditional stage, AC halls, and extensive parking.',
      isAC: true,
      hasParking: true,
      primaryImage: 'https://images.unsplash.com/photo-1519167758481-83f550bb49b3?auto=format&fit=crop&w=800&q=80',
      contactPerson: 'Demo Coordinator',
      contactPhone: '+91 00000 00099 (Demo)',
      contactEmail: 'demo-new@haventra.test',
    });
    setAddModalOpen(true);
  };

  const handleOpenEdit = (v: Vendor) => {
    setEditingVendor(v);
    setFormData({
      name: v.name,
      category: v.category,
      categoryLabel: v.categoryLabel,
      location: v.location,
      address: v.address,
      startingPrice: v.startingPrice,
      priceUnit: v.priceUnit,
      priceTier: v.priceTier,
      capacity: v.capacity || 500,
      tagline: v.tagline,
      description: v.description,
      isAC: v.isAC ?? true,
      hasParking: v.hasParking ?? true,
      primaryImage: v.primaryImage,
      contactPerson: v.contactPerson,
      contactPhone: v.contactPhone,
      contactEmail: v.contactEmail,
    });
  };

  const handleSaveAdd = (e: React.FormEvent) => {
    e.preventDefault();
    vendorService.addVendor({
      ...formData,
      facilities: ['Centralized Air Conditioning', 'Dedicated Car Parking', 'Spacious Dining Hall', '100% Generator Backup'],
      images: [formData.primaryImage],
      demoRating: 4.8,
      demoReviewCount: 1,
    });
    setAddModalOpen(false);
    refreshVendors();
  };

  const handleSaveEdit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingVendor) return;
    vendorService.updateVendor(editingVendor.id, formData);
    setEditingVendor(null);
    refreshVendors();
  };

  const handleDelete = (id: string) => {
    if (window.confirm('Are you sure you want to delete this demo vendor record?')) {
      vendorService.deleteVendor(id);
      refreshVendors();
    }
  };

  const handleResetDefaults = () => {
    if (window.confirm('Reset all demo vendors to initial default records?')) {
      vendorService.resetToDefaults();
      refreshVendors();
    }
  };

  const handleBookingStatus = (id: string, status: BookingStatus) => {
    bookingService.updateStatus(id, status);
    setBookings(bookingService.getAll());
  };

  // Filter vendors in table
  const displayedVendors = vendors.filter(v => 
    v.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    v.location.toLowerCase().includes(searchQuery.toLowerCase()) ||
    v.categoryLabel.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Top Header */}
      <div className="bg-gradient-to-r from-slate-900 via-plum-950 to-slate-900 rounded-3xl p-6 sm:p-8 text-white shadow-xl flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <span className="px-3 py-1 rounded-full bg-emerald-400 text-slate-950 text-xs font-bold uppercase tracking-wider">
              Admin Portal
            </span>
            <span className="text-xs text-slate-400">Super Administrator Mode</span>
          </div>
          <h1 className="font-display font-extrabold text-2xl sm:text-3xl">
            Haventra Platform Administration
          </h1>
          <p className="text-xs sm:text-sm text-slate-300">
            Supervise demo vendors, test date availability, manage categories, and audit platform enquiries.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={handleResetDefaults}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-white text-xs font-semibold border border-white/15 transition-all"
            title="Reset to default demo data"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset Demo Data</span>
          </button>

          <button
            onClick={handleOpenAdd}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-600 text-white text-xs font-bold shadow-md transition-all active:scale-95"
          >
            <Plus className="w-4 h-4" />
            <span>Add Demo Vendor</span>
          </button>
        </div>
      </div>

      <DemoNoticeBadge variant="banner" />

      {/* KPI METRICS */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white p-5 rounded-3xl border border-plum-100 shadow-sm">
          <span className="text-xs font-semibold text-slate-500 uppercase">Demo Vendors</span>
          <h3 className="font-display font-bold text-3xl text-slate-900 mt-1">{vendors.length}</h3>
          <span className="text-[11px] text-slate-400">Halls, Caterers, Studios</span>
        </div>

        <div className="bg-white p-5 rounded-3xl border border-plum-100 shadow-sm">
          <span className="text-xs font-semibold text-slate-500 uppercase">Active Categories</span>
          <h3 className="font-display font-bold text-3xl text-plum-900 mt-1">{CATEGORIES.length}</h3>
          <span className="text-[11px] text-slate-400">Wedding & Party Focus</span>
        </div>

        <div className="bg-white p-5 rounded-3xl border border-plum-100 shadow-sm">
          <span className="text-xs font-semibold text-slate-500 uppercase">Pilot Hubs</span>
          <h3 className="font-display font-bold text-3xl text-gold-700 mt-1">{TAMIL_NADU_LOCATIONS.length}</h3>
          <span className="text-[11px] text-slate-400">Tamil Nadu Locations</span>
        </div>

        <div className="bg-white p-5 rounded-3xl border border-plum-100 shadow-sm">
          <span className="text-xs font-semibold text-slate-500 uppercase">Total Enquiries</span>
          <h3 className="font-display font-bold text-3xl text-emerald-700 mt-1">{bookings.length}</h3>
          <span className="text-[11px] text-slate-400">Customer requests</span>
        </div>
      </div>

      {/* ADMIN TABS */}
      <div className="flex items-center gap-2 border-b border-slate-200 pb-2 overflow-x-auto whitespace-nowrap">
        <button
          onClick={() => setActiveTab('vendors')}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-2xl text-xs font-bold transition-all ${
            activeTab === 'vendors' ? 'bg-plum-900 text-white shadow-sm' : 'text-slate-600 hover:bg-slate-100'
          }`}
        >
          <Store className="w-4 h-4" />
          <span>Vendors ({vendors.length})</span>
        </button>

        <button
          onClick={() => setActiveTab('bookings')}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-2xl text-xs font-bold transition-all ${
            activeTab === 'bookings' ? 'bg-plum-900 text-white shadow-sm' : 'text-slate-600 hover:bg-slate-100'
          }`}
        >
          <CalendarCheck className="w-4 h-4" />
          <span>All Enquiries ({bookings.length})</span>
        </button>

        <button
          onClick={() => setActiveTab('categories')}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-2xl text-xs font-bold transition-all ${
            activeTab === 'categories' ? 'bg-plum-900 text-white shadow-sm' : 'text-slate-600 hover:bg-slate-100'
          }`}
        >
          <Layers className="w-4 h-4" />
          <span>Categories ({CATEGORIES.length})</span>
        </button>

        <button
          onClick={() => setActiveTab('locations')}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-2xl text-xs font-bold transition-all ${
            activeTab === 'locations' ? 'bg-plum-900 text-white shadow-sm' : 'text-slate-600 hover:bg-slate-100'
          }`}
        >
          <MapPin className="w-4 h-4" />
          <span>Locations ({TAMIL_NADU_LOCATIONS.length})</span>
        </button>
      </div>

      {/* TAB 1: VENDORS TABLE */}
      {activeTab === 'vendors' && (
        <div className="bg-white rounded-3xl border border-plum-100 shadow-sm overflow-hidden">
          {/* Table Controls */}
          <div className="p-4 border-b border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <input
              type="text"
              placeholder="Search vendor name, location, or category..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="px-3.5 py-2 text-xs bg-slate-50 border rounded-xl w-full sm:w-80 focus:outline-none focus:ring-1 focus:ring-plum-600"
            />

            <button
              onClick={handleOpenAdd}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-plum-900 text-white text-xs font-bold rounded-xl hover:bg-plum-950 transition-colors"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add New Demo Vendor</span>
            </button>
          </div>

          {/* Table */}
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 text-slate-500 font-bold uppercase tracking-wider border-b border-slate-100">
                <tr>
                  <th className="px-6 py-3.5">Vendor</th>
                  <th className="px-6 py-3.5">Category</th>
                  <th className="px-6 py-3.5">Location</th>
                  <th className="px-6 py-3.5">Starting Price</th>
                  <th className="px-6 py-3.5">Capacity</th>
                  <th className="px-6 py-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {displayedVendors.map((v) => (
                  <tr key={v.id} className="hover:bg-slate-50/80 transition-colors">
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <img
                          src={v.primaryImage}
                          alt={v.name}
                          className="w-10 h-10 rounded-xl object-cover"
                        />
                        <div>
                          <span className="font-bold text-slate-900 block">{v.name}</span>
                          <span className="text-[11px] text-slate-400 font-mono">{v.id}</span>
                        </div>
                      </div>
                    </td>

                    <td className="px-6 py-4">
                      <span className="px-2.5 py-1 rounded-md bg-plum-50 text-plum-900 font-semibold text-[11px]">
                        {v.categoryLabel}
                      </span>
                    </td>

                    <td className="px-6 py-4 font-semibold text-slate-700">
                      {v.location}
                    </td>

                    <td className="px-6 py-4 font-bold text-slate-900">
                      {formatINR(v.startingPrice)} <span className="text-[10px] text-slate-400 font-normal">/{v.priceUnit}</span>
                    </td>

                    <td className="px-6 py-4 text-slate-600">
                      {v.capacity ? `${v.capacity} guests` : 'N/A'}
                    </td>

                    <td className="px-6 py-4 text-right">
                      <div className="inline-flex items-center gap-2">
                        <button
                          onClick={() => handleOpenEdit(v)}
                          className="p-1.5 text-slate-500 hover:text-plum-900 hover:bg-plum-50 rounded-lg transition-colors"
                          title="Edit Vendor"
                        >
                          <Edit3 className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => handleDelete(v.id)}
                          className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors"
                          title="Delete Vendor"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 2: ALL ENQUIRIES & BOOKING AUDIT */}
      {activeTab === 'bookings' && (
        <div className="space-y-6">
          {/* Booking Activity Breakdown KPI Row */}
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
            <div className="bg-white p-4 rounded-2xl border border-plum-100 shadow-xs">
              <span className="text-[10px] uppercase font-bold text-slate-400 block">Total</span>
              <span className="text-xl font-bold font-display text-slate-900">{bookings.length}</span>
            </div>
            <div className="bg-white p-4 rounded-2xl border border-amber-200 bg-amber-50/40 shadow-xs">
              <span className="text-[10px] uppercase font-bold text-amber-700 block">Pending</span>
              <span className="text-xl font-bold font-display text-amber-700">
                {bookings.filter(b => b.status === 'pending').length}
              </span>
            </div>
            <div className="bg-white p-4 rounded-2xl border border-emerald-200 bg-emerald-50/40 shadow-xs">
              <span className="text-[10px] uppercase font-bold text-emerald-700 block">Confirmed</span>
              <span className="text-xl font-bold font-display text-emerald-700">
                {bookings.filter(b => b.status === 'confirmed').length}
              </span>
            </div>
            <div className="bg-white p-4 rounded-2xl border border-rose-200 bg-rose-50/40 shadow-xs">
              <span className="text-[10px] uppercase font-bold text-rose-700 block">Declined</span>
              <span className="text-xl font-bold font-display text-rose-700">
                {bookings.filter(b => b.status === 'declined').length}
              </span>
            </div>
            <div className="bg-white p-4 rounded-2xl border border-slate-200 bg-slate-100 shadow-xs">
              <span className="text-[10px] uppercase font-bold text-slate-500 block">Cancelled</span>
              <span className="text-xl font-bold font-display text-slate-700">
                {bookings.filter(b => b.status === 'cancelled').length}
              </span>
            </div>
            <div className="bg-white p-4 rounded-2xl border border-blue-200 bg-blue-50/40 shadow-xs">
              <span className="text-[10px] uppercase font-bold text-blue-700 block">Completed</span>
              <span className="text-xl font-bold font-display text-blue-700">
                {bookings.filter(b => b.status === 'completed').length}
              </span>
            </div>
          </div>

          <div className="bg-white rounded-3xl border border-plum-100 p-6 shadow-sm space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-100">
              <h3 className="font-display font-bold text-lg text-slate-900">
                Platform Booking Activity & Audit Trail
              </h3>

              {/* Status Filter Buttons */}
              <div className="flex items-center gap-1.5 overflow-x-auto text-xs font-semibold">
                {(['all', 'pending', 'confirmed', 'declined', 'cancelled', 'completed'] as const).map((st) => (
                  <button
                    key={st}
                    onClick={() => setAdminBookingFilter(st)}
                    className={`px-3 py-1 rounded-xl capitalize transition-all ${
                      adminBookingFilter === st
                        ? 'bg-plum-900 text-white font-bold shadow-xs'
                        : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                    }`}
                  >
                    {st}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-3">
              {bookings
                .filter(b => adminBookingFilter === 'all' || b.status === adminBookingFilter)
                .map((b) => (
                <div
                  key={b.id}
                  className="p-4 rounded-2xl bg-slate-50 border border-slate-200/70 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                >
                  <div className="space-y-1.5 max-w-2xl">
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-mono font-bold text-slate-600 bg-white px-2 py-0.5 rounded border border-slate-200">
                        {b.referenceNumber}
                      </span>
                      <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                        b.status === 'confirmed'
                          ? 'bg-emerald-100 text-emerald-800'
                          : b.status === 'declined'
                          ? 'bg-rose-100 text-rose-800'
                          : b.status === 'cancelled'
                          ? 'bg-slate-200 text-slate-700'
                          : b.status === 'completed'
                          ? 'bg-blue-100 text-blue-800'
                          : 'bg-amber-100 text-amber-800'
                      }`}>
                        {b.status}
                      </span>
                    </div>
                    <h4 className="font-bold text-sm text-slate-900">
                      {b.customerName} ({b.customerPhone}) → {b.vendorName}
                    </h4>
                    <p className="text-xs text-slate-500">
                      Target Date: <strong>{formatDisplayDate(b.eventDate)}</strong> • Slot: {b.eventTime || 'Full Day'} • Guests: {b.guestCount}
                    </p>

                    {b.status === 'declined' && b.declineReason && (
                      <p className="text-[11px] text-rose-700 bg-rose-50 p-2 rounded-lg border border-rose-200">
                        <strong>Decline Reason:</strong> {b.declineReason}
                      </p>
                    )}
                  </div>

                  <div className="flex items-center gap-2">
                    {b.status !== 'confirmed' && (
                      <button
                        onClick={() => handleBookingStatus(b.id, 'confirmed')}
                        className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-xs font-semibold shadow-xs"
                      >
                        Confirm
                      </button>
                    )}
                    {b.status !== 'declined' && (
                      <button
                        onClick={() => handleBookingStatus(b.id, 'declined')}
                        className="px-3 py-1.5 bg-rose-100 hover:bg-rose-200 text-rose-800 rounded-lg text-xs font-semibold"
                      >
                        Decline
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: CATEGORIES */}
      {activeTab === 'categories' && (
        <div className="bg-white rounded-3xl border border-plum-100 p-6 shadow-sm">
          <h3 className="font-display font-bold text-lg text-slate-900 mb-4">
            Managed Service Categories
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {CATEGORIES.map((c) => (
              <div key={c.id} className="p-4 rounded-2xl border border-slate-200 bg-slate-50 flex items-center gap-3">
                <img src={c.image} alt={c.name} className="w-12 h-12 rounded-xl object-cover" />
                <div>
                  <h4 className="font-bold text-sm text-slate-900">{c.name}</h4>
                  <span className="text-[11px] text-slate-500 line-clamp-1">{c.description}</span>
                  {c.isMVPFocus && (
                    <span className="text-[10px] font-bold text-plum-700 bg-plum-100 px-1.5 py-0.5 rounded mt-1 inline-block">
                      Core MVP Focus
                    </span>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 4: LOCATIONS */}
      {activeTab === 'locations' && (
        <div className="bg-white rounded-3xl border border-plum-100 p-6 shadow-sm">
          <h3 className="font-display font-bold text-lg text-slate-900 mb-4">
            Tamil Nadu Regional Hubs
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {TAMIL_NADU_LOCATIONS.map((loc) => (
              <div key={loc.id} className="p-4 rounded-2xl border border-slate-200 bg-slate-50 flex items-center justify-between">
                <div>
                  <h4 className="font-bold text-sm text-slate-900">{loc.name}</h4>
                  <span className="text-xs text-slate-500">{loc.district} District</span>
                </div>
                <span className="px-2 py-1 bg-emerald-100 text-emerald-800 rounded-lg text-xs font-semibold">
                  Pilot Active
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ADD VENDOR MODAL */}
      <Modal
        isOpen={addModalOpen}
        onClose={() => setAddModalOpen(false)}
        title="Add Demo Vendor"
        subtitle="Create a sample vendor record for development testing"
        maxWidth="lg"
      >
        <form onSubmit={handleSaveAdd} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Vendor Name</label>
            <input
              type="text"
              required
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              className="w-full px-3 py-2 text-xs bg-slate-50 border rounded-xl"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Category</label>
              <select
                value={formData.category}
                onChange={(e) => {
                  const cat = e.target.value as ServiceCategory;
                  const catItem = CATEGORIES.find(c => c.id === cat);
                  setFormData({
                    ...formData,
                    category: cat,
                    categoryLabel: catItem ? catItem.name : 'Vendor'
                  });
                }}
                className="w-full px-3 py-2 text-xs bg-slate-50 border rounded-xl"
              >
                {CATEGORIES.map(c => (
                  <option key={c.id} value={c.id}>{c.name}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Location</label>
              <select
                value={formData.location}
                onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                className="w-full px-3 py-2 text-xs bg-slate-50 border rounded-xl"
              >
                {TAMIL_NADU_LOCATIONS.map(loc => (
                  <option key={loc.id} value={loc.name}>{loc.name}</option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Starting Price (₹)</label>
              <input
                type="number"
                required
                value={formData.startingPrice}
                onChange={(e) => setFormData({ ...formData, startingPrice: Number(e.target.value) })}
                className="w-full px-3 py-2 text-xs bg-slate-50 border rounded-xl"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Capacity</label>
              <input
                type="number"
                value={formData.capacity}
                onChange={(e) => setFormData({ ...formData, capacity: Number(e.target.value) })}
                className="w-full px-3 py-2 text-xs bg-slate-50 border rounded-xl"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Tagline</label>
            <input
              type="text"
              required
              value={formData.tagline}
              onChange={(e) => setFormData({ ...formData, tagline: e.target.value })}
              className="w-full px-3 py-2 text-xs bg-slate-50 border rounded-xl"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Description</label>
            <textarea
              rows={3}
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              className="w-full px-3 py-2 text-xs bg-slate-50 border rounded-xl"
            />
          </div>

          <div className="pt-2 flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setAddModalOpen(false)}
              className="px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100 rounded-xl"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-5 py-2 bg-plum-900 text-white text-xs font-bold rounded-xl hover:bg-plum-950"
            >
              Create Vendor
            </button>
          </div>
        </form>
      </Modal>

      {/* EDIT VENDOR MODAL */}
      <Modal
        isOpen={!!editingVendor}
        onClose={() => setEditingVendor(null)}
        title="Edit Demo Vendor"
        subtitle={editingVendor?.name}
        maxWidth="lg"
      >
        <form onSubmit={handleSaveEdit} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Vendor Name</label>
            <input
              type="text"
              required
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              className="w-full px-3 py-2 text-xs bg-slate-50 border rounded-xl"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Starting Price (₹)</label>
              <input
                type="number"
                required
                value={formData.startingPrice}
                onChange={(e) => setFormData({ ...formData, startingPrice: Number(e.target.value) })}
                className="w-full px-3 py-2 text-xs bg-slate-50 border rounded-xl"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Capacity</label>
              <input
                type="number"
                value={formData.capacity}
                onChange={(e) => setFormData({ ...formData, capacity: Number(e.target.value) })}
                className="w-full px-3 py-2 text-xs bg-slate-50 border rounded-xl"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Tagline</label>
            <input
              type="text"
              required
              value={formData.tagline}
              onChange={(e) => setFormData({ ...formData, tagline: e.target.value })}
              className="w-full px-3 py-2 text-xs bg-slate-50 border rounded-xl"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Description</label>
            <textarea
              rows={3}
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              className="w-full px-3 py-2 text-xs bg-slate-50 border rounded-xl"
            />
          </div>

          <div className="pt-2 flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setEditingVendor(null)}
              className="px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100 rounded-xl"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-5 py-2 bg-plum-900 text-white text-xs font-bold rounded-xl hover:bg-plum-950"
            >
              Update Vendor
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
