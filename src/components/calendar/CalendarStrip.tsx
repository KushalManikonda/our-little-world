import React from 'react';
import { ChevronLeft, ChevronRight, Calendar as CalendarIcon } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useApp } from '@/contexts/AppContext';

interface CalendarStripProps {
  selectedDate: Date;
  onSelectDate: (date: Date) => void;
  activeView?: 'day' | 'week' | 'month' | 'year';
  onChangeView?: (view: 'day' | 'week' | 'month' | 'year') => void;
  compact?: boolean;
}

export const CalendarStrip: React.FC<CalendarStripProps> = ({
  selectedDate,
  onSelectDate,
  activeView,
  onChangeView,
  compact = false,
}) => {
  const { events } = useApp();

  // Build 7-day window centered around selectedDate
  const days = Array.from({ length: 7 }, (_, i) => {
    const d = new Date(selectedDate);
    d.setDate(selectedDate.getDate() + (i - 3));
    return d;
  });

  const shiftWindow = (deltaDays: number) => {
    const d = new Date(selectedDate);
    d.setDate(selectedDate.getDate() + deltaDays);
    onSelectDate(d);
  };

  const isSameDay = (a: Date, b: Date) =>
    a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate();

  const monthYearLabel = selectedDate.toLocaleDateString('en-US', {
    month: 'long',
    year: 'numeric',
  });

  return (
    <div className="bg-white/90 border border-[#F0E6DA] rounded-3xl p-4 shadow-sm space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-2xl bg-babyblue-100 text-plum-700 flex items-center justify-center">
            <CalendarIcon className="w-4 h-4" />
          </div>
          <div>
            <span className="font-serif font-bold text-sm text-charcoal">{monthYearLabel}</span>
            {!compact && (
              <p className="text-[11px] text-stone-500">Tap a day to preview plans</p>
            )}
          </div>
        </div>

        <div className="flex items-center gap-1.5">
          {onChangeView && (
            <div className="hidden sm:flex items-center bg-[#FFF5EE] p-0.5 rounded-xl border border-[#F3E4D7] mr-1">
              {(['day', 'week', 'month', 'year'] as const).map((v) => (
                <button
                  key={v}
                  type="button"
                  onClick={() => onChangeView(v)}
                  className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold capitalize transition-all ${
                    activeView === v
                      ? 'bg-plum-700 text-white shadow-2xs'
                      : 'text-stone-600 hover:text-plum-700'
                  }`}
                >
                  {v}
                </button>
              ))}
            </div>
          )}

          <button
            type="button"
            onClick={() => shiftWindow(-7)}
            className="p-1.5 rounded-xl border border-[#EFE4D8] bg-[#FFF9F0] hover:bg-peach-100/60 text-stone-600 transition-colors"
            aria-label="Previous week"
          >
            <ChevronLeft className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={() => shiftWindow(7)}
            className="p-1.5 rounded-xl border border-[#EFE4D8] bg-[#FFF9F0] hover:bg-peach-100/60 text-stone-600 transition-colors"
            aria-label="Next week"
          >
            <ChevronRight className="w-3.5 h-3.5" />
          </button>
          {compact && (
            <Link
              to="/calendar"
              className="ml-1 text-[11px] font-semibold text-plum-700 hover:underline px-2"
            >
              Full →
            </Link>
          )}
        </div>
      </div>

      {/* 7 Rounded Date Buttons */}
      <div className="grid grid-cols-7 gap-1.5">
        {days.map((day) => {
          const selected = isSameDay(day, selectedDate);
          const iso = `${day.getFullYear()}-${String(day.getMonth() + 1).padStart(2, '0')}-${String(
            day.getDate()
          ).padStart(2, '0')}`;
          const hasEvent = events.some((e) => e.startTime.startsWith(iso));

          return (
            <button
              key={iso}
              type="button"
              onClick={() => onSelectDate(day)}
              className={`flex flex-col items-center justify-center py-2 px-1 rounded-2xl transition-all border ${
                selected
                  ? 'bg-plum-700 border-plum-700 text-white shadow-md scale-[1.03]'
                  : 'bg-[#FFF9F0] border-[#F2E8DC] text-charcoal hover:bg-peach-100/50'
              }`}
            >
              <span className={`text-[10px] font-medium ${selected ? 'text-peach-100' : 'text-stone-400'}`}>
                {day.toLocaleDateString('en-US', { weekday: 'short' })}
              </span>
              <span className="text-sm font-bold mt-0.5">{day.getDate()}</span>
              <span
                className={`w-1.5 h-1.5 rounded-full mt-1 ${
                  hasEvent ? (selected ? 'bg-butter-100' : 'bg-coral-400') : 'bg-transparent'
                }`}
              />
            </button>
          );
        })}
      </div>
    </div>
  );
};
