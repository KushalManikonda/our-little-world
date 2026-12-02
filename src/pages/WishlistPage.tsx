import React, { useState, useMemo } from 'react';
import { 
  Search, 
  ArrowUpDown, 
  Utensils, 
  Cake, 
  ShoppingBag, 
  CheckSquare, 
  Globe, 
  Sparkles, 
  Archive,
  Grid,
  List
} from 'lucide-react';
import { useApp } from '@/contexts/AppContext';
import { WishlistCard } from '@/components/wishlist/WishlistCard';
import { WishlistItem, ItemCategory, CATEGORY_DISPLAY_NAMES } from '@/types';
import { calculatePriorityScore } from '@/utils';

interface WishlistPageProps {
  onOpenAddItemModal: () => void;
  onOpenDetails: (item: WishlistItem) => void;
  onOpenMediaModal: (item: WishlistItem) => void;
}

export const WishlistPage: React.FC<WishlistPageProps> = ({
  onOpenAddItemModal,
  onOpenDetails,
  onOpenMediaModal,
}) => {
  const { items, currentUser, partnerUser } = useApp();

  const [selectedCategory, setSelectedCategory] = useState<ItemCategory | 'all'>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState<'priority' | 'date_added' | 'planned_date' | 'budget' | 'alphabetical'>('priority');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [showArchived, setShowArchived] = useState(false);
  const [maxBudgetFilter, setMaxBudgetFilter] = useState<number | ''>('');

  const hasUnclassified = items.some((i) => !i.isArchived && i.category === 'unclassified');

  const categories = [
    { id: 'all', label: 'All Items', icon: Sparkles },
    { id: 'food', label: CATEGORY_DISPLAY_NAMES.food, icon: Utensils },
    { id: 'dessert', label: CATEGORY_DISPLAY_NAMES.dessert, icon: Cake },
    { id: 'shopping', label: CATEGORY_DISPLAY_NAMES.shopping, icon: ShoppingBag },
    { id: 'todo', label: CATEGORY_DISPLAY_NAMES.todo, icon: CheckSquare },
    { id: 'travel', label: CATEGORY_DISPLAY_NAMES.travel, icon: Globe },
    ...(hasUnclassified ? [{ id: 'unclassified', label: 'Map Places', icon: Globe }] : []),
  ];

  // Filtered & Sorted items computation
  const processedItems = useMemo(() => {
    return items
      .filter((item) => {
        // Archive filter
        if (showArchived) {
          if (!item.isArchived) return false;
        } else {
          if (item.isArchived) return false;
        }

        // Category filter
        if (selectedCategory !== 'all' && item.category !== selectedCategory) {
          return false;
        }

        // Search filter
        if (searchQuery.trim()) {
          const q = searchQuery.toLowerCase();
          const matchesTitle = item.title.toLowerCase().includes(q);
          const matchesDesc = item.description?.toLowerCase().includes(q);
          const matchesLoc = item.locationName?.toLowerCase().includes(q);
          if (!matchesTitle && !matchesDesc && !matchesLoc) return false;
        }

        // Budget feasibility filter (e.g. show items <= ₹2000)
        if (maxBudgetFilter !== '') {
          if (item.budget.combinedEstimated > Number(maxBudgetFilter)) {
            return false;
          }
        }

        return true;
      })
      .sort((a, b) => {
        if (sortBy === 'priority') {
          const u1A = a.ratings[currentUser.id];
          const u2A = a.ratings[partnerUser.id];
          const scoreA = calculatePriorityScore(u1A, u2A).combinedScore ?? 0;

          const u1B = b.ratings[currentUser.id];
          const u2B = b.ratings[partnerUser.id];
          const scoreB = calculatePriorityScore(u1B, u2B).combinedScore ?? 0;

          return scoreB - scoreA;
        }

        if (sortBy === 'date_added') {
          return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
        }

        if (sortBy === 'planned_date') {
          if (!a.plannedDate) return 1;
          if (!b.plannedDate) return -1;
          return new Date(a.plannedDate).getTime() - new Date(b.plannedDate).getTime();
        }

        if (sortBy === 'budget') {
          return b.budget.combinedEstimated - a.budget.combinedEstimated;
        }

        if (sortBy === 'alphabetical') {
          return a.title.localeCompare(b.title);
        }

        return 0;
      });
  }, [items, selectedCategory, searchQuery, sortBy, showArchived, maxBudgetFilter, currentUser.id, partnerUser.id]);

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-serif text-3xl font-bold text-stone-800 tracking-tight">Our Wishlist</h1>
          <p className="text-xs text-stone-500">Shared goals, cravings, journeys and future experiences</p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => setShowArchived(!showArchived)}
            className={`px-3 py-2 text-xs font-semibold rounded-xl border flex items-center gap-1.5 transition-colors ${
              showArchived 
                ? 'bg-amber-100 border-amber-300 text-amber-800' 
                : 'bg-white border-cream-300 text-stone-600 hover:bg-cream-100'
            }`}
          >
            <Archive className="w-3.5 h-3.5" />
            <span>{showArchived ? 'Viewing Archive' : 'View Archive'}</span>
          </button>

          <button
            onClick={onOpenAddItemModal}
            className="py-2 px-4 bg-sage-500 hover:bg-sage-600 text-white font-medium text-xs rounded-xl shadow-md shadow-sage-600/20 active:scale-95 transition-all flex items-center gap-1.5"
          >
            <Sparkles className="w-4 h-4" />
            <span>Add Item</span>
          </button>
        </div>
      </div>

      {/* Category Filter Pills */}
      <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-none">
        {categories.map((c) => {
          const Icon = c.icon;
          const isSelected = selectedCategory === c.id;
          return (
            <button
              key={c.id}
              onClick={() => setSelectedCategory(c.id as any)}
              className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-semibold whitespace-nowrap transition-all border ${
                isSelected
                  ? 'bg-sage-500 border-sage-600 text-white shadow-sm'
                  : 'bg-white border-cream-300 text-stone-600 hover:border-sage-300'
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              <span>{c.label}</span>
            </button>
          );
        })}
      </div>

      {/* Controls Bar: Search, Sort, Feasibility Filter, View Mode */}
      <div className="bg-white p-3.5 rounded-2xl border border-cream-300 shadow-2xs flex flex-wrap items-center justify-between gap-3">
        {/* Search Input */}
        <div className="relative flex-1 min-w-[200px]">
          <Search className="w-4 h-4 text-stone-400 absolute left-3 top-2.5" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search wishlist by title, place or tags..."
            className="w-full text-xs pl-9 pr-3 py-2 bg-cream-50 border border-cream-300 rounded-lg text-stone-800 placeholder-stone-400 focus:outline-none focus:ring-2 focus:ring-sage-400"
          />
        </div>

        {/* Sort & Budget Filter dropdowns */}
        <div className="flex items-center gap-2 flex-wrap">
          <div className="flex items-center gap-1 text-xs text-stone-600 bg-cream-50 px-2 py-1.5 rounded-lg border border-cream-300">
            <ArrowUpDown className="w-3.5 h-3.5 text-stone-400" />
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as any)}
              className="bg-transparent text-xs font-medium focus:outline-none text-stone-700"
            >
              <option value="priority">Sort by Priority (Combined)</option>
              <option value="date_added">Sort by Date Added</option>
              <option value="planned_date">Sort by Planned Date</option>
              <option value="budget">Sort by Estimated Budget</option>
              <option value="alphabetical">Sort Alphabetically</option>
            </select>
          </div>

          {/* Budget Feasibility Filter */}
          <div className="flex items-center gap-1 text-xs text-stone-600 bg-cream-50 px-2 py-1.5 rounded-lg border border-cream-300">
            <span className="text-[11px] text-stone-500">Max ₹:</span>
            <input 
              type="number" 
              value={maxBudgetFilter}
              onChange={(e) => setMaxBudgetFilter(e.target.value ? Number(e.target.value) : '')}
              placeholder="e.g. 2000"
              className="w-20 bg-transparent text-xs focus:outline-none text-stone-700"
            />
          </div>

          {/* View Mode Toggle */}
          <div className="flex items-center border border-cream-300 rounded-lg overflow-hidden bg-cream-50 p-0.5">
            <button
              onClick={() => setViewMode('grid')}
              className={`p-1.5 rounded ${viewMode === 'grid' ? 'bg-white shadow-2xs text-sage-600' : 'text-stone-400'}`}
              title="Grid View"
            >
              <Grid className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={() => setViewMode('list')}
              className={`p-1.5 rounded ${viewMode === 'list' ? 'bg-white shadow-2xs text-sage-600' : 'text-stone-400'}`}
              title="Compact View"
            >
              <List className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>

      {/* Items Collection */}
      {processedItems.length === 0 ? (
        <div className="text-center py-16 bg-white rounded-3xl border border-cream-300 space-y-3">
          <Sparkles className="w-10 h-10 text-stone-300 mx-auto" />
          <h3 className="font-serif text-lg font-bold text-stone-700">No wishlist items found</h3>
          <p className="text-xs text-stone-500 max-w-sm mx-auto">
            {showArchived 
              ? 'No items have been archived yet.' 
              : 'Add your first cafe, trip, or shared goal to start your digital scrapbook together.'}
          </p>
          {!showArchived && (
            <button
              onClick={onOpenAddItemModal}
              className="py-2 px-4 bg-sage-500 text-white rounded-xl text-xs font-semibold shadow-md inline-block"
            >
              Add Item Now
            </button>
          )}
        </div>
      ) : (
        <div className={`grid gap-5 ${
          viewMode === 'grid' ? 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3' : 'grid-cols-1'
        }`}>
          {processedItems.map((item) => (
            <WishlistCard
              key={item.id}
              item={item}
              onOpenDetails={onOpenDetails}
              onOpenMediaModal={onOpenMediaModal}
            />
          ))}
        </div>
      )}
    </div>
  );
};
