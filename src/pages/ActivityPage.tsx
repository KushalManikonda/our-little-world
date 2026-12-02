import React from 'react';
import { Clock, Star, Sparkles, Calendar, Camera, Wallet } from 'lucide-react';
import { useApp } from '@/contexts/AppContext';
import { formatDate } from '@/utils';

export const ActivityPage: React.FC = () => {
  const { activities } = useApp();

  const getActionIcon = (entityType: string) => {
    switch (entityType) {
      case 'rating': return <Star className="w-4 h-4 text-amber-500 fill-amber-400" />;
      case 'media': return <Camera className="w-4 h-4 text-softpink-400" />;
      case 'calendar': return <Calendar className="w-4 h-4 text-terracotta-400" />;
      case 'budget': return <Wallet className="w-4 h-4 text-lavender-400" />;
      default: return <Sparkles className="w-4 h-4 text-sage-500" />;
    }
  };

  return (
    <div className="space-y-6 max-w-3xl mx-auto animate-in fade-in duration-300">
      <div>
        <h1 className="font-serif text-3xl font-bold text-stone-800 tracking-tight">Shared Activity History</h1>
        <p className="text-xs text-stone-500">Every interaction, rating change and memory added together</p>
      </div>

      <div className="bg-white rounded-3xl border border-cream-300 shadow-2xs p-6 divide-y divide-cream-100">
        {activities.length === 0 ? (
          <p className="text-xs text-stone-500 py-10 text-center">No activity recorded yet.</p>
        ) : (
          activities.map((act) => (
            <div key={act.id} className="py-4 first:pt-0 last:pb-0 flex items-start gap-3.5">
              <img 
                src={act.userAvatar || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=150&q=80'} 
                alt={act.userName} 
                className="w-9 h-9 rounded-full object-cover border border-cream-300 mt-0.5"
              />

              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-0.5">
                  <span className="font-bold text-xs text-stone-800">{act.userName}</span>
                  <span className="text-xs text-stone-600">{act.action}</span>
                </div>

                {act.metadata && (
                  <div className="bg-cream-50 border border-cream-200/80 rounded-xl p-2.5 mt-1.5 text-xs text-stone-700 flex items-center gap-2">
                    {getActionIcon(act.entityType)}
                    <span className="font-semibold truncate">
                      {String(act.metadata.title || act.metadata.caption || act.metadata.category || 'Shared item')}
                    </span>
                  </div>
                )}

                <div className="flex items-center gap-1.5 text-[10px] text-stone-400 mt-1.5">
                  <Clock className="w-3 h-3" />
                  <span>{formatDate(act.createdAt)}</span>
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};
