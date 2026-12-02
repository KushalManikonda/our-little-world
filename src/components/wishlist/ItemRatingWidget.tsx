import React from 'react';
import { Star } from 'lucide-react';
import { useApp } from '@/contexts/AppContext';
import { calculatePriorityScore } from '@/utils';
import { WishlistItem } from '@/types';

interface RatingProps {
  item: WishlistItem;
  interactive?: boolean;
}

export const ItemRatingWidget: React.FC<RatingProps> = ({ item, interactive = false }) => {
  const { currentUser, partnerUser, updateRating } = useApp();

  const user1Rating = item.ratings[currentUser.id];
  const user2Rating = item.ratings[partnerUser.id];

  const scoreDetails = calculatePriorityScore(user1Rating, user2Rating);

  const handleScoreChange = (type: 'desire' | 'urgency' | 'excitement', value: number) => {
    if (!interactive) return;
    const current = user1Rating || { desire: 3, urgency: 3, excitement: 3 };
    updateRating(item.id, {
      ...current,
      [type]: value,
    });
  };

  const getPriorityBadge = (classification: string | null) => {
    switch (classification) {
      case 'very_high':
        return <span className="bg-softpink-100 text-softpink-400 border border-softpink-200 px-2 py-0.5 rounded-full text-[11px] font-semibold tracking-wide">Very High</span>;
      case 'high':
        return <span className="bg-sage-100 text-sage-600 border border-sage-200 px-2 py-0.5 rounded-full text-[11px] font-semibold tracking-wide">High</span>;
      case 'medium':
        return <span className="bg-cream-200 text-stone-600 border border-cream-300 px-2 py-0.5 rounded-full text-[11px] font-semibold tracking-wide">Medium</span>;
      default:
        return <span className="bg-stone-100 text-stone-500 border border-stone-200 px-2 py-0.5 rounded-full text-[11px] font-medium tracking-wide">Low</span>;
    }
  };

  return (
    <div className="bg-cream-50/80 rounded-xl p-3 border border-cream-300/70">
      {/* Header: Score Summary */}
      <div className="flex items-center justify-between mb-2 pb-2 border-b border-cream-200">
        <div className="flex items-center gap-1.5">
          <Star className="w-4 h-4 text-amber-500 fill-amber-400" />
          <span className="text-xs font-bold text-stone-800">
            {scoreDetails.combinedScore !== null ? `${scoreDetails.combinedScore.toFixed(1)} / 5.0` : 'Pending Partner Rating'}
          </span>
          <span className="text-[10px] text-stone-500">(Score)</span>
        </div>
        <div>
          {getPriorityBadge(scoreDetails.classification)}
        </div>
      </div>

      {/* Individual Ratings breakdown */}
      <div className="space-y-2 text-xs">
        {/* Current User Rating Section */}
        <div>
          <div className="flex items-center justify-between text-[11px] text-stone-600 font-medium mb-1">
            <span className="flex items-center gap-1">
              <span className="w-1.5 h-1.5 rounded-full bg-sage-500"></span>
              {currentUser.displayName} (You):
            </span>
            <span className="font-semibold text-stone-700">
              {scoreDetails.user1Score !== null ? `${scoreDetails.user1Score.toFixed(1)}` : 'Not rated'}
            </span>
          </div>

          {interactive ? (
            <div className="grid grid-cols-3 gap-1.5 bg-white p-2 rounded-lg border border-cream-200">
              <div>
                <label className="block text-[10px] text-stone-500 mb-0.5">Desire (50%)</label>
                <div className="flex gap-0.5">
                  {[1, 2, 3, 4, 5].map((v) => (
                    <button
                      key={v}
                      type="button"
                      onClick={() => handleScoreChange('desire', v)}
                      className={`w-4 h-4 rounded text-[10px] flex items-center justify-center font-bold ${
                        (user1Rating?.desire || 0) >= v ? 'bg-amber-400 text-stone-900' : 'bg-stone-100 text-stone-400'
                      }`}
                    >
                      {v}
                    </button>
                  ))}
                </div>
              </div>
              <div>
                <label className="block text-[10px] text-stone-500 mb-0.5">Urgency (30%)</label>
                <div className="flex gap-0.5">
                  {[1, 2, 3, 4, 5].map((v) => (
                    <button
                      key={v}
                      type="button"
                      onClick={() => handleScoreChange('urgency', v)}
                      className={`w-4 h-4 rounded text-[10px] flex items-center justify-center font-bold ${
                        (user1Rating?.urgency || 0) >= v ? 'bg-amber-400 text-stone-900' : 'bg-stone-100 text-stone-400'
                      }`}
                    >
                      {v}
                    </button>
                  ))}
                </div>
              </div>
              <div>
                <label className="block text-[10px] text-stone-500 mb-0.5">Excitement (20%)</label>
                <div className="flex gap-0.5">
                  {[1, 2, 3, 4, 5].map((v) => (
                    <button
                      key={v}
                      type="button"
                      onClick={() => handleScoreChange('excitement', v)}
                      className={`w-4 h-4 rounded text-[10px] flex items-center justify-center font-bold ${
                        (user1Rating?.excitement || 0) >= v ? 'bg-amber-400 text-stone-900' : 'bg-stone-100 text-stone-400'
                      }`}
                    >
                      {v}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          ) : (
            <div className="flex items-center gap-3 text-[11px] text-stone-500">
              <span>Desire: <b>{user1Rating?.desire ?? '-'}</b></span>
              <span>Urgency: <b>{user1Rating?.urgency ?? '-'}</b></span>
              <span>Excitement: <b>{user1Rating?.excitement ?? '-'}</b></span>
            </div>
          )}
        </div>

        {/* Partner Rating View (Read-Only) */}
        <div className="pt-1.5 border-t border-cream-200/60">
          <div className="flex items-center justify-between text-[11px] text-stone-600 font-medium">
            <span className="flex items-center gap-1">
              <span className="w-1.5 h-1.5 rounded-full bg-terracotta-400"></span>
              {partnerUser.displayName}:
            </span>
            <span className="font-semibold text-stone-700">
              {scoreDetails.user2Score !== null ? `${scoreDetails.user2Score.toFixed(1)}` : 'Waiting for rating'}
            </span>
          </div>
          {user2Rating && (
            <div className="flex items-center gap-3 text-[10px] text-stone-500 mt-0.5">
              <span>Desire: <b>{user2Rating.desire}</b></span>
              <span>Urgency: <b>{user2Rating.urgency}</b></span>
              <span>Excitement: <b>{user2Rating.excitement}</b></span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
