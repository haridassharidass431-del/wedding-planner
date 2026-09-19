import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { BrandLogo } from './BrandLogo';
import { useAuth } from '../../context/AuthContext';
import { useBookings } from '../../context/BookingContext';
import { AuthModal } from '../auth/AuthModal';
import { UserRole } from '../../types/auth';
import { 
  Building2, 
  PartyPopper, 
  Compass, 
  CalendarCheck, 
  User, 
  Store, 
  ShieldCheck, 
  LogOut, 
  Menu, 
  X,
  ChevronDown
} from 'lucide-react';

export const Navbar: React.FC = () => {
  const { user, role, switchRole, logout } = useAuth();
  const { customerBookings } = useBookings();
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [roleDropdownOpen, setRoleDropdownOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();

  const isActive = (path: string) => {
    if (path === '/') return location.pathname === '/';
    return location.pathname.startsWith(path);
  };

  const pendingCount = customerBookings.filter(b => b.status === 'pending').length;

  const handleSwitchRole = (newRole: UserRole) => {
    switchRole(newRole);
    setRoleDropdownOpen(false);
    if (newRole === 'vendor') navigate('/vendor');
    else if (newRole === 'admin') navigate('/admin');
    else navigate('/profile');
  };

  return (
    <>
      <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-plum-100 shadow-sm transition-all">
        {/* Top Announcement / Role Testing Bar */}
        <div className="bg-gradient-to-r from-plum-950 via-plum-900 to-plum-950 text-white text-xs py-1.5 px-4 sm:px-8 flex items-center justify-between">
          <div className="flex items-center gap-2 overflow-hidden">
            <span className="w-2 h-2 rounded-full bg-gold-400 animate-pulse flex-shrink-0" />
            <span className="text-plum-200 truncate">
              <strong className="text-gold-300">HAVENTRA MVP:</strong> Tamil Nadu Wedding Hall & Party Hall Discovery Engine
            </span>
          </div>

          {/* Quick Role Persona Switcher Pill */}
          <div className="flex items-center gap-1 sm:gap-2 flex-shrink-0">
            <span className="text-[11px] text-plum-300 hidden md:inline">Test Role:</span>
            <div className="inline-flex rounded-full bg-white/10 p-0.5 border border-white/15 text-[11px]">
              <button
                onClick={() => handleSwitchRole('customer')}
                className={`px-2.5 py-0.5 rounded-full transition-all font-medium ${
                  role === 'customer' 
                    ? 'bg-white text-plum-950 font-bold shadow-sm' 
                    : 'text-plum-200 hover:text-white'
                }`}
              >
                Customer
              </button>
              <button
                onClick={() => handleSwitchRole('vendor')}
                className={`px-2.5 py-0.5 rounded-full transition-all font-medium ${
                  role === 'vendor' 
                    ? 'bg-gold-400 text-plum-950 font-bold shadow-sm' 
                    : 'text-plum-200 hover:text-white'
                }`}
              >
                Vendor
              </button>
              <button
                onClick={() => handleSwitchRole('admin')}
                className={`px-2.5 py-0.5 rounded-full transition-all font-medium ${
                  role === 'admin' 
                    ? 'bg-emerald-400 text-plum-950 font-bold shadow-sm' 
                    : 'text-plum-200 hover:text-white'
                }`}
              >
                Admin
              </button>
            </div>
          </div>
        </div>

        {/* Main Navbar */}
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-20">
            {/* Logo */}
            <div className="flex items-center gap-8">
              <BrandLogo size="md" showTagline={false} />

              {/* Desktop Nav Links */}
              <nav className="hidden lg:flex items-center gap-1">
                <Link
                  to="/"
                  className={`px-3.5 py-2 rounded-xl text-sm font-semibold transition-colors ${
                    isActive('/') && location.pathname === '/'
                      ? 'text-plum-900 bg-plum-50'
                      : 'text-slate-600 hover:text-plum-900 hover:bg-slate-50'
                  }`}
                >
                  Home
                </Link>

                <Link
                  to="/wedding-halls"
                  className={`flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-sm font-semibold transition-colors ${
                    isActive('/wedding-halls')
                      ? 'text-plum-900 bg-plum-50'
                      : 'text-slate-600 hover:text-plum-900 hover:bg-slate-50'
                  }`}
                >
                  <Building2 className="w-4 h-4 text-plum-600" />
                  <span>Wedding Halls</span>
                </Link>

                <Link
                  to="/party-halls"
                  className={`flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-sm font-semibold transition-colors ${
                    isActive('/party-halls')
                      ? 'text-plum-900 bg-plum-50'
                      : 'text-slate-600 hover:text-plum-900 hover:bg-slate-50'
                  }`}
                >
                  <PartyPopper className="w-4 h-4 text-gold-600" />
                  <span>Party Halls</span>
                </Link>

                <Link
                  to="/explore"
                  className={`flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-sm font-semibold transition-colors ${
                    isActive('/explore')
                      ? 'text-plum-900 bg-plum-50'
                      : 'text-slate-600 hover:text-plum-900 hover:bg-slate-50'
                  }`}
                >
                  <Compass className="w-4 h-4 text-slate-500" />
                  <span>Categories</span>
                </Link>

                <Link
                  to="/bookings"
                  className={`flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-sm font-semibold transition-colors relative ${
                    isActive('/bookings')
                      ? 'text-plum-900 bg-plum-50'
                      : 'text-slate-600 hover:text-plum-900 hover:bg-slate-50'
                  }`}
                >
                  <CalendarCheck className="w-4 h-4 text-slate-500" />
                  <span>Bookings</span>
                  {pendingCount > 0 && (
                    <span className="w-5 h-5 flex items-center justify-center text-[10px] font-bold text-white bg-plum-600 rounded-full">
                      {pendingCount}
                    </span>
                  )}
                </Link>

                {role === 'vendor' && (
                  <Link
                    to="/vendor"
                    className={`flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-sm font-semibold transition-colors text-gold-800 bg-gold-50 border border-gold-200`}
                  >
                    <Store className="w-4 h-4 text-gold-600" />
                    <span>Vendor Dashboard</span>
                  </Link>
                )}

                {role === 'admin' && (
                  <Link
                    to="/admin"
                    className={`flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-sm font-semibold transition-colors text-emerald-800 bg-emerald-50 border border-emerald-200`}
                  >
                    <ShieldCheck className="w-4 h-4 text-emerald-600" />
                    <span>Admin Portal</span>
                  </Link>
                )}
              </nav>
            </div>

            {/* Right Header Actions */}
            <div className="hidden lg:flex items-center gap-3">
              {/* Role Dropdown / Profile Menu */}
              <div className="relative">
                <button
                  onClick={() => setRoleDropdownOpen(!roleDropdownOpen)}
                  className="flex items-center gap-2.5 p-1.5 pl-3 pr-2.5 rounded-full border border-slate-200 hover:border-plum-300 hover:bg-plum-50/50 transition-all text-left"
                >
                  <div className="text-right">
                    <p className="text-xs font-bold text-slate-900 leading-tight truncate max-w-[130px]">
                      {user.name}
                    </p>
                    <span className="text-[10px] font-semibold uppercase tracking-wider text-plum-700 capitalize">
                      {role}
                    </span>
                  </div>
                  <div className="w-8 h-8 rounded-full overflow-hidden border border-plum-200 bg-plum-100 flex-shrink-0">
                    <img
                      src={user.avatarUrl || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=100&q=80'}
                      alt={user.name}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
                </button>

                {roleDropdownOpen && (
                  <div className="absolute right-0 mt-2 w-56 bg-white rounded-2xl shadow-xl border border-plum-100 py-2 z-50 animate-in fade-in slide-in-from-top-2">
                    <div className="px-4 py-2 border-b border-slate-100">
                      <p className="text-xs text-slate-400">Signed in as</p>
                      <p className="text-sm font-bold text-slate-800 truncate">{user.email}</p>
                    </div>

                    <div className="py-1">
                      <Link
                        to="/profile"
                        onClick={() => setRoleDropdownOpen(false)}
                        className="flex items-center gap-2 px-4 py-2 text-sm text-slate-700 hover:bg-plum-50 hover:text-plum-900"
                      >
                        <User className="w-4 h-4 text-slate-400" />
                        <span>Customer Profile</span>
                      </Link>

                      <Link
                        to="/vendor"
                        onClick={() => setRoleDropdownOpen(false)}
                        className="flex items-center gap-2 px-4 py-2 text-sm text-slate-700 hover:bg-plum-50 hover:text-plum-900"
                      >
                        <Store className="w-4 h-4 text-slate-400" />
                        <span>Vendor Dashboard</span>
                      </Link>

                      <Link
                        to="/admin"
                        onClick={() => setRoleDropdownOpen(false)}
                        className="flex items-center gap-2 px-4 py-2 text-sm text-slate-700 hover:bg-plum-50 hover:text-plum-900"
                      >
                        <ShieldCheck className="w-4 h-4 text-slate-400" />
                        <span>Admin Dashboard</span>
                      </Link>
                    </div>

                    <div className="border-t border-slate-100 pt-1">
                      <button
                        onClick={() => {
                          setRoleDropdownOpen(false);
                          setAuthModalOpen(true);
                        }}
                        className="w-full text-left flex items-center gap-2 px-4 py-2 text-sm text-plum-700 hover:bg-plum-50 font-medium"
                      >
                        <User className="w-4 h-4 text-plum-600" />
                        <span>Switch Persona / Login</span>
                      </button>

                      <button
                        onClick={() => {
                          logout();
                          setRoleDropdownOpen(false);
                        }}
                        className="w-full text-left flex items-center gap-2 px-4 py-2 text-sm text-rose-600 hover:bg-rose-50 font-medium"
                      >
                        <LogOut className="w-4 h-4" />
                        <span>Sign Out</span>
                      </button>
                    </div>
                  </div>
                )}
              </div>

              {/* Login / Switch Button */}
              <button
                onClick={() => setAuthModalOpen(true)}
                className="px-4 py-2 rounded-xl text-sm font-semibold bg-plum-900 hover:bg-plum-950 text-white shadow-sm hover:shadow-md transition-all active:scale-95"
              >
                Sign In
              </button>
            </div>

            {/* Mobile Menu Trigger */}
            <div className="flex lg:hidden items-center gap-2">
              <button
                onClick={() => setAuthModalOpen(true)}
                className="text-xs font-semibold px-3 py-1.5 bg-plum-100 text-plum-900 rounded-lg"
              >
                {role.toUpperCase()}
              </button>
              <button
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                className="p-2 text-slate-700 hover:text-plum-900 hover:bg-plum-50 rounded-xl"
                aria-label="Toggle menu"
              >
                {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
              </button>
            </div>
          </div>
        </div>

        {/* Mobile Dropdown Menu (Secondary navigation) */}
        {mobileMenuOpen && (
          <div className="lg:hidden border-t border-slate-100 bg-white px-4 pt-3 pb-6 space-y-3">
            <div className="grid grid-cols-2 gap-2">
              <Link
                to="/wedding-halls"
                onClick={() => setMobileMenuOpen(false)}
                className="flex items-center gap-2 p-3 rounded-xl bg-plum-50/70 border border-plum-100 text-plum-950 font-bold text-sm"
              >
                <Building2 className="w-4 h-4 text-plum-700" />
                <span>Wedding Halls</span>
              </Link>
              <Link
                to="/party-halls"
                onClick={() => setMobileMenuOpen(false)}
                className="flex items-center gap-2 p-3 rounded-xl bg-gold-50/70 border border-gold-200 text-amber-950 font-bold text-sm"
              >
                <PartyPopper className="w-4 h-4 text-gold-600" />
                <span>Party Halls</span>
              </Link>
            </div>

            <div className="space-y-1 pt-2">
              <Link
                to="/explore"
                onClick={() => setMobileMenuOpen(false)}
                className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-slate-700 hover:bg-slate-50 font-semibold text-sm"
              >
                <Compass className="w-5 h-5 text-slate-400" />
                <span>All Categories (Catering, Photo, Decor)</span>
              </Link>

              <Link
                to="/bookings"
                onClick={() => setMobileMenuOpen(false)}
                className="flex items-center justify-between px-3 py-2.5 rounded-xl text-slate-700 hover:bg-slate-50 font-semibold text-sm"
              >
                <div className="flex items-center gap-3">
                  <CalendarCheck className="w-5 h-5 text-slate-400" />
                  <span>My Bookings & Enquiries</span>
                </div>
                {pendingCount > 0 && (
                  <span className="px-2 py-0.5 bg-plum-600 text-white rounded-full text-xs font-bold">
                    {pendingCount}
                  </span>
                )}
              </Link>

              <Link
                to="/vendor"
                onClick={() => setMobileMenuOpen(false)}
                className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-slate-700 hover:bg-slate-50 font-semibold text-sm"
              >
                <Store className="w-5 h-5 text-gold-600" />
                <span>Vendor Dashboard</span>
              </Link>

              <Link
                to="/admin"
                onClick={() => setMobileMenuOpen(false)}
                className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-slate-700 hover:bg-slate-50 font-semibold text-sm"
              >
                <ShieldCheck className="w-5 h-5 text-emerald-600" />
                <span>Admin Dashboard</span>
              </Link>
            </div>

            <div className="pt-3 border-t border-slate-100 flex items-center justify-between">
              <button
                onClick={() => {
                  setMobileMenuOpen(false);
                  setAuthModalOpen(true);
                }}
                className="w-full py-2.5 px-4 bg-plum-900 text-white font-semibold rounded-xl text-sm text-center shadow"
              >
                Switch Role / Sign In
              </button>
            </div>
          </div>
        )}
      </header>

      {/* Account / Role Modal */}
      <AuthModal
        isOpen={authModalOpen}
        onClose={() => setAuthModalOpen(false)}
        defaultRole={role}
      />
    </>
  );
};
