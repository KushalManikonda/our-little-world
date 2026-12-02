import React, { useState } from 'react';
import { 
  X, 
  MapPin, 
  Calendar, 
  ExternalLink, 
  Wallet, 
  Plus, 
  Camera, 
  Images, 
  CheckCircle2, 
  Circle,
  Film
} from 'lucide-react';
import { WishlistItem, CATEGORY_DISPLAY_NAMES, WishlistCategory } from '@/types';
import { formatCurrency, formatDate } from '@/utils';
import { ItemRatingWidget } from './ItemRatingWidget';
import { ReelCollection } from './ReelCollection';
import { useApp } from '@/contexts/AppContext';

interface ItemDetailModalProps {
  item: WishlistItem | null;
  isOpen: boolean;
  onClose: () => void;
  onOpenMediaUpload: (item: WishlistItem, type: 'reference' | 'memory') => void;
}

export const ItemDetailModal: React.FC<ItemDetailModalProps> = ({ 
  item, 
  isOpen, 
  onClose,
  onOpenMediaUpload
}) => {
  const { memories, updateItemBudget, updateItem, toggleDishTried, toggleSubtask, getReelLinksForItem } = useApp();
  const [activeTab, setActiveTab] = useState<'overview' | 'references' | 'memories' | 'reels'>('overview');

  // Budget editing state
  const [isEditingBudget, setIsEditingBudget] = useState(false);
  const [u1Est, setU1Est] = useState(item?.budget.user1Estimated || 0);
  const [u2Est, setU2Est] = useState(item?.budget.user2Estimated || 0);
  const [u1Act, setU1Act] = useState(item?.budget.user1Actual || 0);
  const [u2Act, setU2Act] = useState(item?.budget.user2Actual || 0);

  if (!isOpen || !item) return null;

  const itemMemories = memories.filter(m => m.itemId === item.id && m.type === 'memory');
  const itemReferences = memories.filter(m => m.itemId === item.id && m.type === 'reference');
  const itemReels = getReelLinksForItem(item.id);

  const handleSaveBudget = () => {
    updateItemBudget(item.id, {
      user1Estimated: Number(u1Est) || 0,
      user2Estimated: Number(u2Est) || 0,
      user1Actual: Number(u1Act) || 0,
      user2Actual: Number(u2Act) || 0,
    });
    setIsEditingBudget(false);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-stone-900/60 backdrop-blur-xs overflow-y-auto">
      <div className="bg-[#FAF8F5] border border-cream-300 rounded-2xl w-full max-w-3xl max-h-[92vh] flex flex-col shadow-2xl overflow-hidden my-auto animate-in fade-in duration-200">
        
        {/* Hero Image & Header */}
        <div className="relative h-48 sm:h-64 w-full bg-cream-200 flex-shrink-0">
          <img 
            src={item.coverImageUrl || 'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=1200&q=80'} 
            alt={item.title} 
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-stone-900/80 via-stone-900/30 to-transparent flex flex-col justify-between p-4 sm:p-6 text-white">
            <div className="flex justify-between items-start">
              <span className="backdrop-blur-md bg-white/20 text-white text-xs font-semibold tracking-wider uppercase px-3 py-1 rounded-full border border-white/20">
                {CATEGORY_DISPLAY_NAMES[item.category]}
              </span>
              <button 
                onClick={onClose}
                className="w-8 h-8 rounded-full bg-black/40 hover:bg-black/60 flex items-center justify-center text-white transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div>
              <h1 className="font-serif text-2xl sm:text-3xl font-bold tracking-tight text-white mb-1 drop-shadow-sm">
                {item.title}
              </h1>
              {item.locationName && (
                <div className="flex items-center gap-1.5 text-xs sm:text-sm text-stone-200">
                  <MapPin className="w-4 h-4 text-terracotta-300" />
                  <span>{item.locationName}</span>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Navigation Tabs: Overview, References (Inspiration), Memories (Experiences) */}
        <div className="px-6 bg-white border-b border-cream-200 flex items-center gap-6 text-xs font-medium text-stone-600">
          <button
            onClick={() => setActiveTab('overview')}
            className={`py-3 border-b-2 transition-colors ${
              activeTab === 'overview' ? 'border-sage-500 text-sage-600 font-bold' : 'border-transparent hover:text-stone-900'
            }`}
          >
            Overview & Details
          </button>
          <button
            onClick={() => setActiveTab('references')}
            className={`py-3 border-b-2 flex items-center gap-1.5 transition-colors ${
              activeTab === 'references' ? 'border-sage-500 text-sage-600 font-bold' : 'border-transparent hover:text-stone-900'
            }`}
          >
            <Images className="w-3.5 h-3.5" />
            References & Inspo ({itemReferences.length})
          </button>
          <button
            onClick={() => setActiveTab('memories')}
            className={`py-3 border-b-2 flex items-center gap-1.5 transition-colors ${
              activeTab === 'memories' ? 'border-softpink-400 text-softpink-400 font-bold' : 'border-transparent hover:text-stone-900'
            }`}
          >
            <Camera className="w-3.5 h-3.5" />
            Our Memories ({itemMemories.length})
          </button>
          <button
            onClick={() => setActiveTab('reels')}
            className={`py-3 border-b-2 flex items-center gap-1.5 transition-colors ${
              activeTab === 'reels' ? 'border-sage-500 text-sage-600 font-bold' : 'border-transparent hover:text-stone-900'
            }`}
          >
            <Film className="w-3.5 h-3.5" />
            Reels ({itemReels.length}/10)
          </button>
        </div>

        {/* Content Body */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-6">
          {activeTab === 'overview' && (
            <>
              {/* Description & Links */}
              {item.category === 'unclassified' && (
                <div className="bg-peach-50 p-4 rounded-2xl border border-peach-200 space-y-2">
                  <p className="text-xs font-bold text-plum-700">Pinned from Our World Map — Assign a Category</p>
                  <div className="flex flex-wrap gap-1.5">
                    {(['food', 'dessert', 'shopping', 'todo', 'travel'] as WishlistCategory[]).map((cat) => (
                      <button
                        key={cat}
                        type="button"
                        onClick={() => updateItem(item.id, { category: cat })}
                        className="px-3 py-1 bg-white hover:bg-plum-700 hover:text-white text-plum-700 border border-peach-200 rounded-xl text-xs font-semibold transition-colors"
                      >
                        {CATEGORY_DISPLAY_NAMES[cat]}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {item.description && (
                <div className="bg-white p-4 rounded-xl border border-cream-200">
                  <p className="text-sm text-stone-700 leading-relaxed whitespace-pre-line">
                    {item.description}
                  </p>
                </div>
              )}

              {/* Priority & Dual Ratings */}
              <div>
                <h3 className="text-xs font-bold text-stone-700 uppercase tracking-wider mb-2">Priority & Excitement Ratings</h3>
                <ItemRatingWidget item={item} interactive={true} />
              </div>

              {/* Category-Specific Detailed Sections */}
              {/* Food: Must-Try Dishes Full List */}
              {item.category === 'food' && item.foodDetails && (
                <div className="bg-white p-4 rounded-xl border border-cream-200 space-y-3">
                  <div className="flex items-center justify-between">
                    <h3 className="text-xs font-bold text-stone-800 uppercase tracking-wider">
                      Cuisine: <span className="font-normal text-stone-600">{item.foodDetails.cuisine || 'Not specified'}</span>
                    </h3>
                  </div>

                  <div>
                    <h4 className="text-xs font-semibold text-stone-700 mb-2">Must-Try Dishes Checklist:</h4>
                    <div className="space-y-2">
                      {item.foodDetails.mustTryDishes.map((dish) => (
                        <div 
                          key={dish.id} 
                          onClick={() => toggleDishTried(item.id, dish.id)}
                          className="flex items-start gap-2.5 p-2 bg-cream-50 rounded-lg cursor-pointer hover:bg-cream-100 transition-colors"
                        >
                          {dish.tried ? (
                            <CheckCircle2 className="w-4 h-4 text-sage-600 mt-0.5" />
                          ) : (
                            <Circle className="w-4 h-4 text-stone-300 mt-0.5" />
                          )}
                          <div className="flex-1 text-xs">
                            <span className={`font-medium ${dish.tried ? 'line-through text-stone-400' : 'text-stone-800'}`}>
                              {dish.name}
                            </span>
                            {dish.notes && <p className="text-[11px] text-stone-500 mt-0.5">{dish.notes}</p>}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {/* To-Do: Full Subtasks Checklist */}
              {item.category === 'todo' && item.todoDetails && (
                <div className="bg-white p-4 rounded-xl border border-cream-200 space-y-3">
                  <h3 className="text-xs font-bold text-stone-800 uppercase tracking-wider">Plan & Action Checklist</h3>
                  <div className="space-y-2">
                    {item.todoDetails.subtasks.map((st) => (
                      <div 
                        key={st.id} 
                        onClick={() => toggleSubtask(item.id, st.id)}
                        className="flex items-center gap-2.5 p-2 bg-cream-50 rounded-lg cursor-pointer hover:bg-cream-100 transition-colors"
                      >
                        {st.done ? (
                          <CheckCircle2 className="w-4 h-4 text-sage-600" />
                        ) : (
                          <Circle className="w-4 h-4 text-stone-300" />
                        )}
                        <span className={`text-xs font-medium ${st.done ? 'line-through text-stone-400' : 'text-stone-800'}`}>
                          {st.text}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Travel: Hierarchical Country, Cities & Attractions */}
              {item.category === 'travel' && item.travelDetails && (
                <div className="bg-white p-4 rounded-xl border border-cream-200 space-y-4">
                  <div className="flex items-center justify-between pb-3 border-b border-cream-200">
                    <div>
                      <span className="text-xs font-semibold text-stone-500">Duration: </span>
                      <span className="text-xs font-bold text-stone-800">{item.travelDetails.estimatedDays} Days</span>
                    </div>
                    <div>
                      <span className="text-xs font-semibold text-stone-500">Best Season: </span>
                      <span className="text-xs font-bold text-stone-800">{item.travelDetails.preferredSeason || 'Anytime'}</span>
                    </div>
                  </div>

                  {item.travelDetails.travelNotes && (
                    <p className="text-xs text-stone-600 bg-cream-50 p-3 rounded-lg leading-relaxed">
                      💡 {item.travelDetails.travelNotes}
                    </p>
                  )}

                  {/* Cities List */}
                  <div className="space-y-3">
                    <h4 className="text-xs font-bold text-stone-700 uppercase tracking-wider">Planned Cities & Stops</h4>
                    {item.travelDetails.cities.map((city) => (
                      <div key={city.id} className="border border-cream-200 rounded-xl p-3 bg-cream-50/50 space-y-2">
                        <div className="flex items-center justify-between">
                          <h5 className="text-sm font-bold text-stone-800 font-serif">{city.name}</h5>
                          <span className="text-[11px] font-medium text-stone-500">{city.estimatedDays} Days</span>
                        </div>
                        {city.description && <p className="text-xs text-stone-600">{city.description}</p>}
                        
                        {city.attractions.length > 0 && (
                          <div className="space-y-1 pt-1">
                            <span className="text-[10px] font-semibold text-stone-500 uppercase tracking-wider">Key Attractions:</span>
                            {city.attractions.map((att) => (
                              <div key={att.id} className="flex items-center justify-between text-xs bg-white p-2 rounded-lg border border-cream-200">
                                <span>{att.name}</span>
                                {att.estimatedCost > 0 && (
                                  <span className="text-[11px] text-stone-500 font-medium">{formatCurrency(att.estimatedCost)}</span>
                                )}
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Three-Tier Comprehensive Budget Breakdown */}
              <div className="bg-white p-4 rounded-xl border border-cream-200 space-y-3">
                <div className="flex items-center justify-between">
                  <h3 className="text-xs font-bold text-stone-800 uppercase tracking-wider flex items-center gap-1.5">
                    <Wallet className="w-3.5 h-3.5 text-sage-600" /> Individual & Combined Budget
                  </h3>
                  <button
                    onClick={() => setIsEditingBudget(!isEditingBudget)}
                    className="text-xs text-sage-600 font-semibold hover:text-sage-700"
                  >
                    {isEditingBudget ? 'Cancel' : 'Edit Expenses'}
                  </button>
                </div>

                {isEditingBudget ? (
                  <div className="space-y-3 pt-2">
                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="block text-[11px] text-stone-500 mb-0.5">Alex Est. (₹)</label>
                        <input 
                          type="number" 
                          value={u1Est} 
                          onChange={(e) => setU1Est(Number(e.target.value))} 
                          className="w-full text-xs bg-cream-50 border border-cream-300 rounded p-1.5"
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] text-stone-500 mb-0.5">Sam Est. (₹)</label>
                        <input 
                          type="number" 
                          value={u2Est} 
                          onChange={(e) => setU2Est(Number(e.target.value))} 
                          className="w-full text-xs bg-cream-50 border border-cream-300 rounded p-1.5"
                        />
                      </div>
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="block text-[11px] text-stone-500 mb-0.5">Alex Actual Spent (₹)</label>
                        <input 
                          type="number" 
                          value={u1Act} 
                          onChange={(e) => setU1Act(Number(e.target.value))} 
                          className="w-full text-xs bg-cream-50 border border-cream-300 rounded p-1.5"
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] text-stone-500 mb-0.5">Sam Actual Spent (₹)</label>
                        <input 
                          type="number" 
                          value={u2Act} 
                          onChange={(e) => setU2Act(Number(e.target.value))} 
                          className="w-full text-xs bg-cream-50 border border-cream-300 rounded p-1.5"
                        />
                      </div>
                    </div>
                    <button
                      onClick={handleSaveBudget}
                      className="w-full py-2 bg-sage-500 text-white rounded-lg text-xs font-medium"
                    >
                      Save Budget Changes
                    </button>
                  </div>
                ) : (
                  <div className="grid grid-cols-2 gap-3 pt-1">
                    <div className="bg-cream-50 p-2.5 rounded-lg border border-cream-200">
                      <span className="text-[10px] uppercase font-semibold text-stone-500 block">Estimated Budget</span>
                      <p className="text-base font-bold text-stone-800 mt-0.5">
                        {formatCurrency(item.budget.combinedEstimated, item.budget.currency)}
                      </p>
                      <div className="text-[10px] text-stone-500 mt-1 flex justify-between">
                        <span>Alex: {formatCurrency(item.budget.user1Estimated)}</span>
                        <span>Sam: {formatCurrency(item.budget.user2Estimated)}</span>
                      </div>
                    </div>

                    <div className="bg-cream-50 p-2.5 rounded-lg border border-cream-200">
                      <span className="text-[10px] uppercase font-semibold text-stone-500 block">Actual Expenditure</span>
                      <p className="text-base font-bold text-sage-700 mt-0.5">
                        {formatCurrency(item.budget.combinedActual, item.budget.currency)}
                      </p>
                      <div className="text-[10px] text-stone-500 mt-1 flex justify-between">
                        <span>Alex: {formatCurrency(item.budget.user1Actual)}</span>
                        <span>Sam: {formatCurrency(item.budget.user2Actual)}</span>
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {/* Metadata Details */}
              <div className="flex flex-wrap gap-4 text-xs text-stone-500 pt-2">
                {item.plannedDate && (
                  <div className="flex items-center gap-1.5">
                    <Calendar className="w-4 h-4 text-sage-600" />
                    <span>Planned for: <b>{formatDate(item.plannedDate)}</b></span>
                  </div>
                )}
                {item.websiteUrl && (
                  <a href={item.websiteUrl} target="_blank" rel="noreferrer" className="flex items-center gap-1 hover:text-sage-600">
                    <ExternalLink className="w-3.5 h-3.5" />
                    <span>Official Website</span>
                  </a>
                )}
                {item.mapUrl && (
                  <a href={item.mapUrl} target="_blank" rel="noreferrer" className="flex items-center gap-1 hover:text-sage-600">
                    <MapPin className="w-3.5 h-3.5" />
                    <span>Open in Google Maps</span>
                  </a>
                )}
              </div>
            </>
          )}

          {/* References Tab (Inspiration, Menus, Screenshots) */}
          {activeTab === 'references' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-sm font-bold text-stone-800">Planning & Inspiration References</h3>
                  <p className="text-xs text-stone-500">Photos, Pinterest saves, and menu screenshots before we went</p>
                </div>
                <button
                  onClick={() => onOpenMediaUpload(item, 'reference')}
                  className="px-3 py-1.5 bg-sage-500 text-white rounded-lg text-xs font-medium flex items-center gap-1"
                >
                  <Plus className="w-3.5 h-3.5" /> Add Reference
                </button>
              </div>

              {itemReferences.length === 0 ? (
                <div className="text-center py-12 bg-white rounded-xl border border-cream-200">
                  <Images className="w-8 h-8 text-stone-300 mx-auto mb-2" />
                  <p className="text-xs text-stone-500">No reference images added yet.</p>
                </div>
              ) : (
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                  {itemReferences.map((media) => (
                    <div key={media.id} className="polaroid-card bg-white p-2">
                      <img src={media.url} alt={media.caption || 'Reference'} className="w-full aspect-square object-cover rounded-lg mb-2" />
                      {media.caption && <p className="text-xs text-stone-700 italic">{media.caption}</p>}
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Memories Tab (Actual Experience Photos) */}
          {activeTab === 'memories' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-sm font-bold text-stone-800">Our Memories & Scrapbook Photos</h3>
                  <p className="text-xs text-stone-500">Real photographs taken during our date or trip</p>
                </div>
                <button
                  onClick={() => onOpenMediaUpload(item, 'memory')}
                  className="px-3 py-1.5 bg-softpink-400 text-white rounded-lg text-xs font-medium flex items-center gap-1 shadow-sm"
                >
                  <Camera className="w-3.5 h-3.5" /> Upload Memories
                </button>
              </div>

              {itemMemories.length === 0 ? (
                <div className="text-center py-12 bg-white rounded-xl border border-cream-200">
                  <Camera className="w-8 h-8 text-softpink-300 mx-auto mb-2" />
                  <p className="text-xs text-stone-500">No memories recorded yet. Go out and take photos together!</p>
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {itemMemories.map((media) => (
                    <div key={media.id} className="polaroid-card bg-white p-3 space-y-2">
                      <img src={media.url} alt={media.caption || 'Memory'} className="w-full aspect-[4/3] object-cover rounded-lg" />
                      {media.caption && <p className="text-xs font-serif text-stone-800 font-medium">"{media.caption}"</p>}
                      <div className="flex justify-between items-center text-[10px] text-stone-400 pt-1 border-t border-cream-200">
                        <span>{formatDate(media.experienceDate || media.createdAt)}</span>
                        <span>Saved with ❤️</span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Reels Tab */}
          {activeTab === 'reels' && (
            <ReelCollection linkedItemId={item.id} />
          )}
        </div>
      </div>
    </div>
  );
};
