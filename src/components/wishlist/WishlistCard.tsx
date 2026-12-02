import React, { useState } from 'react';
import { 
  MapPin, 
  Calendar, 
  ExternalLink, 
  CheckCircle2, 
  Circle, 
  MoreVertical, 
  Archive, 
  Trash2, 
  CheckSquare,
  Images,
  Wallet
} from 'lucide-react';
import { WishlistItem, CATEGORY_DISPLAY_NAMES } from '@/types';
import { formatCurrency, formatDate } from '@/utils';
import { ItemRatingWidget } from './ItemRatingWidget';
import { useApp } from '@/contexts/AppContext';

interface WishlistCardProps {
  item: WishlistItem;
  onOpenDetails: (item: WishlistItem) => void;
  onOpenMediaModal: (item: WishlistItem) => void;
}

export const WishlistCard: React.FC<WishlistCardProps> = ({ item, onOpenDetails, onOpenMediaModal }) => {
  const { toggleDishTried, toggleSubtask, archiveItem, deleteItem, updateItem } = useApp();
  const [showMenu, setShowMenu] = useState(false);

  const isCompleted = item.status === 'completed';

  const handleToggleComplete = () => {
    updateItem(item.id, {
      status: isCompleted ? 'active' : 'completed',
      completedAt: isCompleted ? undefined : new Date().toISOString()
    });
  };

  return (
    <div className={`polaroid-card group relative flex flex-col justify-between transition-all duration-300 border border-cream-300/60 ${
      isCompleted ? 'opacity-70 bg-cream-100/60' : 'bg-white'
    }`}>
      {/* Top Image / Media preview */}
      <div>
        <div className="relative w-full aspect-[4/3] rounded-lg overflow-hidden bg-cream-200 mb-3.5 select-none">
          <img 
            src={item.coverImageUrl || 'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=800&q=80'} 
            alt={item.title} 
            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
            loading="lazy"
          />

          {/* Category Pill Tag */}
          <div className="absolute top-2.5 left-2.5 z-10">
            <span className="backdrop-blur-md bg-white/90 text-stone-800 text-[10px] font-semibold tracking-wider uppercase px-2.5 py-1 rounded-full shadow-sm">
              {CATEGORY_DISPLAY_NAMES[item.category]}
            </span>
          </div>

          {/* Media Count Badge */}
          <button 
            onClick={() => onOpenMediaModal(item)}
            className="absolute bottom-2.5 right-2.5 z-10 backdrop-blur-md bg-stone-900/70 hover:bg-stone-900/90 text-white text-[11px] font-medium px-2 py-0.5 rounded-md flex items-center gap-1.5 transition-colors"
            title="View photos & scrapbook memories"
          >
            <Images className="w-3.5 h-3.5 text-sage-300" />
            <span>{(item.referenceCount || 0) + (item.memoryCount || 0)} photos</span>
          </button>
        </div>

        {/* Title & Options Bar */}
        <div className="flex items-start justify-between gap-2 mb-1.5">
          <h3 
            onClick={() => onOpenDetails(item)}
            className={`font-serif text-lg font-bold text-stone-800 cursor-pointer hover:text-sage-600 transition-colors line-clamp-1 ${
              isCompleted ? 'line-through text-stone-500' : ''
            }`}
          >
            {item.title}
          </h3>

          <div className="relative">
            <button 
              onClick={() => setShowMenu(!showMenu)}
              className="p-1 rounded-lg text-stone-400 hover:text-stone-700 hover:bg-cream-100"
            >
              <MoreVertical className="w-4 h-4" />
            </button>

            {showMenu && (
              <div className="absolute right-0 top-7 w-36 bg-white border border-cream-300 rounded-xl shadow-lg p-1 z-30 text-xs">
                <button
                  onClick={() => { handleToggleComplete(); setShowMenu(false); }}
                  className="w-full text-left px-2.5 py-1.5 hover:bg-cream-100 rounded-lg flex items-center gap-2 text-stone-700"
                >
                  <CheckCircle2 className="w-3.5 h-3.5 text-sage-500" />
                  {isCompleted ? 'Mark Active' : 'Mark Completed'}
                </button>
                <button
                  onClick={() => { archiveItem(item.id); setShowMenu(false); }}
                  className="w-full text-left px-2.5 py-1.5 hover:bg-cream-100 rounded-lg flex items-center gap-2 text-stone-700"
                >
                  <Archive className="w-3.5 h-3.5 text-stone-500" />
                  Archive Item
                </button>
                <button
                  onClick={() => {
                    if (window.confirm('Delete this memory item permanently?')) {
                      deleteItem(item.id);
                    }
                    setShowMenu(false);
                  }}
                  className="w-full text-left px-2.5 py-1.5 hover:bg-rose-50 rounded-lg flex items-center gap-2 text-rose-600"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  Delete
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Location / Meta info */}
        {item.locationName && (
          <div className="flex items-center gap-1.5 text-xs text-stone-500 mb-2">
            <MapPin className="w-3.5 h-3.5 text-terracotta-400 flex-shrink-0" />
            <span className="truncate">{item.locationName}</span>
          </div>
        )}

        {/* Description snippet */}
        {item.description && (
          <p className="text-xs text-stone-600 line-clamp-2 mb-3 leading-relaxed">
            {item.description}
          </p>
        )}

        {/* Category-Specific Preview Sections */}
        {/* 1. Food: Must-Try Dishes checklist preview */}
        {item.category === 'food' && item.foodDetails?.mustTryDishes && item.foodDetails.mustTryDishes.length > 0 && (
          <div className="mb-3 bg-cream-50/70 p-2.5 rounded-xl border border-cream-200/80">
            <div className="flex items-center justify-between text-[11px] font-semibold text-stone-600 mb-1.5">
              <span>Must-Try Dishes:</span>
              <span className="text-[10px] text-stone-400">
                {item.foodDetails.mustTryDishes.filter(d => d.tried).length}/{item.foodDetails.mustTryDishes.length} tried
              </span>
            </div>
            <div className="space-y-1">
              {item.foodDetails.mustTryDishes.slice(0, 3).map((dish) => (
                <div 
                  key={dish.id} 
                  onClick={() => toggleDishTried(item.id, dish.id)}
                  className="flex items-center gap-1.5 text-xs text-stone-700 cursor-pointer hover:text-stone-900 select-none"
                >
                  {dish.tried ? (
                    <CheckCircle2 className="w-3.5 h-3.5 text-sage-600 flex-shrink-0" />
                  ) : (
                    <Circle className="w-3.5 h-3.5 text-stone-300 flex-shrink-0" />
                  )}
                  <span className={`truncate text-[11px] ${dish.tried ? 'line-through text-stone-400' : ''}`}>
                    {dish.name}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* 2. To-Do: Subtasks preview */}
        {item.category === 'todo' && item.todoDetails?.subtasks && item.todoDetails.subtasks.length > 0 && (
          <div className="mb-3 bg-cream-50/70 p-2.5 rounded-xl border border-cream-200/80">
            <div className="flex items-center justify-between text-[11px] font-semibold text-stone-600 mb-1.5">
              <span className="flex items-center gap-1">
                <CheckSquare className="w-3 h-3 text-sage-600" /> Checklist:
              </span>
              <span className="text-[10px] text-stone-400">
                {item.todoDetails.subtasks.filter(t => t.done).length}/{item.todoDetails.subtasks.length}
              </span>
            </div>
            <div className="space-y-1">
              {item.todoDetails.subtasks.slice(0, 3).map((subtask) => (
                <div 
                  key={subtask.id}
                  onClick={() => toggleSubtask(item.id, subtask.id)}
                  className="flex items-center gap-1.5 text-xs text-stone-700 cursor-pointer hover:text-stone-900 select-none"
                >
                  {subtask.done ? (
                    <CheckCircle2 className="w-3.5 h-3.5 text-sage-600 flex-shrink-0" />
                  ) : (
                    <Circle className="w-3.5 h-3.5 text-stone-300 flex-shrink-0" />
                  )}
                  <span className={`truncate text-[11px] ${subtask.done ? 'line-through text-stone-400' : ''}`}>
                    {subtask.text}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* 3. Travel: Country & Cities preview */}
        {item.category === 'travel' && item.travelDetails && (
          <div className="mb-3 bg-cream-50/70 p-2.5 rounded-xl border border-cream-200/80 text-xs">
            <div className="flex items-center justify-between text-[11px] text-stone-600 mb-1">
              <span className="font-semibold">Season: {item.travelDetails.preferredSeason || 'Anytime'}</span>
              <span>{item.travelDetails.estimatedDays} Days</span>
            </div>
            <div className="flex flex-wrap gap-1 mt-1">
              {item.travelDetails.cities.map(c => (
                <span key={c.id} className="bg-white border border-cream-300 px-2 py-0.5 rounded-md text-[10px] text-stone-700 font-medium">
                  {c.name}
                </span>
              ))}
            </div>
          </div>
        )}

        {/* Estimated Budget summary */}
        {item.budget.combinedEstimated > 0 && (
          <div className="flex items-center justify-between text-xs text-stone-600 bg-sage-50/60 px-2.5 py-1.5 rounded-lg mb-3">
            <span className="flex items-center gap-1 text-[11px] font-medium text-stone-500">
              <Wallet className="w-3 h-3 text-sage-500" /> Est. Cost:
            </span>
            <span className="font-semibold text-stone-800">
              {formatCurrency(item.budget.combinedEstimated, item.budget.currency)}
            </span>
          </div>
        )}
      </div>

      {/* Footer: Rating Widget and Action row */}
      <div className="mt-2 space-y-2.5">
        <ItemRatingWidget item={item} interactive={true} />

        <div className="flex items-center justify-between pt-2 border-t border-cream-200/80 text-[11px] text-stone-500">
          <div className="flex items-center gap-2">
            {item.plannedDate && (
              <span className="flex items-center gap-1" title="Planned date">
                <Calendar className="w-3 h-3 text-sage-600" />
                {formatDate(item.plannedDate)}
              </span>
            )}
          </div>

          <div className="flex items-center gap-2">
            {item.websiteUrl && (
              <a 
                href={item.websiteUrl} 
                target="_blank" 
                rel="noreferrer"
                className="hover:text-sage-600 p-1"
                title="Open link"
              >
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            )}
            <button
              onClick={() => onOpenDetails(item)}
              className="text-sage-600 font-semibold hover:text-sage-700"
            >
              Details →
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
