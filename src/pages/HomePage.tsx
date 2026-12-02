import React, { useState } from 'react';
import {
  Sparkles,
  Calendar,
  Wallet,
  Camera,
  Heart,
  ArrowRight,
  Clock,
  Briefcase,
  StickyNote,
  MessageCircleHeart,
  Map as MapIcon,
  Cake,
  Film,
  Plus,
} from 'lucide-react';
import { useApp } from '@/contexts/AppContext';
import { formatCurrency, formatDate, calculatePriorityScore } from '@/utils';
import { WishlistItem, CATEGORY_DISPLAY_NAMES } from '@/types';
import { Link } from 'react-router-dom';
import { CalendarStrip } from '@/components/calendar/CalendarStrip';

interface HomeProps {
  onOpenAddItemModal: () => void;
  onOpenAddMemoryModal: () => void;
  onOpenDetails: (item: WishlistItem) => void;
  onOpenMediaModal: (item: WishlistItem) => void;
}

export const HomePage: React.FC<HomeProps> = ({
  onOpenAddItemModal,
  onOpenAddMemoryModal,
  onOpenDetails,
}) => {
  const {
    currentUser,
    partnerUser,
    items,
    monthlyBudget,
    events,
    memoryRecords,
    expenses,
    activities,
    birthdayEntries,
    loveNotes,
    stickyNotes,
    reelLinks,
    businessModuleActive,
    toggleBusinessModule,
  } = useApp();

  const [selectedDate, setSelectedDate] = useState<Date>(new Date(2026, 10, 28));

  const activeItems = items.filter((i) => !i.isArchived && i.status !== 'completed');
  const visitedPlaces = items.filter((i) => !i.isArchived && i.status === 'completed').slice(0, 3);
  const recentWishes = activeItems.slice(0, 3);

  // High-priority items based on combined priority score
  const highPriorityItems = activeItems
    .map((item) => {
      const u1 = item.ratings[currentUser.id];
      const u2 = item.ratings[partnerUser.id];
      const { combinedScore } = calculatePriorityScore(u1, u2);
      return {
        item,
        score: combinedScore ?? (u1 ? 0.5 * u1.desire + 0.3 * u1.urgency + 0.2 * u1.excitement : 0),
      };
    })
    .sort((a, b) => b.score - a.score)
    .slice(0, 3);

  const upcomingEvents = [...events]
    .sort((a, b) => new Date(a.startTime).getTime() - new Date(b.startTime).getTime())
    .slice(0, 3);

  const recentMemories = memoryRecords.slice(0, 4);
  const latestNote = loveNotes.find((n) => !n.isArchived);
  const latestSticky = stickyNotes.find((n) => !n.isDeleted);

  const totalActualSpent = expenses.length > 0
    ? expenses.reduce((s, e) => s + e.amount, 0)
    : monthlyBudget.actualSpending;

  const budgetPct = monthlyBudget.combinedLimit > 0
    ? Math.min(100, Math.round((totalActualSpent / monthlyBudget.combinedLimit) * 100))
    : 0;

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      {/* 3-Column Desktop Dashboard */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6 items-start">
        {/* ================= COLUMN 1: OUR LITTLE SPACE ================= */}
        <div className="space-y-5">
          {/* Welcome & Dual Creation Card */}
          <section className="bubbly-card bg-gradient-to-br from-peach-100 via-[#FFF4EA] to-blush-100 p-6 border border-white">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/85 text-xs font-semibold text-plum-700 mb-3 shadow-2xs">
              <Heart className="w-3.5 h-3.5 fill-coral-400 text-coral-400" />
              <span>{currentUser.displayName} & {partnerUser.displayName}</span>
            </div>

            <h1 className="font-serif text-2xl sm:text-3xl font-bold text-plum-700 leading-tight mb-2">
              Hey {currentUser.displayName}, ready to plan?
            </h1>
            <p className="text-xs text-stone-600 leading-relaxed mb-5">
              You have <b>{activeItems.length} active wishes</b> and <b>{memoryRecords.length} saved memories</b> in your shared scrapbook.
            </p>

            {/* Two distinct creation options */}
            <div className="grid grid-cols-2 gap-2.5">
              <button
                onClick={onOpenAddItemModal}
                className="py-2.5 px-3 bg-plum-700 hover:bg-plum-800 text-white font-semibold text-xs rounded-2xl shadow-md flex items-center justify-center gap-1.5 transition-transform active:scale-95"
              >
                <Plus className="w-4 h-4" />
                <span>Add to Wishlist</span>
              </button>
              <button
                onClick={onOpenAddMemoryModal}
                className="py-2.5 px-3 bg-white hover:bg-blush-50 text-plum-700 font-semibold text-xs rounded-2xl border border-blush-200 shadow-xs flex items-center justify-center gap-1.5 transition-transform active:scale-95"
              >
                <Camera className="w-4 h-4 text-coral-400" />
                <span>Add Memory</span>
              </button>
            </div>
          </section>

          {/* Shared Message / Love Note / Sticky Highlight */}
          <section className="bubbly-card bg-butter-50 border border-butter-100 p-5 space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="font-serif text-base font-bold text-plum-700 flex items-center gap-2">
                <MessageCircleHeart className="w-4 h-4 text-coral-400" />
                Little Notes & Quotes
              </h2>
              <Link to="/notes" className="text-xs font-semibold text-plum-700 hover:underline">
                Open →
              </Link>
            </div>
            {latestNote ? (
              <div className="bg-white/90 rounded-2xl p-3.5 border border-butter-100">
                <p className="font-serif italic text-xs text-charcoal leading-relaxed line-clamp-3">
                  "{latestNote.content}"
                </p>
              </div>
            ) : latestSticky ? (
              <div className="bg-white/90 rounded-2xl p-3.5 border border-butter-100">
                <p className="font-handwriting text-sm text-charcoal">"{latestSticky.content}"</p>
              </div>
            ) : (
              <p className="text-xs text-stone-500">
                Leave a sweet love note or pin a sticky reminder on your Corkboard.
              </p>
            )}
            <div className="flex items-center gap-2 pt-1">
              <Link to="/board" className="text-[11px] font-semibold text-plum-700 bg-white px-3 py-1.5 rounded-xl border border-butter-100 flex items-center gap-1">
                <StickyNote className="w-3 h-3" /> Notes Board
              </Link>
              <Link to="/map" className="text-[11px] font-semibold text-plum-700 bg-white px-3 py-1.5 rounded-xl border border-butter-100 flex items-center gap-1">
                <MapIcon className="w-3 h-3" /> World Map
              </Link>
            </div>
          </section>

          {/* Recently Added Wishlist Items */}
          <section className="bubbly-card bg-white border border-[#F0E4D8] p-5 space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="font-serif text-base font-bold text-plum-700 flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-coral-400" />
                Recently Added Wishes
              </h2>
              <Link to="/wishlist" className="text-xs font-semibold text-plum-700 flex items-center gap-0.5 hover:underline">
                All <ArrowRight className="w-3 h-3" />
              </Link>
            </div>

            {recentWishes.length === 0 ? (
              <p className="text-xs text-stone-500 py-4 text-center">No wishes added yet.</p>
            ) : (
              <div className="space-y-2.5">
                {recentWishes.map((item) => (
                  <button
                    key={item.id}
                    onClick={() => onOpenDetails(item)}
                    className="w-full text-left p-2.5 rounded-2xl bg-[#FFF9F0] hover:bg-peach-50 border border-[#F3E8DC] flex items-center gap-3 transition-colors"
                  >
                    <img
                      src={item.coverImageUrl || 'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=300&q=80'}
                      alt={item.title}
                      className="w-11 h-11 rounded-xl object-cover shrink-0"
                    />
                    <div className="min-w-0 flex-1">
                      <p className="text-xs font-bold text-charcoal truncate">{item.title}</p>
                      <span className="text-[10px] font-semibold text-plum-700 bg-lilac-50 px-2 py-0.5 rounded-full inline-block mt-1">
                        {CATEGORY_DISPLAY_NAMES[item.category]}
                      </span>
                    </div>
                  </button>
                ))}
              </div>
            )}
          </section>
        </div>

        {/* ================= COLUMN 2: OUR PLANS ================= */}
        <div className="space-y-5">
          {/* Compact Calendar Strip */}
          <CalendarStrip
            selectedDate={selectedDate}
            onSelectDate={setSelectedDate}
            compact
          />

          {/* Upcoming Calendar Events */}
          <section className="bubbly-card bg-babyblue-50 border border-babyblue-100 p-5 space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="font-serif text-base font-bold text-plum-700 flex items-center gap-2">
                <Calendar className="w-4 h-4 text-plum-700" />
                Upcoming Plans
              </h2>
              <Link to="/calendar" className="text-xs font-semibold text-plum-700 hover:underline">
                Calendar →
              </Link>
            </div>
            {upcomingEvents.length === 0 ? (
              <p className="text-xs text-stone-500 py-3 text-center">No upcoming dates scheduled yet.</p>
            ) : (
              <div className="space-y-2">
                {upcomingEvents.map((evt) => (
                  <div key={evt.id} className="bg-white/90 rounded-2xl p-3 border border-babyblue-100 flex items-center justify-between gap-2">
                    <div className="min-w-0">
                      <p className="text-xs font-bold text-charcoal truncate">{evt.title}</p>
                      {evt.location && <p className="text-[11px] text-stone-500 truncate">{evt.location}</p>}
                    </div>
                    <span className="text-[10px] font-semibold bg-babyblue-100 text-plum-700 px-2.5 py-1 rounded-full shrink-0">
                      {formatDate(evt.startTime)}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </section>

          {/* Top Wishlist Priorities */}
          <section className="bubbly-card bg-lilac-50 border border-lilac-100 p-5 space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="font-serif text-base font-bold text-plum-700">Top Shared Priorities</h2>
              <Link to="/wishlist" className="text-xs font-semibold text-plum-700 hover:underline">
                View All →
              </Link>
            </div>
            {highPriorityItems.length === 0 ? (
              <p className="text-xs text-stone-500 py-3 text-center">Rate your wishes to rank top priorities.</p>
            ) : (
              <div className="space-y-2.5">
                {highPriorityItems.map(({ item, score }) => (
                  <button
                    key={item.id}
                    onClick={() => onOpenDetails(item)}
                    className="w-full text-left bg-white/90 hover:bg-white rounded-2xl p-3 border border-lilac-100 space-y-1.5 transition-colors"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-bold text-charcoal truncate">{item.title}</span>
                      <span className="text-[11px] font-bold text-plum-700">{score.toFixed(1)} ★</span>
                    </div>
                    <div className="h-1.5 bg-lilac-100 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-plum-700 rounded-full transition-all"
                        style={{ width: `${Math.min(100, (score / 5) * 100)}%` }}
                      />
                    </div>
                  </button>
                ))}
              </div>
            )}
          </section>

          {/* Budget Overview Card */}
          <section className="bubbly-card bg-mint-50 border border-mint-100 p-5 space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="font-serif text-base font-bold text-plum-700 flex items-center gap-2">
                <Wallet className="w-4 h-4 text-plum-700" />
                Monthly Budget
              </h2>
              <Link to="/budget" className="text-xs font-semibold text-plum-700 hover:underline">
                Details →
              </Link>
            </div>
            <div className="flex items-baseline justify-between">
              <span className="font-serif text-2xl font-bold text-plum-700">
                {formatCurrency(totalActualSpent)}
              </span>
              <span className="text-xs text-stone-600">
                of {formatCurrency(monthlyBudget.combinedLimit)}
              </span>
            </div>
            <div className="h-2.5 bg-white rounded-full overflow-hidden border border-mint-200">
              <div
                className="h-full bg-plum-700 rounded-full transition-all duration-500"
                style={{ width: `${budgetPct}%` }}
              />
            </div>
            <p className="text-[11px] text-stone-600">
              {budgetPct}% used • {expenses.length} recorded {expenses.length === 1 ? 'expense' : 'expenses'}
            </p>
          </section>
        </div>

        {/* ================= COLUMN 3: OUR MEMORIES ================= */}
        <div className="space-y-5 md:col-span-2 xl:col-span-1">
          {/* Recently Added Memories */}
          <section className="bubbly-card bg-blush-50 border border-blush-100 p-5 space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="font-serif text-base font-bold text-plum-700 flex items-center gap-2">
                <Camera className="w-4 h-4 text-coral-400" />
                Our Memories
              </h2>
              <Link to="/memories" className="text-xs font-semibold text-plum-700 hover:underline">
                Album →
              </Link>
            </div>

            {recentMemories.length === 0 ? (
              <div className="bg-white/80 rounded-2xl p-6 text-center space-y-2">
                <p className="text-xs text-stone-500">No memories captured yet.</p>
                <button
                  onClick={onOpenAddMemoryModal}
                  className="text-xs font-semibold text-plum-700 bg-blush-100 px-3 py-1.5 rounded-xl"
                >
                  + Add First Memory
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-2.5">
                {recentMemories.map((mem) => {
                  const thumb = mem.attachments[0]?.thumbnailUrl || mem.attachments[0]?.url;
                  return (
                    <Link
                      key={mem.id}
                      to="/memories"
                      className="bg-white rounded-2xl p-2 border border-blush-100 shadow-2xs hover:shadow-md transition-all"
                    >
                      {thumb ? (
                        <img src={thumb} alt={mem.title || 'Memory'} className="w-full aspect-square object-cover rounded-xl mb-1.5" />
                      ) : (
                        <div className="w-full aspect-square bg-blush-50 rounded-xl flex items-center justify-center mb-1.5">
                          <Camera className="w-5 h-5 text-coral-400" />
                        </div>
                      )}
                      <p className="text-[11px] font-semibold text-charcoal truncate">
                        {mem.title || mem.caption || formatDate(mem.experienceDate)}
                      </p>
                    </Link>
                  );
                })}
              </div>
            )}
          </section>

          {/* Birthday & Visited Places & Reels Highlights */}
          <div className="grid grid-cols-2 gap-3">
            <Link to="/birthdays" className="bubbly-card bg-white border border-[#F0E4D8] p-4 space-y-1">
              <Cake className="w-4 h-4 text-coral-400" />
              <p className="font-serif font-bold text-sm text-plum-700">Birthdays</p>
              <p className="text-[11px] text-stone-500">{birthdayEntries.length} diary entries</p>
            </Link>
            <Link to="/map" className="bubbly-card bg-white border border-[#F0E4D8] p-4 space-y-1">
              <MapIcon className="w-4 h-4 text-plum-700" />
              <p className="font-serif font-bold text-sm text-plum-700">Visited</p>
              <p className="text-[11px] text-stone-500">{visitedPlaces.length} places checked off</p>
            </Link>
          </div>

          {reelLinks.length > 0 && (
            <section className="bubbly-card bg-white border border-[#F0E4D8] p-4 flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-xl bg-peach-100 text-plum-700 flex items-center justify-center">
                  <Film className="w-4 h-4" />
                </div>
                <div>
                  <p className="text-xs font-bold text-charcoal">{reelLinks.length} Saved Reels</p>
                  <p className="text-[11px] text-stone-500">Inspiration linked to wishes</p>
                </div>
              </div>
              <Link to="/wishlist" className="text-xs font-semibold text-plum-700">View →</Link>
            </section>
          )}

          {/* Recent Shared Activity */}
          <section className="bubbly-card bg-white border border-[#F0E4D8] p-5 space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="font-serif text-base font-bold text-plum-700 flex items-center gap-2">
                <Clock className="w-4 h-4 text-stone-500" />
                Recent Activity
              </h2>
              <Link to="/activity" className="text-xs font-semibold text-plum-700 hover:underline">
                All →
              </Link>
            </div>
            <div className="space-y-2.5 text-xs">
              {activities.slice(0, 4).map((act) => (
                <div key={act.id} className="flex items-start gap-2.5 pb-2 border-b border-[#F7EFE6] last:border-none last:pb-0">
                  <img src={act.userAvatar} alt={act.userName} className="w-6 h-6 rounded-full object-cover mt-0.5" />
                  <div className="flex-1 min-w-0">
                    <p className="text-charcoal leading-snug">
                      <span className="font-semibold">{act.userName}</span> {act.action}{' '}
                      {act.metadata?.title ? <span className="font-semibold">"{String(act.metadata.title)}"</span> : ''}
                    </p>
                    <span className="text-[10px] text-stone-400">{formatDate(act.createdAt)}</span>
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* Optional Business Corner Activation Card */}
          <section className="bubbly-card bg-gradient-to-r from-[#FFF3E8] to-mint-50 border border-[#EFE2D4] p-4 flex items-center justify-between gap-3">
            <div className="flex items-center gap-2.5 min-w-0">
              <Briefcase className="w-5 h-5 text-plum-700 shrink-0" />
              <div className="min-w-0">
                <p className="font-serif font-bold text-sm text-plum-700 truncate">Our Business Corner</p>
                <p className="text-[11px] text-stone-500 truncate">
                  {businessModuleActive ? 'Active in sidebar' : 'Optional venture workspace'}
                </p>
              </div>
            </div>
            {businessModuleActive ? (
              <Link
                to="/business"
                className="px-3 py-1.5 bg-plum-700 text-white text-xs font-semibold rounded-xl shrink-0"
              >
                Open
              </Link>
            ) : (
              <button
                type="button"
                onClick={toggleBusinessModule}
                className="px-3 py-1.5 bg-white text-plum-700 border border-[#E5D5C5] text-xs font-semibold rounded-xl shrink-0"
              >
                Activate
              </button>
            )}
          </section>
        </div>
      </div>
    </div>
  );
};
