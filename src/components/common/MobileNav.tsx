import React from 'react';
import { NavLink } from 'react-router-dom';
import { Home, Compass, CalendarCheck, User } from 'lucide-react';
import { useBookings } from '../../context/BookingContext';

export const MobileNav: React.FC = () => {
  const { customerBookings } = useBookings();
  const pendingCount = customerBookings.filter(b => b.status === 'pending').length;

  const navItems = [
    { to: '/', label: 'Home', icon: Home },
    { to: '/explore', label: 'Explore', icon: Compass },
    { to: '/bookings', label: 'Bookings', icon: CalendarCheck, badge: pendingCount },
    { to: '/profile', label: 'Profile', icon: User },
  ];

  return (
    <nav 
      aria-label="Mobile Bottom Navigation" 
      className="lg:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-lg border-t border-plum-100/80 shadow-[0_-4px_16px_rgba(59,7,100,0.06)] px-2 py-1 safe-area-pb"
    >
      <div className="max-w-md mx-auto grid grid-cols-4 gap-1">
        {navItems.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) =>
                `flex flex-col items-center justify-center py-2 px-1 rounded-2xl transition-all relative ${
                  isActive
                    ? 'text-plum-900 font-bold bg-plum-50/80'
                    : 'text-slate-500 hover:text-plum-800 font-medium'
                }`
              }
            >
              <div className="relative">
                <Icon className="w-5 h-5 mb-1 stroke-[1.9]" />
                {item.badge != null && item.badge > 0 && (
                  <span className="absolute -top-1.5 -right-2.5 w-4 h-4 rounded-full bg-plum-600 text-white text-[9px] font-bold flex items-center justify-center ring-2 ring-white">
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
