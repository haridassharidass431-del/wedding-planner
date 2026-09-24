import React from 'react';
import { NavLink } from 'react-router-dom';
import { Home, Compass, CalendarCheck, User, Store, ShieldCheck } from 'lucide-react';
import { useBookings } from '../../context/BookingContext';
import { useAuth } from '../../context/AuthContext';
import { useLanguage } from '../../context/LanguageContext';

export const MobileNav: React.FC = () => {
  const { role } = useAuth();
  const { customerBookings, bookings } = useBookings();
  const { t } = useLanguage();
  
  const pendingCustomerCount = customerBookings.filter(b => b.status === 'pending').length;
  const pendingVendorCount = bookings.filter(b => b.status === 'pending').length;

  const getNavItems = () => {
    if (role === 'vendor') {
      return [
        { to: '/', label: t('home'), icon: Home },
        { to: '/wedding-halls', label: t('weddingHalls'), icon: Compass },
        { to: '/vendor', label: t('vendorAccount'), icon: Store, badge: pendingVendorCount },
        { to: '/explore', label: t('services'), icon: Compass },
      ];
    }

    if (role === 'admin') {
      return [
        { to: '/', label: t('home'), icon: Home },
        { to: '/explore', label: t('explore'), icon: Compass },
        { to: '/admin', label: t('adminPortal'), icon: ShieldCheck },
        { to: '/wedding-halls', label: t('weddingHalls'), icon: Store },
      ];
    }

    // Default Customer
    return [
      { to: '/', label: t('home'), icon: Home },
      { to: '/wedding-halls', label: t('weddingHalls'), icon: Store },
      { to: '/bookings', label: t('myBookings'), icon: CalendarCheck, badge: pendingCustomerCount },
      { to: '/profile', label: t('profile'), icon: User },
    ];
  };

  const navItems = getNavItems();

  return (
    <nav 
      aria-label="Mobile Bottom Navigation" 
      className="lg:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-lg border-t border-plum-100 shadow-[0_-4px_20px_rgba(59,7,100,0.08)] px-2 py-1.5"
    >
      <div className="max-w-md mx-auto grid grid-cols-4 gap-1">
        {navItems.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) =>
                `flex flex-col items-center justify-center py-2 px-1 rounded-2xl transition-all relative select-none touch-manipulation ${
                  isActive
                    ? 'text-plum-950 font-extrabold bg-plum-50'
                    : 'text-slate-500 hover:text-plum-900 font-medium'
                }`
              }
            >
              <div className="relative">
                <Icon className="w-5 h-5 mb-1 stroke-[2.1]" />
                {item.badge != null && item.badge > 0 && (
                  <span className="absolute -top-1.5 -right-2.5 min-w-[16px] h-4 px-1 rounded-full bg-plum-600 text-white text-[9px] font-extrabold flex items-center justify-center ring-2 ring-white">
                    {item.badge}
                  </span>
                )}
              </div>
              <span className="text-[10px] tracking-tight">{item.label}</span>
            </NavLink>
          );
        })}
      </div>
    </nav>
  );
};
