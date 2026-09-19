import React, { useState, useEffect } from 'react';
import { availabilityService } from '../../services/availabilityService';
import { AvailabilityStatus } from '../../types/availability';
import { 
  MONTH_NAMES, 
  DAY_NAMES, 
  getDaysInMonth, 
  getFirstDayOfMonth,
  formatDisplayDate
} from '../../utils/date';
import { 
  ChevronLeft, 
  ChevronRight, 
  Calendar as CalendarIcon, 
  CheckCircle2, 
  XCircle, 
  AlertCircle,
  Sparkles
} from 'lucide-react';

interface AvailabilityCalendarProps {
  vendorId: string;
  selectedDate?: string;
  onSelectDate?: (dateStr: string) => void;
  isEditable?: boolean; // If true (e.g., in Vendor Dashboard), clicking allows toggling status
  className?: string;
}

export const AvailabilityCalendar: React.FC<AvailabilityCalendarProps> = ({
  vendorId,
  selectedDate,
  onSelectDate,
  isEditable = false,
  className = '',
}) => {
  // Default to December 2026 for wedding season & test query context
  const [currentYear, setCurrentYear] = useState(2026);
  const [currentMonth, setCurrentMonth] = useState(11); // 11 = December (0-indexed)
  const [availabilityMap, setAvailabilityMap] = useState<Record<string, AvailabilityStatus>>({});
  const [activeDateModal, setActiveDateModal] = useState<string | null>(null);

  // Sync availability data
  const loadData = () => {
    const map = availabilityService.getMonthMap(vendorId, currentYear, currentMonth);
    setAvailabilityMap(map);
  };

  useEffect(() => {
    loadData();
    const unsubscribe = availabilityService.subscribe(() => {
      loadData();
    });
    return unsubscribe;
  }, [vendorId, currentYear, currentMonth]);

  const daysInMonth = getDaysInMonth(currentYear, currentMonth);
  const firstDay = getFirstDayOfMonth(currentYear, currentMonth);

  const handlePrevMonth = () => {
    if (currentMonth === 0) {
      setCurrentMonth(11);
      setCurrentYear(currentYear - 1);
    } else {
      setCurrentMonth(currentMonth - 1);
    }
  };

  const handleNextMonth = () => {
    if (currentMonth === 11) {
      setCurrentMonth(0);
      setCurrentYear(currentYear + 1);
    } else {
      setCurrentMonth(currentMonth + 1);
    }
  };

  const handleJumpToDec2026 = () => {
    setCurrentYear(2026);
    setCurrentMonth(11);
  };

  const handleDateClick = (day: number) => {
    const monthStr = String(currentMonth + 1).padStart(2, '0');
    const dayStr = String(day).padStart(2, '0');
    const dateKey = `${currentYear}-${monthStr}-${dayStr}`;

    if (onSelectDate) {
      onSelectDate(dateKey);
    }

    if (isEditable) {
      // Cycle status: available -> booked -> blocked -> available
      const currentStatus = availabilityMap[dateKey] || 'available';
      let nextStatus: AvailabilityStatus = 'available';
      if (currentStatus === 'available') nextStatus = 'booked';
      else if (currentStatus === 'booked') nextStatus = 'blocked';
      else nextStatus = 'available';

      availabilityService.setStatus(vendorId, dateKey, nextStatus);
    }
  };

  const handleSetSpecificStatus = (dateKey: string, status: AvailabilityStatus) => {
    availabilityService.setStatus(vendorId, dateKey, status);
    setActiveDateModal(null);
  };

  return (
    <div className={`bg-white rounded-3xl border border-plum-100 p-5 shadow-sm ${className}`}>
      {/* Calendar Header */}
      <div className="flex items-center justify-between mb-4 pb-3 border-b border-slate-100">
        <div className="flex items-center gap-2">
          <div className="p-2 rounded-xl bg-plum-100 text-plum-900">
            <CalendarIcon className="w-4 h-4" />
          </div>
          <div>
            <h4 className="font-display font-bold text-base text-slate-900">
              {MONTH_NAMES[currentMonth]} {currentYear}
            </h4>
            <span className="text-[11px] text-slate-400">
              {isEditable ? 'Click any date to update status' : 'Select a date to check availability'}
            </span>
          </div>
        </div>

        <div className="flex items-center gap-1.5">
          {/* Quick jump for testing 15 Dec 2026 */}
          {(currentMonth !== 11 || currentYear !== 2026) && (
            <button
              type="button"
              onClick={handleJumpToDec2026}
              className="text-[11px] font-semibold text-plum-700 hover:text-plum-900 px-2.5 py-1 bg-plum-50 rounded-lg border border-plum-200"
            >
              Dec 2026
            </button>
          )}

          <button
            type="button"
            onClick={handlePrevMonth}
            className="p-1.5 rounded-lg border border-slate-200 hover:bg-slate-100 text-slate-600"
            aria-label="Previous month"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={handleNextMonth}
            className="p-1.5 rounded-lg border border-slate-200 hover:bg-slate-100 text-slate-600"
            aria-label="Next month"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Weekday Headers */}
      <div className="grid grid-cols-7 gap-1 text-center mb-1">
        {DAY_NAMES.map((day) => (
          <div key={day} className="text-[11px] font-bold text-slate-400 py-1 uppercase">
            {day}
          </div>
        ))}
      </div>

      {/* Calendar Grid */}
      <div className="grid grid-cols-7 gap-1 text-center">
        {/* Empty cells before month start */}
        {Array.from({ length: firstDay }).map((_, i) => (
          <div key={`empty-${i}`} className="h-10 rounded-xl" />
        ))}

        {/* Days of current month */}
        {Array.from({ length: daysInMonth }).map((_, i) => {
          const day = i + 1;
          const monthStr = String(currentMonth + 1).padStart(2, '0');
          const dayStr = String(day).padStart(2, '0');
          const dateKey = `${currentYear}-${monthStr}-${dayStr}`;
          const status = availabilityMap[dateKey] || 'available';
          const isChosen = selectedDate === dateKey;

          // Status colors
          let statusStyle = 'bg-emerald-50 text-emerald-900 border-emerald-200/80 hover:bg-emerald-100';
          let indicatorColor = 'bg-emerald-500';

          if (status === 'booked') {
            statusStyle = 'bg-rose-50 text-rose-900 border-rose-200/80 hover:bg-rose-100';
            indicatorColor = 'bg-rose-500';
          } else if (status === 'blocked') {
            statusStyle = 'bg-slate-100 text-slate-600 border-slate-200 hover:bg-slate-200';
            indicatorColor = 'bg-slate-400';
          }

          if (isChosen) {
            statusStyle = 'ring-2 ring-plum-800 font-extrabold shadow-md ' + statusStyle;
          }

          return (
            <button
              key={day}
              type="button"
              onClick={() => handleDateClick(day)}
              className={`h-10 rounded-xl border flex flex-col items-center justify-center transition-all relative ${statusStyle}`}
              title={`${dateKey}: ${status.toUpperCase()}${isEditable ? ' (Click to toggle status)' : ''}`}
            >
              <span className="text-xs font-semibold leading-none">{day}</span>
              <span className={`w-1.5 h-1.5 rounded-full mt-1 ${indicatorColor}`} />
            </button>
          );
        })}
      </div>

      {/* Status Legend */}
      <div className="mt-5 pt-3 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2 text-xs">
        <div className="flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" />
          <span className="text-slate-600 font-medium">Available</span>
        </div>
        <div className="flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded-full bg-rose-500" />
          <span className="text-slate-600 font-medium">Booked</span>
        </div>
        <div className="flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded-full bg-slate-400" />
          <span className="text-slate-600 font-medium">Blocked</span>
        </div>

        {isEditable && (
          <span className="text-[11px] font-bold text-plum-700 bg-plum-50 px-2 py-0.5 rounded-md">
            Vendor Mode Active
          </span>
        )}
      </div>

      {/* Selected Date Summary pill */}
      {selectedDate && (
        <div className="mt-3 p-2.5 rounded-xl bg-plum-50/70 border border-plum-100 text-xs flex items-center justify-between">
          <span className="text-slate-600">
            Selected: <strong className="text-plum-950">{formatDisplayDate(selectedDate)}</strong>
          </span>
          <span className={`px-2 py-0.5 rounded-full font-bold uppercase text-[10px] ${
            (availabilityMap[selectedDate] || 'available') === 'available'
              ? 'bg-emerald-100 text-emerald-800'
              : (availabilityMap[selectedDate] || 'available') === 'booked'
              ? 'bg-rose-100 text-rose-800'
              : 'bg-slate-200 text-slate-800'
          }`}>
            {availabilityMap[selectedDate] || 'available'}
          </span>
        </div>
      )}
    </div>
  );
};
