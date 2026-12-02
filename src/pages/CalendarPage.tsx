import React, { useState } from 'react';
import { 
  Plus, 
  MapPin, 
  X, 
  Wallet,
  ChevronLeft,
  ChevronRight
} from 'lucide-react';
import { useApp } from '@/contexts/AppContext';
import { formatCurrency, formatDate } from '@/utils';
import { CalendarStrip } from '@/components/calendar/CalendarStrip';

export const CalendarPage: React.FC = () => {
  const { events, items, addEvent, deleteEvent, currentUser } = useApp();

  const [view, setView] = useState<'month' | 'agenda'>('month');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [currentDate, setCurrentDate] = useState(new Date(2026, 10, 24)); // November 2026

  // Form state
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [dateStr, setDateStr] = useState('2026-12-05');
  const [timeStr, setTimeStr] = useState('18:00');
  const [location, setLocation] = useState('');
  const [estimatedBudget, setEstimatedBudget] = useState(0);
  const [linkedItemId, setLinkedItemId] = useState('');

  const activeWishlistItems = items.filter(i => !i.isArchived);

  const handleCreateEvent = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;

    const startDateTime = new Date(`${dateStr}T${timeStr}:00`).toISOString();
    const endDateTime = new Date(new Date(`${dateStr}T${timeStr}:00`).getTime() + 2 * 60 * 60 * 1000).toISOString();

    addEvent({
      workspaceId: 'ws-default',
      linkedItemId: linkedItemId || undefined,
      title: title.trim(),
      description: description.trim() || undefined,
      startTime: startDateTime,
      endTime: endDateTime,
      location: location.trim() || undefined,
      estimatedBudget: Number(estimatedBudget) || 0,
      status: 'scheduled',
      createdBy: currentUser.id
    });

    setTitle('');
    setDescription('');
    setLocation('');
    setEstimatedBudget(0);
    setLinkedItemId('');
    setIsModalOpen(false);
  };

  // Basic monthly calendar grid generation
  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();
  const firstDayIndex = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();

  const monthNames = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December'
  ];

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-serif text-3xl font-bold text-stone-800 tracking-tight">Shared Calendar</h1>
          <p className="text-xs text-stone-500">Plan dates, cafe visits and trips together</p>
        </div>

        <div className="flex items-center gap-2">
          {/* View toggle */}
          <div className="flex border border-cream-300 rounded-xl p-0.5 bg-white">
            <button
              onClick={() => setView('month')}
              className={`px-3 py-1.5 text-xs font-semibold rounded-lg ${
                view === 'month' ? 'bg-sage-500 text-white shadow-2xs' : 'text-stone-600'
              }`}
            >
              Month View
            </button>
            <button
              onClick={() => setView('agenda')}
              className={`px-3 py-1.5 text-xs font-semibold rounded-lg ${
                view === 'agenda' ? 'bg-sage-500 text-white shadow-2xs' : 'text-stone-600'
              }`}
            >
              Agenda
            </button>
          </div>

          <button
            onClick={() => setIsModalOpen(true)}
            className="py-2 px-4 bg-sage-500 hover:bg-sage-600 text-white font-medium text-xs rounded-xl shadow-md flex items-center gap-1.5"
          >
            <Plus className="w-4 h-4" />
            <span>Schedule Date</span>
          </button>
        </div>
      </div>

      {/* Compact Calendar Strip */}
      <CalendarStrip
        selectedDate={currentDate}
        onSelectDate={setCurrentDate}
      />

      {view === 'month' ? (
        <div className="bg-white rounded-3xl border border-cream-300 shadow-2xs p-4 sm:p-6 space-y-4">
          {/* Month selector header */}
          <div className="flex items-center justify-between">
            <h2 className="font-serif text-xl font-bold text-stone-800">
              {monthNames[month]} {year}
            </h2>
            <div className="flex items-center gap-1">
              <button 
                onClick={() => setCurrentDate(new Date(year, month - 1, 1))}
                className="p-1.5 rounded-lg border border-cream-300 hover:bg-cream-100 text-stone-600"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button 
                onClick={() => setCurrentDate(new Date(year, month + 1, 1))}
                className="p-1.5 rounded-lg border border-cream-300 hover:bg-cream-100 text-stone-600"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Days of week */}
          <div className="grid grid-cols-7 gap-1 text-center text-xs font-semibold text-stone-400 py-1 border-b border-cream-200">
            <span>Sun</span>
            <span>Mon</span>
            <span>Tue</span>
            <span>Wed</span>
            <span>Thu</span>
            <span>Fri</span>
            <span>Sat</span>
          </div>

          {/* Days Grid */}
          <div className="grid grid-cols-7 gap-1 sm:gap-2">
            {Array.from({ length: firstDayIndex }).map((_, i) => (
              <div key={`empty-${i}`} className="min-h-[70px] sm:min-h-[90px] p-1 bg-cream-50/40 rounded-xl opacity-40"></div>
            ))}

            {Array.from({ length: daysInMonth }).map((_, i) => {
              const day = i + 1;
              const curDateFormatted = `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
              const dayEvents = events.filter(e => e.startTime.startsWith(curDateFormatted));

              return (
                <div 
                  key={`day-${day}`}
                  className="min-h-[70px] sm:min-h-[90px] p-1.5 rounded-xl border border-cream-200/80 bg-cream-50/20 hover:bg-cream-50/80 flex flex-col justify-between transition-colors"
                >
                  <span className="text-xs font-semibold text-stone-600">{day}</span>
                  <div className="space-y-1 mt-1 overflow-hidden">
                    {dayEvents.map(evt => (
                      <div 
                        key={evt.id} 
                        className="bg-sage-100 border border-sage-200 text-sage-800 text-[10px] font-medium p-1 rounded truncate shadow-2xs"
                        title={evt.title}
                      >
                        {evt.title}
                      </div>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      ) : (
        /* Agenda List View */
        <div className="bg-white rounded-3xl border border-cream-300 shadow-2xs p-6 space-y-4">
          <h2 className="font-serif text-lg font-bold text-stone-800">All Scheduled Dates</h2>
          {events.length === 0 ? (
            <p className="text-xs text-stone-500 py-8 text-center">No events scheduled.</p>
          ) : (
            <div className="space-y-3">
              {events.map((evt) => (
                <div key={evt.id} className="p-4 rounded-2xl bg-cream-50 border border-cream-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-bold text-stone-800">{evt.title}</span>
                      <span className="text-[10px] bg-white border border-cream-300 px-2 py-0.5 rounded font-medium text-stone-600">
                        {formatDate(evt.startTime)}
                      </span>
                    </div>
                    {evt.description && <p className="text-xs text-stone-600">{evt.description}</p>}
                    <div className="flex flex-wrap items-center gap-4 text-[11px] text-stone-500 pt-1">
                      {evt.location && (
                        <span className="flex items-center gap-1">
                          <MapPin className="w-3 h-3 text-terracotta-400" /> {evt.location}
                        </span>
                      )}
                      {evt.estimatedBudget ? (
                        <span className="flex items-center gap-1 text-sage-600 font-semibold">
                          <Wallet className="w-3 h-3" /> Est: {formatCurrency(evt.estimatedBudget)}
                        </span>
                      ) : null}
                    </div>
                  </div>

                  <button
                    onClick={() => deleteEvent(evt.id)}
                    className="self-end sm:self-center text-xs text-stone-400 hover:text-rose-500 p-1"
                  >
                    Delete
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Schedule Event Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-stone-900/60 backdrop-blur-xs">
          <div className="bg-[#FAF8F5] border border-cream-300 rounded-2xl w-full max-w-lg shadow-2xl p-6 animate-in fade-in duration-200">
            <div className="flex items-center justify-between pb-3 border-b border-cream-200 mb-4">
              <h3 className="font-serif font-bold text-lg text-stone-800">Schedule Date or Event</h3>
              <button onClick={() => setIsModalOpen(false)} className="p-1 text-stone-400 hover:text-stone-700">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateEvent} className="space-y-4">
              {/* Optional link to wishlist item */}
              <div>
                <label className="block text-xs font-medium text-stone-700 mb-1">
                  Link with Wishlist Item (Optional)
                </label>
                <select 
                  value={linkedItemId} 
                  onChange={(e) => {
                    const id = e.target.value;
                    setLinkedItemId(id);
                    const selected = items.find(i => i.id === id);
                    if (selected) {
                      setTitle(selected.title);
                      setLocation(selected.locationName || '');
                      setEstimatedBudget(selected.budget.combinedEstimated);
                    }
                  }}
                  className="w-full text-xs bg-cream-50 border border-cream-300 rounded-lg px-3 py-2 text-stone-800"
                >
                  <option value="">-- None (Standalone Event) --</option>
                  {activeWishlistItems.map(i => (
                    <option key={i.id} value={i.id}>
                      [{i.category.toUpperCase()}] {i.title}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-medium text-stone-700 mb-1">Event Title *</label>
                <input 
                  type="text" 
                  required
                  value={title} 
                  onChange={(e) => setTitle(e.target.value)} 
                  placeholder="e.g. Dinner Date at Cafe L’Amour"
                  className="w-full text-xs bg-cream-50 border border-cream-300 rounded-lg px-3 py-2 text-stone-800"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-stone-700 mb-1">Date</label>
                  <input 
                    type="date" 
                    required
                    value={dateStr} 
                    onChange={(e) => setDateStr(e.target.value)} 
                    className="w-full text-xs bg-cream-50 border border-cream-300 rounded-lg px-3 py-2 text-stone-800"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-stone-700 mb-1">Time</label>
                  <input 
                    type="time" 
                    value={timeStr} 
                    onChange={(e) => setTimeStr(e.target.value)} 
                    className="w-full text-xs bg-cream-50 border border-cream-300 rounded-lg px-3 py-2 text-stone-800"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-stone-700 mb-1">Location</label>
                <input 
                  type="text" 
                  value={location} 
                  onChange={(e) => setLocation(e.target.value)} 
                  placeholder="e.g. Jubilee Hills, Hyderabad"
                  className="w-full text-xs bg-cream-50 border border-cream-300 rounded-lg px-3 py-2 text-stone-800"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-stone-700 mb-1">Estimated Budget (₹)</label>
                <input 
                  type="number" 
                  value={estimatedBudget || ''} 
                  onChange={(e) => setEstimatedBudget(Number(e.target.value))} 
                  placeholder="0"
                  className="w-full text-xs bg-cream-50 border border-cream-300 rounded-lg px-3 py-2 text-stone-800"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-cream-200">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 text-xs font-medium text-stone-600"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-sage-500 text-white rounded-xl text-xs font-semibold shadow-md"
                >
                  Save Event
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
