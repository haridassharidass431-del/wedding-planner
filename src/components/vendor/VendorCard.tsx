import React from 'react';
import { Link } from 'react-router-dom';
import { Vendor } from '../../types/vendor';
import { DemoNoticeBadge } from '../common/DemoNoticeBadge';
import { useFavorites } from '../../context/FavoritesContext';
import { availabilityService } from '../../services/availabilityService';
import { formatINR } from '../../utils/currency';
import { 
  MapPin, 
  Users, 
  Sparkles, 
  Heart, 
  Calendar, 
  ArrowRight,
  ShieldCheck,
  CheckCircle2,
  XCircle,
  AlertCircle
} from 'lucide-react';

interface VendorCardProps {
  vendor: Vendor;
  targetDate?: string; // Optional date to show specific availability pill
}

export const VendorCard: React.FC<VendorCardProps> = ({ vendor, targetDate }) => {
  const { isSaved, toggleFavorite } = useFavorites();
  const saved = isSaved(vendor.id);

  // Status for selected date if provided
  const dateStatus = targetDate ? availabilityService.getStatus(vendor.id, targetDate) : null;

  return (
    <div className="group bg-white rounded-3xl border border-plum-100/90 shadow-card hover:shadow-hover hover:border-plum-200 transition-all duration-300 flex flex-col overflow-hidden relative">
      {/* Image Container */}
      <div className="relative aspect-[16/10] overflow-hidden bg-slate-100">
        <img
          src={vendor.primaryImage}
          alt={vendor.name}
          loading="lazy"
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
        />

        {/* Top Badges */}
        <div className="absolute top-3 left-3 right-3 flex items-center justify-between gap-2 pointer-events-none">
          {/* Demo Notice Badge */}
          <div className="pointer-events-auto">
            <DemoNoticeBadge size="sm" variant="pill" />
          </div>

          {/* Save / Favorite Heart Button */}
          <button
            type="button"
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              toggleFavorite(vendor.id);
            }}
            aria-label={saved ? 'Remove from saved' : 'Save vendor'}
            className={`p-2 rounded-full pointer-events-auto backdrop-blur-md transition-all ${
              saved
                ? 'bg-rose-500 text-white shadow-md'
                : 'bg-white/80 hover:bg-white text-slate-700 shadow-sm'
            }`}
          >
            <Heart className={`w-4 h-4 ${saved ? 'fill-current' : ''}`} />
          </button>
        </div>

        {/* Specific Date Status Pill (if date selected in search) */}
        {targetDate && dateStatus && (
          <div className="absolute bottom-3 left-3">
            <span
              className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold shadow-md backdrop-blur-md ${
                dateStatus === 'available'
                  ? 'bg-emerald-600/90 text-white'
                  : dateStatus === 'booked'
                  ? 'bg-rose-600/90 text-white'
                  : 'bg-amber-600/90 text-white'
              }`}
            >
              {dateStatus === 'available' && <CheckCircle2 className="w-3.5 h-3.5" />}
              {dateStatus === 'booked' && <XCircle className="w-3.5 h-3.5" />}
              {dateStatus === 'blocked' && <AlertCircle className="w-3.5 h-3.5" />}
              <span className="capitalize">{dateStatus} on {targetDate}</span>
            </span>
          </div>
        )}

        {/* Tier badge bottom right */}
        {!targetDate && (
          <div className="absolute bottom-3 right-3">
            <span className="px-2.5 py-1 rounded-full text-[11px] font-bold uppercase tracking-wider bg-plum-950/80 text-gold-300 backdrop-blur-sm border border-plum-800">
              {vendor.priceTier}
            </span>
          </div>
        )}
      </div>

      {/* Content Area */}
      <div className="p-5 flex-1 flex flex-col justify-between">
        <div>
          {/* Location & Category Pill */}
          <div className="flex items-center justify-between text-xs text-slate-500 mb-2">
            <span className="flex items-center gap-1 font-semibold text-plum-900">
              <MapPin className="w-3.5 h-3.5 text-plum-600 flex-shrink-0" />
              <span>{vendor.location}</span>
            </span>

            <span className="px-2 py-0.5 rounded-md bg-slate-100 text-slate-600 font-medium text-[11px]">
              {vendor.categoryLabel}
            </span>
          </div>

          {/* Vendor Name */}
          <Link to={`/vendor/${vendor.id}`}>
            <h3 className="font-display font-bold text-lg text-slate-900 group-hover:text-plum-900 transition-colors line-clamp-1 mb-1">
              {vendor.name}
            </h3>
          </Link>

          {/* Tagline */}
          <p className="text-xs text-slate-500 line-clamp-2 leading-relaxed mb-3">
            {vendor.tagline}
          </p>

          {/* Capacity and Hall Type */}
          <div className="flex flex-wrap items-center gap-3 text-xs text-slate-600 py-2 border-y border-slate-100 mb-3">
            {vendor.capacity != null && (
              <div className="flex items-center gap-1.5">
                <Users className="w-3.5 h-3.5 text-plum-600" />
                <span>Capacity: <strong>{vendor.capacity}</strong></span>
              </div>
            )}

            {vendor.isAC && (
              <span className="px-2 py-0.5 bg-sky-50 text-sky-800 font-semibold rounded text-[10px]">
                Central AC
              </span>
            )}

            {vendor.hasParking && (
              <span className="px-2 py-0.5 bg-emerald-50 text-emerald-800 font-semibold rounded text-[10px]">
                Parking
              </span>
            )}
          </div>
        </div>

        {/* Pricing & CTA Button */}
        <div className="pt-2 flex items-end justify-between gap-2">
          <div>
            <span className="text-[11px] text-slate-400 block leading-tight">Starting from</span>
            <div className="flex items-baseline gap-1">
              <span className="text-lg font-bold text-plum-950 font-display">
                {formatINR(vendor.startingPrice)}
              </span>
              <span className="text-[11px] text-slate-500 font-medium">/{vendor.priceUnit}</span>
            </div>
          </div>

          <Link
            to={`/vendor/${vendor.id}${targetDate ? `?date=${targetDate}` : ''}`}
            className="inline-flex items-center gap-1.5 px-4 py-2 bg-plum-50 hover:bg-plum-900 text-plum-900 hover:text-white font-bold text-xs rounded-xl transition-all duration-200"
          >
            <span>View Details</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      </div>
    </div>
  );
};
